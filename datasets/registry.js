// Extensible Historical Dataset Plugin Registry
// Allows country/region macroeconomic & market datasets to be registered as self-contained plugins.
// To add a new region (e.g., Europe, Australia, Canada), create datasets/<id>.js, call
// window.HistoricalDatasetRegistry.register({...}), and include the <script> in index.html.

(function () {
  class HistoricalDatasetRegistry {
    constructor() {
      this.plugins = new Map();
      this.order = [];
      this.defaultId = null;
    }

    register(plugin) {
      if (!plugin || !plugin.id) {
        throw new Error('HistoricalDatasetRegistry.register: plugin must have an "id" property.');
      }
      if (!Array.isArray(plugin.equityMarkets) || plugin.equityMarkets.length === 0) {
        throw new Error(`Dataset plugin "${plugin.id}" must define at least one entry in "equityMarkets".`);
      }
      if (!plugin.macroAssets || !plugin.macroAssets.govBonds || !plugin.macroAssets.cashInterest || !plugin.macroAssets.housing || !plugin.macroAssets.inflation) {
        throw new Error(`Dataset plugin "${plugin.id}" must define macroAssets (govBonds, cashInterest, housing, inflation).`);
      }
      if (!plugin.stressScenarios || !plugin.stressScenarios.baseline) {
        throw new Error(`Dataset plugin "${plugin.id}" must define stressScenarios including a "baseline" scenario.`);
      }

      if (!this.plugins.has(plugin.id)) {
        this.order.push(plugin.id);
      }
      this.plugins.set(plugin.id, plugin);

      if (plugin.isDefault || !this.defaultId) {
        this.defaultId = plugin.id;
      }

      return plugin;
    }

    get(id) {
      return this.plugins.get(id) || this.getDefault();
    }

    getDefault() {
      if (this.defaultId && this.plugins.has(this.defaultId)) {
        return this.plugins.get(this.defaultId);
      }
      return this.order.length > 0 ? this.plugins.get(this.order[0]) : null;
    }

    getAll() {
      return this.order.map(id => this.plugins.get(id));
    }

    // Build the merged annual historical dataset for a registered plugin by combining
    // SHARED_GLOBAL_HISTORICAL_DATA with the plugin's regionalData (or full plugin.data).
    getData(id) {
      const plugin = this.get(id);
      if (!plugin) return [];

      if (Array.isArray(plugin.data) && plugin.data.length > 0) {
        return plugin.data.map(row => ({ ...row }));
      }

      const shared = Array.isArray(window.SHARED_GLOBAL_HISTORICAL_DATA)
        ? window.SHARED_GLOBAL_HISTORICAL_DATA
        : [];
      const sharedByYear = new Map(shared.map(row => [row.year, row]));

      const regional = Array.isArray(plugin.regionalData) ? plugin.regionalData : [];
      const regionalByYear = new Map(regional.map(row => [row.year, row]));

      const allYears = Array.from(new Set([...sharedByYear.keys(), ...regionalByYear.keys()])).sort((a, b) => a - b);

      return allYears.map(year => {
        const g = sharedByYear.get(year) || {};
        const r = regionalByYear.get(year) || {};
        const merged = {
          year,
          usEquity: g.usEquity ?? null,
          globalEquity: g.globalEquity ?? null,
          gold: g.gold ?? null,
          silver: g.silver ?? null,
          platinum: g.platinum ?? null,
          crypto: g.crypto ?? null,
          govBonds: r.govBonds ?? null,
          cashInterest: r.cashInterest ?? null,
          housing: r.housing ?? null,
          inflation: r.inflation ?? null
        };

        // Include any plugin-specific equity markets (e.g., ukEquity, euEquity, etc.) or overrides
        plugin.equityMarkets.forEach(mkt => {
          if (Object.prototype.hasOwnProperty.call(r, mkt.key)) {
            merged[mkt.key] = r[mkt.key];
          } else if (Object.prototype.hasOwnProperty.call(g, mkt.key)) {
            merged[mkt.key] = g[mkt.key];
          } else if (!Object.prototype.hasOwnProperty.call(merged, mkt.key)) {
            merged[mkt.key] = null;
          }
        });

        return merged;
      });
    }

    // Return ordered column definitions for the Data Manager modal and CSV import/export
    getColumns(id) {
      const plugin = this.get(id);
      if (!plugin) return [];

      const cols = [
        { key: 'year', header: 'Year', csvHeader: 'year', nullable: false, isYear: true }
      ];

      plugin.equityMarkets.forEach(mkt => {
        cols.push({
          key: mkt.key,
          header: mkt.modalHeader || `${mkt.shortLabel} Shares (%)`,
          csvHeader: mkt.csvHeader || mkt.key,
          nullable: true,
          defaultNewVal: mkt.newRowDefault ?? 8.5
        });
      });

      const m = plugin.macroAssets;
      cols.push(
        { key: 'govBonds', header: m.govBonds.modalHeader || `${m.govBonds.shortLabel} (%)`, csvHeader: m.govBonds.csvHeader || 'govBonds', nullable: true, defaultNewVal: m.govBonds.newRowDefault ?? 4.0 },
        { key: 'cashInterest', header: m.cashInterest.modalHeader || `${m.cashInterest.shortLabel} (%)`, csvHeader: m.cashInterest.csvHeader || 'cashInterest', nullable: true, defaultNewVal: m.cashInterest.newRowDefault ?? 3.5 },
        { key: 'housing', header: m.housing.modalHeader || `${m.housing.shortLabel} (%)`, csvHeader: m.housing.csvHeader || 'housing', nullable: true, defaultNewVal: m.housing.newRowDefault ?? 3.5 },
        { key: 'gold', header: 'Gold (%)', csvHeader: 'gold', nullable: true, defaultNewVal: 6.0 },
        { key: 'silver', header: 'Silver (%)', csvHeader: 'silver', nullable: true, defaultNewVal: 6.5 },
        { key: 'platinum', header: 'Platinum (%)', csvHeader: 'platinum', nullable: true, defaultNewVal: 5.0 },
        { key: 'crypto', header: 'Crypto (%)', csvHeader: 'crypto', nullable: true, defaultNewVal: 20.0 },
        { key: 'inflation', header: m.inflation.modalHeader || `${m.inflation.shortLabel} (%)`, csvHeader: m.inflation.csvHeader || 'inflation', nullable: false, defaultNewVal: m.inflation.newRowDefault ?? 2.5 }
      );

      return cols;
    }
  }

  window.HistoricalDatasetRegistry = new HistoricalDatasetRegistry();
})();
