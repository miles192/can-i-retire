// Retirement Monte Carlo & Multi-Asset Historical Cohort Simulation Engine

class RetirementSimulator {
  constructor(pluginOrData) {
    const defaultPlugin = window.HistoricalDatasetRegistry?.getDefault?.() || null;
    if (pluginOrData && !Array.isArray(pluginOrData) && pluginOrData.id) {
      this.setDataset(pluginOrData);
    } else {
      this.setDataset(defaultPlugin, Array.isArray(pluginOrData) ? pluginOrData : null);
    }
  }

  setDataset(plugin, customData = null) {
    this.plugin = plugin || window.HistoricalDatasetRegistry?.getDefault?.() || {
      id: 'default',
      equityMarkets: [
        { key: 'usEquity', defaultWeight: 50, clamp: [-70, 95] },
        { key: 'ukEquity', defaultWeight: 25, clamp: [-70, 140] },
        { key: 'globalEquity', defaultWeight: 25, clamp: [-70, 95] }
      ],
      macroAssets: {
        govBonds: { clamp: [-35, 55] },
        cashInterest: { clamp: [0, 22] },
        housing: { clamp: [-35, 45] },
        inflation: { clamp: [-6, 30] }
      },
      stressScenarios: window.STRESS_SCENARIOS || {}
    };

    this.equityMarkets = this.plugin.equityMarkets || [];
    this.equityKeys = this.equityMarkets.map(m => m.key);
    this.assetKeys = [
      ...this.equityKeys,
      'govBonds',
      'cashInterest',
      'housing',
      'gold',
      'silver',
      'platinum',
      'crypto',
      'inflation'
    ];

    const dataToUse = customData
      || (window.HistoricalDatasetRegistry && this.plugin.id ? window.HistoricalDatasetRegistry.getData(this.plugin.id) : null)
      || window.HISTORICAL_DATA_DEFAULT;
    this.setHistoricalData(dataToUse);
  }

  normalizeRow(d) {
    const hasAnyEquity = this.equityKeys.some(k => d[k] !== undefined);
    const hasLegacy =
      !hasAnyEquity &&
      (d.equity !== undefined || d.interest !== undefined || d.property !== undefined);

    const numOrNull = (val) => {
      if (val === null || val === undefined || val === '') return null;
      const n = Number(val);
      return Number.isFinite(n) ? n : null;
    };

    const numOrFallback = (val, fallback) => {
      const parsed = numOrNull(val);
      return parsed !== null ? parsed : fallback;
    };

    const year = Math.round(numOrFallback(d.year, 2000));

    if (hasLegacy) {
      const legacyEq = numOrFallback(d.equity, 8.0);
      const legacyInt = numOrFallback(d.interest, 4.0);
      const legacyProp = numOrFallback(d.property, 4.5);
      const inf = numOrFallback(d.inflation, 2.5);
      const row = {
        year,
        govBonds: legacyInt,
        cashInterest: legacyInt,
        housing: legacyProp,
        gold: null,
        silver: null,
        platinum: null,
        crypto: null,
        inflation: inf,
        equity: legacyEq,
        interest: legacyInt,
        property: legacyProp
      };
      this.equityKeys.forEach(k => { row[k] = legacyEq; });
      return row;
    }

    const row = {
      year,
      govBonds: numOrNull(d.govBonds !== undefined ? d.govBonds : (d.gilts !== undefined ? d.gilts : d.usTreasuries)),
      cashInterest: numOrNull(d.cashInterest !== undefined ? d.cashInterest : (d.ukInterest !== undefined ? d.ukInterest : d.usTBill)),
      housing: numOrNull(d.housing !== undefined ? d.housing : (d.ukHousing !== undefined ? d.ukHousing : d.usHousing)),
      gold: numOrNull(d.gold),
      silver: numOrNull(d.silver),
      platinum: numOrNull(d.platinum),
      crypto: numOrNull(d.crypto),
      inflation: numOrFallback(d.inflation, 2.5)
    };

    this.equityKeys.forEach(k => {
      row[k] = numOrNull(d[k]);
    });

    // Legacy aliases for backward compatibility
    row.equity = row.globalEquity !== null && row.globalEquity !== undefined ? row.globalEquity : row[this.equityKeys[0]];
    row.interest = row.cashInterest;
    row.property = row.housing;

    return row;
  }

  setHistoricalData(data) {
    const fallbackData = (window.HistoricalDatasetRegistry && this.plugin?.id)
      ? window.HistoricalDatasetRegistry.getData(this.plugin.id)
      : window.HISTORICAL_DATA_DEFAULT;
    this.data = Array.isArray(data) && data.length >= 5
      ? data.map(d => this.normalizeRow(d)).sort((a, b) => a.year - b.year)
      : fallbackData.map(d => this.normalizeRow(d));
    this.validRowsByKey = {};
    this.assetKeys.forEach(k => {
      this.validRowsByKey[k] = this.data.filter(d => d[k] !== null && d[k] !== undefined && Number.isFinite(d[k]));
    });
    this.validCryptoRows = this.validRowsByKey.crypto || [];
    // Synchronized multi-asset overlap subsets for Block Bootstrap fallback
    this.post1972Rows = this.data.filter(
      d => this.equityKeys.every(k => d[k] !== null) && d.housing !== null && d.silver !== null && d.platinum !== null
    );
    this.modernRows = this.data.filter(
      d => this.assetKeys.every(k => d[k] !== null)
    );
    this.stats = this.computeStats(this.data);
  }

  computeStats(data) {
    const keys = this.assetKeys;
    const kLen = keys.length;
    const n = data.length;
    const means = {};
    const geoMeans = {};
    const logMeans = {};
    const logStds = {};
    const stds = {};
    const mins = {};
    const maxs = {};
    const minYears = {};
    const maxYears = {};
    const validCounts = {};
    const firstYears = {};
    const lastYears = {};

    const toLogRet = (pctVal) => Math.log(Math.max(0.05, 1 + (pctVal / 100)));

    keys.forEach(k => {
      const validRows = data.filter(d => d[k] !== null && d[k] !== undefined && Number.isFinite(d[k]));
      validCounts[k] = validRows.length;

      if (validRows.length === 0) {
        means[k] = 0;
        geoMeans[k] = 0;
        logMeans[k] = 0;
        logStds[k] = 0;
        stds[k] = 0;
        mins[k] = 0;
        maxs[k] = 0;
        minYears[k] = data[0]?.year || 1928;
        maxYears[k] = data[data.length - 1]?.year || 2025;
        firstYears[k] = minYears[k];
        lastYears[k] = maxYears[k];
        return;
      }

      firstYears[k] = validRows[0].year;
      lastYears[k] = validRows[validRows.length - 1].year;

      const vals = validRows.map(d => d[k]);
      const vn = vals.length;
      const mean = vals.reduce((a, b) => a + b, 0) / vn;
      const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / Math.max(1, vn - 1);
      means[k] = mean;
      stds[k] = Math.sqrt(variance);

      // Geometric mean (CAGR) and log-return distribution parameters
      const logVals = vals.map(toLogRet);
      const lMean = logVals.reduce((a, b) => a + b, 0) / vn;
      const lVar = logVals.reduce((a, b) => a + Math.pow(b - lMean, 2), 0) / Math.max(1, vn - 1);
      logMeans[k] = lMean;
      logStds[k] = Math.sqrt(lVar);
      geoMeans[k] = (Math.exp(lMean) - 1) * 100;

      let minV = Infinity;
      let maxV = -Infinity;
      let minY = validRows[0].year;
      let maxY = validRows[0].year;
      validRows.forEach(d => {
        if (d[k] < minV) {
          minV = d[k];
          minY = d.year;
        }
        if (d[k] > maxV) {
          maxV = d[k];
          maxY = d.year;
        }
      });
      mins[k] = minV;
      maxs[k] = maxV;
      minYears[k] = minY;
      maxYears[k] = maxY;
    });

    // Multi-asset pairwise correlation, simple covariance, and log-return covariance over overlapping non-null years
    const cov = Array.from({ length: kLen }, () => Array(kLen).fill(0));
    const logCov = Array.from({ length: kLen }, () => Array(kLen).fill(0));
    const corr = Array.from({ length: kLen }, () => Array(kLen).fill(0));

    for (let i = 0; i < kLen; i++) {
      for (let j = 0; j < kLen; j++) {
        const ki = keys[i];
        const kj = keys[j];
        if (i === j) {
          corr[i][j] = 1.0;
          cov[i][j] = stds[ki] * stds[ki];
          logCov[i][j] = logStds[ki] * logStds[ki];
          continue;
        }
        const pairs = data.filter(
          d => d[ki] !== null && d[ki] !== undefined && Number.isFinite(d[ki]) &&
               d[kj] !== null && d[kj] !== undefined && Number.isFinite(d[kj])
        );
        if (pairs.length < 3 || stds[ki] === 0 || stds[kj] === 0) {
          corr[i][j] = 0;
          cov[i][j] = 0;
          logCov[i][j] = 0;
        } else {
          const mi = pairs.reduce((a, d) => a + d[ki], 0) / pairs.length;
          const mj = pairs.reduce((a, d) => a + d[kj], 0) / pairs.length;
          let num = 0;
          let denI = 0;
          let denJ = 0;
          for (let r = 0; r < pairs.length; r++) {
            const di = pairs[r][ki] - mi;
            const dj = pairs[r][kj] - mj;
            num += di * dj;
            denI += di * di;
            denJ += dj * dj;
          }
          const rawCorr = (denI > 0 && denJ > 0) ? (num / Math.sqrt(denI * denJ)) : 0;
          // Shrink pairwise correlation slightly when sample overlap is shorter to guarantee positive definiteness
          const shrink = pairs.length < n ? 0.75 : 0.99;
          corr[i][j] = Math.max(-0.95, Math.min(0.95, rawCorr * shrink));
          cov[i][j] = corr[i][j] * stds[ki] * stds[kj];
          logCov[i][j] = corr[i][j] * logStds[ki] * logStds[kj];
        }
      }
    }

    // Cholesky decomposition helper (with ridge fallback for numerical stability)
    const buildCholesky = (matrix, scaleVec, minFloor) => {
      const matL = Array.from({ length: kLen }, () => Array(kLen).fill(0));
      for (let i = 0; i < kLen; i++) {
        for (let j = 0; j <= i; j++) {
          let sum = matrix[i][j];
          if (i === j) sum += minFloor;
          for (let k = 0; k < j; k++) {
            sum -= matL[i][k] * matL[j][k];
          }
          if (i === j) {
            matL[i][j] = Math.sqrt(Math.max(sum, Math.pow(scaleVec[keys[i]] * 0.25, 2), minFloor));
          } else {
            matL[i][j] = matL[j][j] > 0 ? (sum / matL[j][j]) : 0;
          }
        }
      }
      return matL;
    };

    const L = buildCholesky(cov, stds, 1e-4);
    const logL = buildCholesky(logCov, logStds, 1e-6);

    return {
      keys,
      n,
      means,
      geoMeans,
      logMeans,
      logStds,
      stds,
      mins,
      maxs,
      minYears,
      maxYears,
      validCounts,
      firstYears,
      lastYears,
      cov,
      corr,
      cholesky: L,
      logCholesky: logL
    };
  }

  // Compute historical series statistics for user's blended regional equities, commodities, and total portfolio
  computeBlendedSeriesStats(params) {
    const eqSeries = [];
    const commSeries = [];
    const portSeries = [];

    this.data.forEach(d => {
      const { grossReturn, blendedEquityPct, blendedCommodityPct } = this.computeAnnualPortfolioReturn(params, d);
      if (blendedEquityPct !== null && Number.isFinite(blendedEquityPct)) {
        eqSeries.push(blendedEquityPct);
      }
      if (blendedCommodityPct !== null && Number.isFinite(blendedCommodityPct)) {
        commSeries.push(blendedCommodityPct);
      }
      if (Number.isFinite(grossReturn)) {
        portSeries.push(grossReturn * 100);
      }
    });

    const calc = (arr) => {
      const len = arr.length;
      if (len === 0) return { mean: 0, geoMean: 0, std: 0, min: 0, max: 0 };
      const mean = arr.reduce((a, b) => a + b, 0) / len;
      const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / Math.max(1, len - 1);
      const logMean = arr.reduce((a, b) => a + Math.log(Math.max(0.05, 1 + b / 100)), 0) / len;
      return {
        mean,
        geoMean: (Math.exp(logMean) - 1) * 100,
        std: Math.sqrt(variance),
        min: Math.min(...arr),
        max: Math.max(...arr)
      };
    };

    return {
      blendedEquity: calc(eqSeries),
      blendedCommodities: calc(commSeries),
      blendedPortfolio: calc(portSeries)
    };
  }

  // Fast deterministic-able Mulberry32 PRNG
  createRng(seed = 1337) {
    let a = seed >>> 0;
    return function () {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Box-Muller standard normal
  sampleNormal(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  // Sample a sequence of years using Block Bootstrap or Parametric Correlated Log-Normal
  generateMacroPath(yearsCount, method, stressId, rng, customDrift = {}) {
    const scenarios = this.plugin?.stressScenarios || window.STRESS_SCENARIOS || {};
    const scenario = scenarios[stressId] || scenarios.baseline || { applyShock: (_y, s) => ({ ...s }) };
    const path = [];
    const n = this.data.length;
    const eqDelta = customDrift.equityDelta || 0;
    const intDelta = customDrift.interestDelta || 0;
    const propDelta = customDrift.propertyDelta || 0;
    const infDelta = customDrift.inflationDelta || 0;

    const driftByKey = {
      govBonds: intDelta,
      cashInterest: intDelta,
      housing: propDelta,
      gold: 0,
      silver: 0,
      platinum: 0,
      crypto: eqDelta,
      inflation: infDelta
    };
    this.equityKeys.forEach(k => { driftByKey[k] = eqDelta; });

    if (method === 'parametric') {
      const { keys, logMeans, logCholesky } = this.stats;
      const kLen = keys.length;

      // Build clamp bounds dynamically from plugin metadata with sensible fallbacks
      const clampBounds = {
        govBonds: this.plugin?.macroAssets?.govBonds?.clamp || [-35, 55],
        cashInterest: this.plugin?.macroAssets?.cashInterest?.clamp || [0, 22],
        housing: this.plugin?.macroAssets?.housing?.clamp || [-35, 45],
        gold: [-45, 130],
        silver: [-65, 180],
        platinum: [-55, 110],
        crypto: [-85, 250],
        inflation: this.plugin?.macroAssets?.inflation?.clamp || [-12, 30]
      };
      this.equityMarkets.forEach(m => {
        clampBounds[m.key] = m.clamp || [-70, 95];
      });

      for (let y = 0; y < yearsCount; y++) {
        const z = Array.from({ length: kLen }, () => this.sampleNormal(rng));
        const sample = {};
        for (let i = 0; i < kLen; i++) {
          const key = keys[i];
          // Cap crypto structural log-mean at 0.20 (~22% geometric drift before volatility shocks) so 2011/2013 early adoption outliers do not pin parametric paths at +250%
          const baseLogMean = key === 'crypto' ? Math.min(logMeans[key], 0.20) : logMeans[key];
          let logSample = baseLogMean;
          for (let j = 0; j <= i; j++) {
            logSample += logCholesky[i][j] * z[j];
          }
          const rawPct = (Math.exp(logSample) - 1) * 100 + (driftByKey[key] || 0);
          const [lo, hi] = clampBounds[key] || [-75, 150];
          sample[key] = Math.max(lo, Math.min(hi, rawPct));
        }
        path.push(scenario.applyShock(y, sample));
      }
    } else {
      // Block Bootstrap (3-year contiguous blocks preserve multi-year macro regime autocorrelation without wrapping 2025 -> 1928)
      const blockSize = method === 'bootstrap_single' ? 1 : 3;
      const maxStart = Math.max(1, n - blockSize + 1);

      const p72 = this.post1972Rows && this.post1972Rows.length >= blockSize ? this.post1972Rows : this.data;
      const max72Start = Math.max(1, p72.length - blockSize + 1);

      const modRows = this.modernRows && this.modernRows.length >= blockSize ? this.modernRows : p72;
      const maxModStart = Math.max(1, modRows.length - blockSize + 1);

      const isValid = (v) => v !== null && v !== undefined && Number.isFinite(v);

      let y = 0;
      while (y < yearsCount) {
        const startIdx = Math.floor(rng() * maxStart);
        // Synchronized fallback block start indices so any pre-benchmark null series in the block share the exact same fallback calendar year
        const start72Idx = Math.floor(rng() * max72Start);
        const startModIdx = Math.floor(rng() * maxModStart);

        for (let b = 0; b < blockSize && y < yearsCount; b++) {
          const d = this.data[Math.min(n - 1, startIdx + b)];
          const d72 = p72[Math.min(p72.length - 1, start72Idx + b)];
          const dMod = modRows[Math.min(modRows.length - 1, startModIdx + b)];

          const pick = (key) => {
            if (isValid(d[key])) return d[key];
            if (isValid(d72[key])) return d72[key];
            if (isValid(dMod[key])) return dMod[key];
            const vRows = this.validRowsByKey?.[key];
            if (vRows && vRows.length > 0) {
              return vRows[Math.min(vRows.length - 1, (startModIdx + b) % vRows.length)][key];
            }
            return this.stats?.means?.[key] || 0;
          };

          const sample = {};
          this.assetKeys.forEach(key => {
            let val = pick(key);
            if (key === 'crypto') {
              // Cap extreme early-adoption Bitcoin bootstrap outliers (>300% in 2011/2013/2017) in future projections to avoid 5,286%/yr rebalancing distortion
              val = Math.min(250, val);
            }
            val += (driftByKey[key] || 0);
            if (key === 'cashInterest') {
              val = Math.max(0, val);
            }
            sample[key] = val;
          });

          path.push(scenario.applyShock(y, sample));
          y++;
        }
      }
    }

    return path;
  }

  // Compute blended portfolio return for a single year's macro sample
  computeAnnualPortfolioReturn(params, macro) {
    const isValid = (v) => v !== null && v !== undefined && Number.isFinite(v);

    // 1. Regional share breakdown (% of Stocks) — dynamically driven by the active dataset plugin's equityMarkets
    const legacyWeightMap = {
      usEquity: params.usEquityWeightPct,
      ukEquity: params.ukEquityWeightPct,
      globalEquity: params.globalEquityWeightPct
    };
    const eqSubs = this.equityMarkets
      .map(mkt => {
        const wPct = params.equityWeights && params.equityWeights[mkt.key] !== undefined
          ? params.equityWeights[mkt.key]
          : (legacyWeightMap[mkt.key] !== undefined ? legacyWeightMap[mkt.key] : mkt.defaultWeight);
        return { w: (wPct ?? 0) / 100, val: macro[mkt.key] };
      })
      .filter(s => isValid(s.val));

    let blendedEquityPct = null;
    if (eqSubs.length > 0) {
      const wSum = eqSubs.reduce((acc, s) => acc + s.w, 0);
      if (wSum > 0) {
        blendedEquityPct = eqSubs.reduce((acc, s) => acc + (s.w / wSum) * s.val, 0);
      } else {
        blendedEquityPct = eqSubs.reduce((acc, s) => acc + s.val, 0) / eqSubs.length;
      }
    }

    // 2. Precious metal commodities breakdown (% of Commodities) — normalize across available non-null metals in that year
    const commSubs = [
      { w: (params.goldWeightPct ?? 60) / 100, val: macro.gold },
      { w: (params.silverWeightPct ?? 25) / 100, val: macro.silver },
      { w: (params.platinumWeightPct ?? 15) / 100, val: macro.platinum }
    ].filter(s => isValid(s.val));

    let blendedCommodityPct = null;
    if (commSubs.length > 0) {
      const wSum = commSubs.reduce((acc, s) => acc + s.w, 0);
      if (wSum > 0) {
        blendedCommodityPct = commSubs.reduce((acc, s) => acc + (s.w / wSum) * s.val, 0);
      } else {
        blendedCommodityPct = commSubs.reduce((acc, s) => acc + s.val, 0) / commSubs.length;
      }
    }

    // 3. Top-level asset class weights (% of total portfolio)
    // In historical cohort backtests for years prior to an asset's benchmark start (where its return is null),
    // redistribute that asset's weight proportionally across the active top-level asset classes with verified data in that year.
    const housingTotalPct = isValid(macro.housing)
      ? macro.housing + (params.propertyYieldPct || 0)
      : null;

    const topAssets = [
      { key: 'stocks', w: (params.equityAllocationPct ?? 55) / 100, val: blendedEquityPct },
      { key: 'govBonds', w: (params.giltsAllocationPct ?? 15) / 100, val: isValid(macro.govBonds) ? macro.govBonds : null },
      { key: 'cash', w: (params.cashAllocationPct ?? 5) / 100, val: isValid(macro.cashInterest) ? macro.cashInterest : null },
      { key: 'housing', w: (params.propertyAllocationPct ?? 15) / 100, val: housingTotalPct },
      { key: 'commodities', w: (params.commoditiesAllocationPct ?? 8) / 100, val: blendedCommodityPct },
      { key: 'crypto', w: (params.cryptoAllocationPct ?? 2) / 100, val: isValid(macro.crypto) ? macro.crypto : null }
    ];

    const validTop = topAssets.filter(a => isValid(a.val));
    let grossPct = 0;

    if (validTop.length > 0) {
      const activeWeightSum = validTop.reduce((acc, a) => acc + a.w, 0);
      if (activeWeightSum > 0) {
        grossPct = validTop.reduce((acc, a) => acc + (a.w / activeWeightSum) * a.val, 0);
      } else {
        // Edge case: 100% allocated to an asset class that did not exist in that historical backtest year
        const fallback = isValid(blendedEquityPct) ? blendedEquityPct : validTop[0].val;
        grossPct = fallback;
      }
    }

    const netPct = grossPct - (params.annualFeePct || 0);
    return {
      grossReturn: grossPct / 100,
      netReturn: netPct / 100,
      blendedEquityPct: blendedEquityPct ?? 0,
      blendedCommodityPct: blendedCommodityPct ?? 0
    };
  }

  // Simulate a single lifetime trajectory given a macro path
  simulateSinglePath(params, macroPath, maxYearsOverride = null) {
    const {
      currentAge,
      retirementAge,
      horizonAge,
      initialPot,
      annualContribution,
      desiredSpend,
      spendStepDownAge,
      spendStepDownPct,
      statePensionAge,
      statePensionAmount,
      tripleLock,
      propertyAllocationPct,
      propertyYieldPct,
      downsizeAge,
      downsizeEquityRelease,
      withdrawalTaxPct,
      adjustForInflation // view output in real (today's) terms vs nominal
    } = params;

    const fullHorizonYears = Math.max(1, horizonAge - currentAge);
    const totalYears = maxYearsOverride !== null
      ? Math.min(fullHorizonYears, Math.max(1, maxYearsOverride))
      : fullHorizonYears;
    const wProp = (propertyAllocationPct || 0) / 100;
    const taxRate = Math.min(0.55, Math.max(0, (Number(withdrawalTaxPct) || 0) / 100));
    const effectiveStepDownAge = spendStepDownAge ? Math.max(retirementAge, spendStepDownAge) : null;
    const bonusFloorRate = (this.plugin?.publicPension?.escalation?.minFloorPct ?? 2.5) / 100;

    let nominalPot = initialPot;
    let cumulativeInflationFactor = 1.0;
    let nominalStatePension = statePensionAmount;
    let nominalDesiredSpend = desiredSpend;
    let nominalContribution = annualContribution;
    let depletionAge = null;
    let potAtRetirementReal = initialPot;

    const yearlyRecords = [];
    yearlyRecords.push({
      age: currentAge,
      yearOffset: 0,
      potReal: initialPot,
      potNominal: initialPot,
      potDisplay: initialPot,
      spendReal: 0,
      statePensionReal: 0,
      propertyIncomeReal: 0,
      withdrawalReal: 0,
      taxPaidReal: 0,
      shortfallReal: 0,
      portfolioReturnPct: 0,
      inflationPct: 0
    });

    for (let y = 0; y < totalYears; y++) {
      const age = currentAge + y + 1;
      const isRetired = age > retirementAge;

      const macro = macroPath[y];
      const infRate = macro.inflation / 100;
      cumulativeInflationFactor *= (1 + infRate);

      // Update nominal cashflow targets with regional CPI inflation
      nominalDesiredSpend *= (1 + infRate);
      nominalContribution *= (1 + infRate);

      // Public pension uprating: bonus floor (e.g. UK Triple-Lock max(CPI, 2.5%)) or CPI-linked COLA (floored at 0%)
      if (tripleLock && bonusFloorRate > 0) {
        const tripleLockBump = Math.max(infRate, bonusFloorRate);
        nominalStatePension *= (1 + tripleLockBump);
      } else {
        const cpiUprate = Math.max(0, infRate);
        nominalStatePension *= (1 + cpiUprate);
      }

      const { netReturn: netPortfolioReturn } = this.computeAnnualPortfolioReturn(params, macro);

      let yearSpendNominal = 0;
      let yearStatePensionNominal = 0;
      let yearLumpSumNominal = 0;
      let yearWithdrawalNominal = 0;
      let yearTaxNominal = 0;
      let yearShortfallNominal = 0;

      // Check downsizing / lump sum event at specific age
      if (downsizeAge && age === downsizeAge && downsizeEquityRelease !== 0) {
        yearLumpSumNominal = downsizeEquityRelease * cumulativeInflationFactor;
        nominalPot += yearLumpSumNominal;
      }

      // Informational property rental yield component on start-of-year pot (already compounded inside housingTotalPct)
      const propIncomeNominal = (nominalPot * wProp) * ((propertyYieldPct || 0) / 100);

      if (!isRetired) {
        // Accumulation phase
        nominalPot = nominalPot * (1 + netPortfolioReturn) + nominalContribution;
        if (age === retirementAge) {
          potAtRetirementReal = nominalPot / cumulativeInflationFactor;
        }
      } else {
        // Retirement phase
        let stepFactor = 1.0;
        if (effectiveStepDownAge && age >= effectiveStepDownAge) {
          stepFactor = 1.0 - ((spendStepDownPct || 0) / 100);
        }
        yearSpendNominal = nominalDesiredSpend * stepFactor;

        if (age >= statePensionAge) {
          yearStatePensionNominal = nominalStatePension;
        }

        const netNeededFromPot = Math.max(0, yearSpendNominal - yearStatePensionNominal);
        const grossNeededFromPot = taxRate > 0 ? (netNeededFromPot / (1 - taxRate)) : netNeededFromPot;

        // Withdraw at mid-year, then compound remaining balance
        const startAfterWithdrawal = nominalPot - grossNeededFromPot * 0.5;
        const growthBase = Math.max(0, startAfterWithdrawal);
        const investmentGain = growthBase * netPortfolioReturn;
        const endPot = nominalPot + investmentGain - grossNeededFromPot;

        if (endPot >= 0) {
          yearWithdrawalNominal = grossNeededFromPot;
          yearTaxNominal = grossNeededFromPot - netNeededFromPot;
          nominalPot = endPot;
        } else {
          // Pot depleted during this year
          const maxGrossAvailable = Math.max(0, nominalPot + Math.max(0, investmentGain));
          yearWithdrawalNominal = maxGrossAvailable;
          const netDeliveredFromPot = maxGrossAvailable * (1 - taxRate);
          yearTaxNominal = maxGrossAvailable - netDeliveredFromPot;
          yearShortfallNominal = Math.max(0, netNeededFromPot - netDeliveredFromPot);
          nominalPot = 0;
          if (depletionAge === null) {
            depletionAge = age;
          }
        }
      }

      const deflator = adjustForInflation ? cumulativeInflationFactor : 1.0;

      yearlyRecords.push({
        age,
        yearOffset: y + 1,
        potReal: nominalPot / cumulativeInflationFactor,
        potNominal: nominalPot,
        potDisplay: nominalPot / deflator,
        spendReal: yearSpendNominal / deflator,
        statePensionReal: yearStatePensionNominal / deflator,
        propertyIncomeReal: propIncomeNominal / deflator,
        lumpSumReal: yearLumpSumNominal / deflator,
        withdrawalReal: yearWithdrawalNominal / deflator,
        taxPaidReal: yearTaxNominal / deflator,
        shortfallReal: yearShortfallNominal / deflator,
        portfolioReturnPct: netPortfolioReturn * 100,
        inflationPct: macro.inflation
      });
    }

    return {
      depletionAge,
      survived: depletionAge === null,
      potAtRetirementReal,
      terminalPotReal: yearlyRecords[yearlyRecords.length - 1].potReal,
      terminalPotDisplay: yearlyRecords[yearlyRecords.length - 1].potDisplay ?? yearlyRecords[yearlyRecords.length - 1].potReal,
      records: yearlyRecords
    };
  }

  runSimulation(params) {
    const numRuns = Math.min(5000, Math.max(100, Number(params.numSimulations) || 1000));
    const totalYears = Math.max(1, params.horizonAge - params.currentAge);
    const rng = this.createRng(params.seed || 20261116);

    const paths = [];
    let survivedCount = 0;
    const depletionAges = [];

    for (let i = 0; i < numRuns; i++) {
      const preRetireYears = Math.max(0, params.retirementAge - params.currentAge);
      const retireYears = Math.max(1, params.horizonAge - Math.max(params.currentAge, params.retirementAge));

      const prePath = preRetireYears > 0
        ? this.generateMacroPath(preRetireYears, params.simMethod, 'baseline', rng, params.customDrift)
        : [];
      const postPath = this.generateMacroPath(retireYears, params.simMethod, params.stressScenario, rng, params.customDrift);

      const fullMacroPath = [...prePath, ...postPath];
      const sim = this.simulateSinglePath(params, fullMacroPath);
      paths.push(sim);

      if (sim.survived) {
        survivedCount++;
      } else {
        depletionAges.push(sim.depletionAge);
      }
    }

    const ages = [];
    const percentiles = {
      p5: [],
      p10: [],
      p25: [],
      p50: [],
      p75: [],
      p90: [],
      p95: []
    };
    const survivalByAge = [];

    for (let t = 0; t <= totalYears; t++) {
      const age = params.currentAge + t;
      ages.push(age);

      const vals = paths.map(p => (t === 0 ? p.records[0].potReal : p.records[t].potDisplay)).sort((a, b) => a - b);
      const aliveCount = paths.filter(p => p.depletionAge === null || p.depletionAge > age).length;
      survivalByAge.push((aliveCount / numRuns) * 100);

      // Continuous linear interpolation between order statistics
      const getPct = (pct) => {
        if (vals.length === 0) return 0;
        const pos = (pct / 100) * (vals.length - 1);
        const lo = Math.floor(pos);
        const hi = Math.min(vals.length - 1, Math.ceil(pos));
        const frac = pos - lo;
        return vals[lo] * (1 - frac) + vals[hi] * frac;
      };

      percentiles.p5.push(getPct(5));
      percentiles.p10.push(getPct(10));
      percentiles.p25.push(getPct(25));
      percentiles.p50.push(getPct(50));
      percentiles.p75.push(getPct(75));
      percentiles.p90.push(getPct(90));
      percentiles.p95.push(getPct(95));
    }

    const sortedByOutcome = [...paths].sort((a, b) => {
      if (a.survived && b.survived) return a.terminalPotDisplay - b.terminalPotDisplay;
      if (a.survived) return 1;
      if (b.survived) return -1;
      return a.depletionAge - b.depletionAge;
    });

    const p10Path = sortedByOutcome[Math.floor((numRuns - 1) * 0.10)];
    const medianPath = sortedByOutcome[Math.floor((numRuns - 1) * 0.50)];
    const p90Path = sortedByOutcome[Math.floor((numRuns - 1) * 0.90)];

    const sampleTrajectories = [];
    const step = Math.max(1, Math.floor(numRuns / 25));
    for (let i = 0; i < numRuns && sampleTrajectories.length < 25; i += step) {
      sampleTrajectories.push(paths[i].records.map(r => r.potDisplay ?? r.potReal));
    }

    const historicalCohorts = this.runHistoricalCohorts(params);
    const swrInfo = this.estimateSafeWithdrawalRate(params);
    const blendedStats = this.computeBlendedSeriesStats(params);

    return {
      numRuns,
      ages,
      successRate: (survivedCount / numRuns) * 100,
      survivedCount,
      failedCount: numRuns - survivedCount,
      depletionAges,
      medianDepletionAge: medianPath.survived ? `${params.horizonAge}+` : `${medianPath.depletionAge}`,
      p10DepletionAge: p10Path.survived ? `${params.horizonAge}+` : `${p10Path.depletionAge}`,
      medianTerminalPot: percentiles.p50[percentiles.p50.length - 1],
      p10TerminalPot: percentiles.p10[percentiles.p10.length - 1],
      p90TerminalPot: percentiles.p90[percentiles.p90.length - 1],
      percentiles,
      survivalByAge,
      medianPath,
      p10Path,
      p90Path,
      sampleTrajectories,
      historicalCohorts,
      swrInfo,
      blendedStats
    };
  }

  runHistoricalCohorts(params) {
    const totalYears = Math.max(1, params.horizonAge - params.currentAge);
    const n = this.data.length;
    const allCohorts = [];

    for (let startIdx = 0; startIdx < n; startIdx++) {
      const startYear = this.data[startIdx].year;
      const availYears = n - startIdx;
      const isComplete = availYears >= totalYears;
      const runYears = Math.min(totalYears, availYears);

      const macroPath = [];
      for (let y = 0; y < runYears; y++) {
        macroPath.push({ ...this.data[startIdx + y] });
      }
      const sim = this.simulateSinglePath(params, macroPath, runYears);
      allCohorts.push({
        startYear,
        isComplete,
        runYears,
        survived: sim.survived,
        depletionAge: sim.depletionAge,
        terminalPot: sim.terminalPotDisplay,
        trajectory: sim.records.map(r => r.potDisplay ?? r.potReal)
      });
    }

    // Evaluate survival statistics & worst/median/best rankings strictly over complete, non-wrapped historical cohorts
    const completeCohorts = allCohorts.filter(c => c.isComplete);
    const evalSet = completeCohorts.length > 0 ? completeCohorts : allCohorts;

    const sorted = [...evalSet].sort((a, b) => {
      if (a.survived && b.survived) return a.terminalPot - b.terminalPot;
      if (a.survived) return 1;
      if (b.survived) return -1;
      return a.depletionAge - b.depletionAge;
    });

    return {
      all: allCohorts,
      complete: evalSet,
      completeCount: evalSet.length,
      firstStartYear: evalSet[0]?.startYear || this.data[0].year,
      lastCompleteStartYear: evalSet[evalSet.length - 1]?.startYear || this.data[n - 1].year,
      worst: sorted[0],
      secondWorst: sorted[1] || sorted[0],
      median: sorted[Math.floor((sorted.length - 1) / 2)],
      best: sorted[sorted.length - 1],
      historicalSuccessRate: (evalSet.filter(c => c.survived).length / Math.max(1, evalSet.length)) * 100
    };
  }

  estimateSafeWithdrawalRate(params) {
    const testRuns = 200;
    const rng = this.createRng(99991);
    const preRetireYears = Math.max(0, params.retirementAge - params.currentAge);
    const retireYears = Math.max(1, params.horizonAge - Math.max(params.currentAge, params.retirementAge));

    const fixedPaths = [];
    for (let i = 0; i < testRuns; i++) {
      const pre = preRetireYears > 0 ? this.generateMacroPath(preRetireYears, params.simMethod, 'baseline', rng, params.customDrift) : [];
      const post = this.generateMacroPath(retireYears, params.simMethod, params.stressScenario, rng, params.customDrift);
      fixedPaths.push([...pre, ...post]);
    }

    const evalSpend = (spendCandidate) => {
      let ok = 0;
      const testParams = { ...params, desiredSpend: spendCandidate };
      for (let i = 0; i < testRuns; i++) {
        if (this.simulateSinglePath(testParams, fixedPaths[i]).survived) ok++;
      }
      return (ok / testRuns) * 100;
    };

    let safeSpend90 = 0;
    if (evalSpend(0) >= 90) {
      let low = 0;
      let high = Math.max(params.initialPot * 0.25, params.desiredSpend * 2.5, 150000);
      for (let iter = 0; iter < 14; iter++) {
        const mid = (low + high) / 2;
        if (evalSpend(mid) >= 90) {
          low = mid;
        } else {
          high = mid;
        }
      }
      safeSpend90 = Math.round(low / 100) * 100;
    }

    // Compute median projected real pot at retirement age so implied withdrawal rate reflects actual retirement pot
    const retirePots = fixedPaths
      .map(fp => this.simulateSinglePath({ ...params, desiredSpend: safeSpend90 }, fp).potAtRetirementReal)
      .sort((a, b) => a - b);
    const medianPotAtRetire = retirePots[Math.floor((retirePots.length - 1) / 2)] || params.initialPot;

    const spAtStartOfRetirement = params.retirementAge >= params.statePensionAge ? params.statePensionAmount : 0;
    const taxRate = Math.min(0.55, Math.max(0, (Number(params.withdrawalTaxPct) || 0) / 100));
    const netWithdrawalAtRetire = Math.max(0, params.desiredSpend - spAtStartOfRetirement);
    const grossWithdrawalAtRetire = taxRate > 0 ? (netWithdrawalAtRetire / (1 - taxRate)) : netWithdrawalAtRetire;

    const safeNetWithdrawal = Math.max(0, safeSpend90 - spAtStartOfRetirement);
    const safeGrossWithdrawal = taxRate > 0 ? (safeNetWithdrawal / (1 - taxRate)) : safeNetWithdrawal;

    const currentImpliedRate = medianPotAtRetire > 0 ? (grossWithdrawalAtRetire / medianPotAtRetire) * 100 : 0;
    const safeWithdrawalRatePct = medianPotAtRetire > 0 ? (safeGrossWithdrawal / medianPotAtRetire) * 100 : 0;

    return {
      safeAnnualSpend90: safeSpend90,
      medianPotAtRetire,
      currentImpliedRate,
      safeWithdrawalRatePct
    };
  }
}

window.RetirementSimulator = RetirementSimulator;
