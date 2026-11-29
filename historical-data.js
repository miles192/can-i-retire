// Compatibility Bridge for Historical Dataset Plugins
// Dataset definitions now live as modular plugins in datasets/:
//   - datasets/registry.js           (plugin registry)
//   - datasets/shared-global-data.js (shared US/Global shares, metals, crypto)
//   - datasets/uk.js                 (UK default plugin)
//   - datasets/us.js                 (US plugin)
//
// Exposes window.HISTORICAL_DATA_DEFAULT and window.STRESS_SCENARIOS from the
// default plugin for backward compatibility.

(function () {
  if (!window.HistoricalDatasetRegistry) return;
  const defaultPlugin = window.HistoricalDatasetRegistry.getDefault();
  if (!defaultPlugin) return;

  window.HISTORICAL_DATA_DEFAULT = window.HistoricalDatasetRegistry.getData(defaultPlugin.id);
  window.STRESS_SCENARIOS = defaultPlugin.stressScenarios;
})();
