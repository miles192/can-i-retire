// Main Application Controller for Retirement Forecaster

(function () {
  const registry = window.HistoricalDatasetRegistry;
  let activePlugin = registry.getDefault();
  const simulator = new window.RetirementSimulator(activePlugin);
  const charts = new window.ForecasterCharts(activePlugin);

  function buildDefaultEquityWeights(plugin) {
    const weights = {};
    plugin.equityMarkets.forEach(m => {
      weights[m.key] = m.defaultWeight;
    });
    return weights;
  }

  const state = {
    datasetId: activePlugin.id,
    activeTab: 'fan', // 'fan' | 'survival' | 'cashflow' | 'historical'
    cashflowMode: 'median', // 'median' | 'p10'
    historicalMode: 'cohorts', // 'cohorts' | 'equities' | 'macro' | 'commodities_crypto'
    showSpaghetti: true,
    seed: 20261116,
    equityWeightsByDataset: {
      [activePlugin.id]: buildDefaultEquityWeights(activePlugin)
    },
    customDataByDataset: {},
    params: {
      currentAge: 58,
      retirementAge: 62,
      horizonAge: 95,
      initialPot: 550000,
      annualContribution: 18000,
      desiredSpend: 38000,
      spendStepDownAge: 80,
      spendStepDownPct: 15,
      statePensionAge: activePlugin.publicPension?.defaultAge ?? 67,
      statePensionAmount: activePlugin.publicPension?.defaultAmount ?? 11500,
      tripleLock: activePlugin.publicPension?.escalation?.defaultChecked ?? true,
      // Top-level Asset Class Weights (sum = 100%)
      equityAllocationPct: 55,
      giltsAllocationPct: 15,
      cashAllocationPct: 5,
      propertyAllocationPct: 15,
      commoditiesAllocationPct: 8,
      cryptoAllocationPct: 2,
      // Regional Share Weights (% of Stocks, sum = 100%, keyed by active plugin's equityMarkets)
      equityWeights: buildDefaultEquityWeights(activePlugin),
      // Precious Metal Commodity Weights (% of Commodities, sum = 100%)
      goldWeightPct: 60,
      silverWeightPct: 25,
      platinumWeightPct: 15,
      // Property & Fee Parameters
      propertyYieldPct: 2.5,
      downsizeAge: 75,
      downsizeEquityRelease: 0,
      withdrawalTaxPct: 0,
      annualFeePct: 0.45,
      numSimulations: 1500,
      simMethod: 'bootstrap_block',
      stressScenario: 'baseline',
      adjustForInflation: true,
      customDrift: {
        equityDelta: 0,
        interestDelta: 0,
        propertyDelta: 0,
        inflationDelta: 0
      }
    },
    lastResult: null
  };

  function $(id) {
    return document.getElementById(id);
  }

  function readNum(id, fallback) {
    const el = $(id);
    if (!el) return fallback;
    const raw = String(el.value ?? '').trim();
    if (raw === '') return fallback;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  }

  // Generic helper to rebalance a group of sliders so they always sum to 100%
  function normalizeGroupValues(items, changedKey) {
    const changedItem = items.find(it => it.key === changedKey) || items[0];
    changedItem.val = Math.max(0, Math.min(100, Math.round(changedItem.val)));

    const others = items.filter(it => it.key !== changedItem.key);
    const rem = Math.max(0, 100 - changedItem.val);
    const otherSum = others.reduce((acc, it) => acc + it.val, 0);

    if (otherSum === 0) {
      if (others.length > 0) {
        others[0].val = rem;
        for (let i = 1; i < others.length; i++) others[i].val = 0;
      }
    } else {
      let running = 0;
      for (let i = 0; i < others.length - 1; i++) {
        const v = Math.round((others[i].val / otherSum) * rem);
        others[i].val = v;
        running += v;
      }
      if (others.length > 0) {
        others[others.length - 1].val = Math.max(0, rem - running);
      }
    }
  }

  // Render the header Dataset Switcher dynamically from all registered plugins
  function renderDatasetSwitcher() {
    const container = $('dataset-switcher');
    if (!container) return;
    const plugins = registry.getAll();

    if (plugins.length <= 4) {
      container.innerHTML = `
        <span class="dataset-switcher-label">Dataset</span>
        ${plugins.map(pl => `
          <button
            type="button"
            class="dataset-pill ${pl.id === activePlugin.id ? 'active' : ''}"
            data-dataset-id="${pl.id}"
            title="Switch historical dataset to ${pl.name}"
            aria-pressed="${pl.id === activePlugin.id ? 'true' : 'false'}"
          >${pl.flag || ''} ${pl.shortName}</button>
        `).join('')}
      `;
      container.querySelectorAll('[data-dataset-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-dataset-id');
          if (targetId && targetId !== activePlugin.id) {
            applyDatasetPlugin(targetId);
          }
        });
      });
    } else {
      container.innerHTML = `
        <span class="dataset-switcher-label">Dataset</span>
        <select id="select-dataset-plugin" class="dataset-select" aria-label="Historical Dataset Region">
          ${plugins.map(pl => `
            <option value="${pl.id}" ${pl.id === activePlugin.id ? 'selected' : ''}>
              ${pl.flag ? pl.flag + ' ' : ''}${pl.name}
            </option>
          `).join('')}
        </select>
      `;
      $('select-dataset-plugin').addEventListener('change', (e) => {
        applyDatasetPlugin(e.target.value);
      });
    }
  }

  // Dynamically render Equity Region sliders for the active plugin's equityMarkets
  function renderEquityRegionControls() {
    const barEl = $('equity-region-bar');
    const slidersEl = $('equity-region-sliders');
    if (!barEl || !slidersEl) return;

    const weights = state.params.equityWeights;
    const mkts = activePlugin.equityMarkets;

    barEl.innerHTML = mkts.map(m => {
      const w = weights[m.key] ?? m.defaultWeight;
      const segClass = m.segClass || '';
      const bgStyle = segClass ? '' : `background:${m.color || '#38bdf8'};`;
      return `<div class="${segClass}" id="alloc-seg-eq-${m.key}" style="width:${w}%;${bgStyle}" title="${m.label}"></div>`;
    }).join('');

    slidersEl.innerHTML = mkts.map(m => {
      const w = weights[m.key] ?? m.defaultWeight;
      const dotHtml = m.dotClass
        ? `<span class="dot ${m.dotClass}"></span>`
        : `<span class="dot" style="background:${m.color || '#38bdf8'}"></span>`;
      return `
        <div class="field-group">
          <label class="field-label" for="input-eq-mkt-${m.key}">
            <span>${dotHtml}${m.label}</span>
            <span class="field-val" id="val-eq-mkt-${m.key}">${w}%</span>
          </label>
          <input type="range" id="input-eq-mkt-${m.key}" data-eq-mkt="${m.key}" value="${w}" min="0" max="100" step="5" />
        </div>
      `;
    }).join('');

    slidersEl.querySelectorAll('[data-eq-mkt]').forEach(input => {
      input.addEventListener('input', () => {
        syncRegionSliders(input.getAttribute('data-eq-mkt'));
        runAndRefresh();
      });
    });

    updateSubBreakdownLabels();
  }

  // Dynamically render Stress Scenario pills for the active plugin
  function renderStressPills() {
    const container = $('stress-pills-container');
    if (!container) return;
    const scenarios = Object.values(activePlugin.stressScenarios || {});
    if (!activePlugin.stressScenarios[state.params.stressScenario]) {
      state.params.stressScenario = 'baseline';
    }

    container.innerHTML = scenarios.map(sc => {
      const isActive = sc.id === state.params.stressScenario;
      const cls = isActive ? (sc.id === 'baseline' ? 'active' : 'active-danger') : '';
      return `<button type="button" class="stress-pill ${cls}" data-stress="${sc.id}">${sc.pillLabel || sc.name}</button>`;
    }).join('');

    const activeScenario = activePlugin.stressScenarios[state.params.stressScenario] || scenarios[0];
    if ($('stress-desc') && activeScenario) {
      $('stress-desc').textContent = activeScenario.description;
    }

    container.querySelectorAll('[data-stress]').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('[data-stress]').forEach(b => {
          b.classList.remove('active', 'active-danger');
        });
        const sId = btn.getAttribute('data-stress');
        state.params.stressScenario = sId;
        btn.classList.add(sId === 'baseline' ? 'active' : 'active-danger');
        $('stress-desc').textContent = activePlugin.stressScenarios[sId].description;
        runAndRefresh();
      });
    });
  }

  // Apply a dataset plugin across UI labels, simulator, charts, equity region controls, and stress pills
  function applyDatasetPlugin(pluginId, { isInitial = false, preserveSavedInputs = false } = {}) {
    const prevPlugin = activePlugin;
    const nextPlugin = registry.get(pluginId);
    if (!nextPlugin) return;

    activePlugin = nextPlugin;
    state.datasetId = nextPlugin.id;

    // Restore or initialize per-dataset equity weights
    if (!state.equityWeightsByDataset[nextPlugin.id]) {
      state.equityWeightsByDataset[nextPlugin.id] = buildDefaultEquityWeights(nextPlugin);
    }
    state.params.equityWeights = { ...state.equityWeightsByDataset[nextPlugin.id] };

    // Update simulator & charts with new dataset plugin
    simulator.setDataset(nextPlugin, state.customDataByDataset[nextPlugin.id] || null);
    charts.setDataset(nextPlugin);

    // Update header & global currency symbols
    const sym = nextPlugin.currency.symbol;
    if ($('brand-subtitle')) $('brand-subtitle').textContent = nextPlugin.subtitle;
    if ($('btn-open-data-label')) {
      $('btn-open-data-label').textContent = `📊 ${nextPlugin.shortName} Data Manager (${simulator.data[0].year}–${simulator.data[simulator.data.length - 1].year})`;
    }
    document.querySelectorAll('.currency-sym').forEach(el => { el.textContent = sym; });

    // Update Section 3 macro asset labels
    const ma = nextPlugin.macroAssets;
    if ($('label-gov-bonds')) $('label-gov-bonds').textContent = ma.govBonds.label;
    if ($('label-cash-interest')) $('label-cash-interest').textContent = ma.cashInterest.label;
    if ($('label-housing')) $('label-housing').textContent = ma.housing.label;
    if ($('label-prop-yield')) $('label-prop-yield').textContent = ma.housing.yieldLabel;
    if ($('alloc-seg-gilts')) $('alloc-seg-gilts').title = ma.govBonds.shortLabel;
    if ($('alloc-seg-cash')) $('alloc-seg-cash').title = ma.cashInterest.shortLabel;
    if ($('alloc-seg-prop')) $('alloc-seg-prop').title = ma.housing.shortLabel;

    // Update Section 4 public pension / Social Security labels & defaults
    const pp = nextPlugin.publicPension;
    if ($('section-pension-title')) $('section-pension-title').textContent = pp.sectionTitle;
    if ($('label-sp-age')) $('label-sp-age').textContent = pp.ageLabel;
    if ($('label-sp-amount')) {
      $('label-sp-amount').innerHTML = `${pp.amountLabel} (<span class="currency-sym">${sym}</span>/yr)`;
    }

    // If user hasn't customized the public pension amount away from previous plugin's default, switch to new default
    if (!preserveSavedInputs) {
      const curSpAmt = readNum('input-sp-amount', prevPlugin.publicPension.defaultAmount);
      if (!isInitial && curSpAmt === prevPlugin.publicPension.defaultAmount) {
        $('input-sp-amount').value = pp.defaultAmount;
      } else if (isInitial) {
        $('input-sp-amount').value = pp.defaultAmount;
      }
    }

    // Escalation checkbox (e.g. UK Triple-Lock) vs static note (e.g. US Social Security COLA)
    const esc = pp.escalation || {};
    const tlRow = $('triple-lock-row');
    const tlInput = $('input-triple-lock');
    const tlLabel = $('label-triple-lock');
    const escNote = $('pension-escalation-note');
    if (esc.hasBonusFloor) {
      if (tlRow) tlRow.style.display = 'flex';
      if (tlLabel) tlLabel.textContent = esc.checkboxLabel;
      if (tlInput && !preserveSavedInputs) tlInput.checked = Boolean(esc.defaultChecked);
      if (escNote) escNote.style.display = 'none';
    } else {
      if (tlRow) tlRow.style.display = 'none';
      if (tlInput) tlInput.checked = false;
      if (escNote) {
        escNote.textContent = esc.staticNote || '';
        escNote.style.display = esc.staticNote ? 'block' : 'none';
      }
    }

    // Update Chart tab & Calibration table & Modal headings
    if ($('tab-cashflow-btn')) {
      $('tab-cashflow-btn').textContent = `${nextPlugin.ui?.cashflowTabIcon || '💷'} Annual Income & Drawdown`;
    }
    if ($('calibration-table-title')) {
      $('calibration-table-title').textContent = `${nextPlugin.shortName} Historical Dataset Calibration (${simulator.data[0].year}–${simulator.data[simulator.data.length - 1].year})`;
    }
    if ($('modal-title')) $('modal-title').textContent = nextPlugin.ui?.modalTitle || `${nextPlugin.name} Historical Dataset`;
    if ($('modal-desc')) $('modal-desc').textContent = nextPlugin.ui?.modalDescription || '';

    renderDatasetSwitcher();
    renderEquityRegionControls();
    renderStressPills();

    if (!isInitial) {
      runAndRefresh();
    }
  }

  function updateSubBreakdownLabels() {
    const p = state.params;
    const eqShare = p.equityAllocationPct / 100;
    const commShare = p.commoditiesAllocationPct / 100;

    // Dynamic Regional Share labels
    const summaryParts = [];
    activePlugin.equityMarkets.forEach(m => {
      const w = p.equityWeights[m.key] ?? m.defaultWeight;
      const eff = (w * eqShare).toFixed(1);
      const valEl = $(`val-eq-mkt-${m.key}`);
      const segEl = $(`alloc-seg-eq-${m.key}`);
      if (valEl) valEl.innerHTML = `${w}% <small class="eff-pct">(${eff}% pot)</small>`;
      if (segEl) segEl.style.width = `${w}%`;
      summaryParts.push(`${m.shortLabel} ${w}`);
    });
    if ($('val-eq-region-summary')) {
      $('val-eq-region-summary').textContent = summaryParts.join(' / ');
    }

    // Precious Metal Commodity labels
    const effGold = (p.goldWeightPct * commShare).toFixed(1);
    const effSilver = (p.silverWeightPct * commShare).toFixed(1);
    const effPlat = (p.platinumWeightPct * commShare).toFixed(1);

    $('val-gold-weight').innerHTML = `${p.goldWeightPct}% <small class="eff-pct">(${effGold}% pot)</small>`;
    $('val-silver-weight').innerHTML = `${p.silverWeightPct}% <small class="eff-pct">(${effSilver}% pot)</small>`;
    $('val-platinum-weight').innerHTML = `${p.platinumWeightPct}% <small class="eff-pct">(${effPlat}% pot)</small>`;
    $('val-comm-metal-summary').textContent = `Au ${p.goldWeightPct} / Ag ${p.silverWeightPct} / Pt ${p.platinumWeightPct}`;

    $('alloc-seg-gold').style.width = `${p.goldWeightPct}%`;
    $('alloc-seg-silver').style.width = `${p.silverWeightPct}%`;
    $('alloc-seg-platinum').style.width = `${p.platinumWeightPct}%`;
  }

  function syncAllocationSliders(changedKey) {
    const items = [
      { key: 'eq', inputId: 'input-eq-pct', valId: 'val-eq-pct', segId: 'alloc-seg-eq', paramKey: 'equityAllocationPct', val: Number($('input-eq-pct').value) },
      { key: 'gilts', inputId: 'input-gilts-pct', valId: 'val-gilts-pct', segId: 'alloc-seg-gilts', paramKey: 'giltsAllocationPct', val: Number($('input-gilts-pct').value) },
      { key: 'cash', inputId: 'input-cash-pct', valId: 'val-cash-pct', segId: 'alloc-seg-cash', paramKey: 'cashAllocationPct', val: Number($('input-cash-pct').value) },
      { key: 'prop', inputId: 'input-prop-pct', valId: 'val-prop-pct', segId: 'alloc-seg-prop', paramKey: 'propertyAllocationPct', val: Number($('input-prop-pct').value) },
      { key: 'comm', inputId: 'input-comm-pct', valId: 'val-comm-pct', segId: 'alloc-seg-comm', paramKey: 'commoditiesAllocationPct', val: Number($('input-comm-pct').value) },
      { key: 'crypto', inputId: 'input-crypto-pct', valId: 'val-crypto-pct', segId: 'alloc-seg-crypto', paramKey: 'cryptoAllocationPct', val: Number($('input-crypto-pct').value) }
    ];

    const total = items.reduce((a, b) => a + b.val, 0);
    if (total !== 100) {
      normalizeGroupValues(items, changedKey);
    }

    items.forEach(it => {
      $(it.inputId).value = it.val;
      $(it.valId).textContent = `${it.val}%`;
      $(it.segId).style.width = `${it.val}%`;
      state.params[it.paramKey] = it.val;
    });

    updateSubBreakdownLabels();
  }

  function syncRegionSliders(changedKey) {
    const items = activePlugin.equityMarkets.map(m => {
      const inputEl = $(`input-eq-mkt-${m.key}`);
      return {
        key: m.key,
        inputEl,
        val: inputEl ? Number(inputEl.value) : (state.params.equityWeights[m.key] ?? m.defaultWeight)
      };
    });

    const total = items.reduce((a, b) => a + b.val, 0);
    if (total !== 100) {
      normalizeGroupValues(items, changedKey);
    }

    items.forEach(it => {
      if (it.inputEl) it.inputEl.value = it.val;
      state.params.equityWeights[it.key] = it.val;
    });
    state.equityWeightsByDataset[activePlugin.id] = { ...state.params.equityWeights };

    updateSubBreakdownLabels();
  }

  function syncCommoditySliders(changedKey) {
    const items = [
      { key: 'gold', inputId: 'input-gold-weight', paramKey: 'goldWeightPct', val: Number($('input-gold-weight').value) },
      { key: 'silver', inputId: 'input-silver-weight', paramKey: 'silverWeightPct', val: Number($('input-silver-weight').value) },
      { key: 'platinum', inputId: 'input-platinum-weight', paramKey: 'platinumWeightPct', val: Number($('input-platinum-weight').value) }
    ];

    const total = items.reduce((a, b) => a + b.val, 0);
    if (total !== 100) {
      normalizeGroupValues(items, changedKey);
    }

    items.forEach(it => {
      $(it.inputId).value = it.val;
      state.params[it.paramKey] = it.val;
    });

    updateSubBreakdownLabels();
  }

  function readParamsFromInputs() {
    const p = state.params;
    p.currentAge = Math.min(90, Math.max(20, readNum('input-current-age', 58)));
    p.retirementAge = Math.max(p.currentAge, Math.min(92, readNum('input-retirement-age', 62)));
    p.horizonAge = Math.max(p.retirementAge + 5, Math.min(110, readNum('input-horizon-age', 95)));

    p.initialPot = Math.max(0, readNum('input-initial-pot', 550000));
    p.annualContribution = Math.max(0, readNum('input-annual-contrib', 18000));
    p.desiredSpend = Math.max(0, readNum('input-desired-spend', 38000));
    p.withdrawalTaxPct = Math.min(45, Math.max(0, readNum('input-withdrawal-tax-pct', 0)));
    p.spendStepDownAge = Math.max(p.retirementAge, readNum('input-stepdown-age', 80));
    p.spendStepDownPct = Math.min(80, Math.max(0, readNum('input-stepdown-pct', 15)));

    p.statePensionAge = Math.min(85, Math.max(55, readNum('input-sp-age', activePlugin.publicPension?.defaultAge ?? 67)));
    p.statePensionAmount = Math.max(0, readNum('input-sp-amount', activePlugin.publicPension?.defaultAmount ?? 11500));
    p.tripleLock = Boolean(activePlugin.publicPension?.escalation?.hasBonusFloor && $('input-triple-lock')?.checked);

    p.propertyYieldPct = Math.max(0, readNum('input-prop-yield', 2.5));
    p.downsizeAge = readNum('input-downsize-age', 75);
    p.downsizeEquityRelease = readNum('input-downsize-amount', 0);
    p.annualFeePct = Math.max(0, readNum('input-fee-pct', 0.45));

    p.numSimulations = readNum('select-sim-count', 1500);
    p.simMethod = $('select-sim-method').value;
    p.adjustForInflation = $('input-real-terms').checked;

    p.customDrift.inflationDelta = readNum('input-drift-inflation', 0);
    p.customDrift.equityDelta = readNum('input-drift-equity', 0);

    $('val-stepdown-pct').textContent = `-${p.spendStepDownPct}% at ${p.spendStepDownAge}`;
    $('val-drift-inflation').textContent = `${p.customDrift.inflationDelta >= 0 ? '+' : ''}${p.customDrift.inflationDelta.toFixed(1)}%`;
    $('val-drift-equity').textContent = `${p.customDrift.equityDelta >= 0 ? '+' : ''}${p.customDrift.equityDelta.toFixed(1)}%`;
  }

  function updateKpiCards(res) {
    const p = state.params;

    // 1. Success Probability
    const kpiSuccess = $('kpi-success-card');
    const rate = res.successRate;
    $('kpi-success-val').textContent = `${rate.toFixed(1)}%`;
    $('kpi-success-sub').textContent = `${res.survivedCount.toLocaleString()} / ${res.numRuns.toLocaleString()} paths last to ${p.horizonAge}`;
    kpiSuccess.className = 'kpi-card ' + (rate >= 85 ? 'status-good' : (rate >= 65 ? 'status-warn' : 'status-danger'));

    // 2. Median Longevity
    const medCard = $('kpi-median-card');
    $('kpi-median-val').textContent = `Age ${res.medianDepletionAge}`;
    const medYears = res.medianPath.survived
      ? `${p.horizonAge - p.retirementAge}+ yrs in retirement`
      : `${Math.max(0, res.medianPath.depletionAge - p.retirementAge)} yrs in retirement`;
    $('kpi-median-sub').textContent = medYears;
    medCard.className = 'kpi-card ' + (res.medianPath.survived ? 'status-good' : 'status-warn');

    // 3. 10th Percentile Stress Longevity
    const p10Card = $('kpi-p10-card');
    $('kpi-p10-val').textContent = `Age ${res.p10DepletionAge}`;
    $('kpi-p10-sub').textContent = res.p10Path.survived
      ? `Remains solvent (${charts.formatCurrency(res.p10TerminalPot)})`
      : `Depletes ${p.horizonAge - res.p10Path.depletionAge} yrs before target`;
    p10Card.className = 'kpi-card ' + (res.p10Path.survived ? 'status-good' : 'status-danger');

    // 4. Median Terminal Pot
    $('kpi-terminal-val').textContent = charts.formatCurrency(res.medianTerminalPot, true);
    $('kpi-terminal-sub').textContent = `90th Pct: ${charts.formatCurrency(res.p90TerminalPot, true)}`;

    // 5. Safe Spend / Withdrawal Rate (90% Confidence)
    const swr = res.swrInfo;
    $('kpi-swr-val').textContent = charts.formatCurrency(swr.safeAnnualSpend90, false);
    const diff = swr.safeAnnualSpend90 - p.desiredSpend;
    const diffLabel = diff >= 0
      ? `+${charts.formatCurrency(diff, false)} buffer vs target`
      : `${charts.formatCurrency(diff, false)} vs current spend`;
    $('kpi-swr-sub').textContent = `90% Conf. Spend (${diffLabel})`;
  }

  function updateLegendAndControls() {
    const legendEl = $('chart-legend');
    const subControlsEl = $('chart-subcontrols');

    if (state.activeTab === 'fan') {
      subControlsEl.innerHTML = `
        <label class="checkbox-row" style="margin:0;">
          <input type="checkbox" id="toggle-spaghetti" ${state.showSpaghetti ? 'checked' : ''} />
          <span>Show 25 Sample Monte Carlo Paths</span>
        </label>
      `;
      $('toggle-spaghetti').addEventListener('change', (e) => {
        state.showSpaghetti = e.target.checked;
        renderActiveChart();
      });

      legendEl.innerHTML = `
        <div class="legend-item"><span class="dot dot-emerald"></span>90th Percentile (Optimistic)</div>
        <div class="legend-item"><span class="dot dot-cyan"></span>50th Percentile (Median Trajectory)</div>
        <div class="legend-item"><span class="dot dot-red"></span>10th Percentile (Stress Tail)</div>
        <div class="legend-item"><span class="dot" style="background:rgba(56,189,248,0.35)"></span>25th–75th &amp; 5th–95th Confidence Bands</div>
      `;
    } else if (state.activeTab === 'survival') {
      subControlsEl.innerHTML = `<span style="font-size:0.78rem;color:var(--text-muted);">Green curve = % solvent by age | Red bars = depletion frequency at each age</span>`;
      legendEl.innerHTML = `
        <div class="legend-item"><span class="dot dot-emerald"></span>Portfolio Survival Probability (%)</div>
        <div class="legend-item"><span class="dot dot-red"></span>Depletion Age Histogram (% of Runs Exhausted)</div>
      `;
    } else if (state.activeTab === 'cashflow') {
      subControlsEl.innerHTML = `
        <div class="stress-pills">
          <button class="stress-pill ${state.cashflowMode === 'median' ? 'active' : ''}" id="cf-btn-median">Median Trajectory (P50)</button>
          <button class="stress-pill ${state.cashflowMode === 'p10' ? 'active-danger' : ''}" id="cf-btn-p10">Stress Trajectory (Worst 10%)</button>
        </div>
      `;
      $('cf-btn-median').addEventListener('click', () => {
        state.cashflowMode = 'median';
        updateLegendAndControls();
        renderActiveChart();
      });
      $('cf-btn-p10').addEventListener('click', () => {
        state.cashflowMode = 'p10';
        updateLegendAndControls();
        renderActiveChart();
      });

      const taxLegend = state.params.withdrawalTaxPct > 0
        ? `<div class="legend-item"><span class="dot dot-amber"></span>Pot Withdrawal Tax (${state.params.withdrawalTaxPct}%)</div>`
        : '';
      const pensionLegend = activePlugin.publicPension?.legendLabel || 'State Pension Income';
      legendEl.innerHTML = `
        <div class="legend-item"><span class="dot dot-violet"></span>${pensionLegend}</div>
        <div class="legend-item"><span class="dot dot-cyan"></span>Net Pension Pot Drawdown</div>
        ${taxLegend}
        <div class="legend-item"><span class="dot dot-red"></span>Unmet Spending Shortfall (Pot Exhausted)</div>
      `;
    } else if (state.activeTab === 'historical') {
      const ui = activePlugin.ui || {};
      const ma = activePlugin.macroAssets;
      subControlsEl.innerHTML = `
        <div class="stress-pills">
          <button class="stress-pill ${state.historicalMode === 'cohorts' ? 'active' : ''}" data-hmode="cohorts">Cohort Backtest</button>
          <button class="stress-pill ${state.historicalMode === 'equities' ? 'active' : ''}" data-hmode="equities">${ui.equitiesChartTab || 'Shares'}</button>
          <button class="stress-pill ${state.historicalMode === 'macro' ? 'active' : ''}" data-hmode="macro">${ui.macroChartTab || 'Macro & Housing'}</button>
          <button class="stress-pill ${state.historicalMode === 'commodities_crypto' ? 'active' : ''}" data-hmode="commodities_crypto">Gold, Silver, Platinum &amp; Crypto</button>
        </div>
      `;
      subControlsEl.querySelectorAll('[data-hmode]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.historicalMode = btn.getAttribute('data-hmode');
          updateLegendAndControls();
          renderActiveChart();
        });
      });

      if (state.historicalMode === 'cohorts') {
        const c = state.lastResult.historicalCohorts;
        legendEl.innerHTML = `
          <div class="legend-item"><span class="dot dot-cyan"></span>Median Cohort (${c.median.startYear})</div>
          <div class="legend-item"><span class="dot dot-red"></span>Worst Cohort (${c.worst.startYear})</div>
          <div class="legend-item"><span class="dot dot-amber"></span>1973 Stagflation Cohort</div>
          <div class="legend-item"><span class="dot dot-violet"></span>2000 Dot-Com Peak (to 2025)</div>
          <div class="legend-item"><span style="color:var(--accent-emerald);font-weight:700;">${c.completeCount} Complete Cohorts (${c.firstStartYear}–${c.lastCompleteStartYear}): ${c.historicalSuccessRate.toFixed(1)}% Survival</span></div>
        `;
      } else if (state.historicalMode === 'equities') {
        legendEl.innerHTML = activePlugin.equityMarkets.map(m => {
          const dotHtml = m.dotClass
            ? `<span class="dot ${m.dotClass}"></span>`
            : `<span class="dot" style="background:${m.color || '#38bdf8'}"></span>`;
          return `<div class="legend-item">${dotHtml}${m.legendLabel || m.label}</div>`;
        }).join('');
      } else if (state.historicalMode === 'macro') {
        legendEl.innerHTML = `
          <div class="legend-item"><span class="dot dot-emerald"></span>${ma.housing.legendLabel}</div>
          <div class="legend-item"><span class="dot dot-cyan"></span>${ma.govBonds.legendLabel}</div>
          <div class="legend-item"><span class="dot dot-amber"></span>${ma.cashInterest.legendLabel}</div>
          <div class="legend-item"><span class="dot dot-red"></span>${ma.inflation.legendLabel}</div>
        `;
      } else if (state.historicalMode === 'commodities_crypto') {
        legendEl.innerHTML = `
          <div class="legend-item"><span class="dot dot-amber"></span>Gold Bullion (World Bank • 1961–2025)</div>
          <div class="legend-item"><span class="dot dot-silver"></span>Silver Bullion (World Bank • 1961–2025)</div>
          <div class="legend-item"><span class="dot dot-cyan"></span>Platinum (World Bank • 1961–2025)</div>
          <div class="legend-item"><span class="dot dot-pink"></span>Crypto / Bitcoin (2011–2025 • ▲ indicates &gt;200% peak)</div>
        `;
      }
    }
  }

  function renderActiveChart() {
    const canvas = $('main-chart-canvas');
    const tooltip = $('chart-tooltip');
    if (tooltip) tooltip.style.display = 'none';

    if (state.activeTab === 'fan') {
      charts.renderFanChart(canvas, tooltip, state.lastResult, state.params, {
        showSpaghetti: state.showSpaghetti
      });
    } else if (state.activeTab === 'survival') {
      charts.renderSurvivalChart(canvas, tooltip, state.lastResult, state.params);
    } else if (state.activeTab === 'cashflow') {
      charts.renderCashflowChart(canvas, tooltip, state.lastResult, state.params, state.cashflowMode);
    } else if (state.activeTab === 'historical') {
      charts.renderHistoricalChart(canvas, tooltip, state.lastResult, simulator.data, state.historicalMode);
    }
  }

  function updateSecondaryTables(res) {
    const st = simulator.stats;
    const p = state.params;
    const bs = res.blendedStats;
    const ma = activePlugin.macroAssets;

    const eqShare = p.equityAllocationPct / 100;
    const commShare = p.commoditiesAllocationPct / 100;

    const effGold = (p.goldWeightPct * commShare).toFixed(1) + '%';
    const effSilver = (p.silverWeightPct * commShare).toFixed(1) + '%';
    const effPlat = (p.platinumWeightPct * commShare).toFixed(1) + '%';

    const baseFirstYr = simulator.data[0]?.year || 1928;
    const fmtRow = (dotSpec, label, wtStr, key, isSub = false) => {
      const m = st.means[key];
      const gm = st.geoMeans?.[key] ?? m;
      const sd = st.stds[key];
      const mn = st.mins[key];
      const mx = st.maxs[key];
      const mnYr = st.minYears[key];
      const mxYr = st.maxYears[key];
      const fYr = st.firstYears?.[key];
      const lYr = st.lastYears?.[key];
      const rangeBadge = (fYr && fYr > baseFirstYr)
        ? ` <small style="color:var(--text-muted)">(${fYr}–${lYr})</small>`
        : '';
      const rowStyle = isSub ? 'color:var(--text-secondary);font-size:0.77rem;' : '';
      const indent = isSub ? 'padding-left:16px;' : '';
      const dotHtml = dotSpec.startsWith('dot-')
        ? `<span class="dot ${dotSpec}"></span>`
        : `<span class="dot" style="background:${dotSpec}"></span>`;
      return `
        <tr style="${rowStyle}">
          <td style="${indent}">${dotHtml}${label}${rangeBadge}</td>
          <td>${wtStr}</td>
          <td title="Arithmetic: ${m.toFixed(2)}% | Geometric CAGR: ${gm.toFixed(2)}%">${m.toFixed(1)}% <small style="color:var(--text-muted)">/ ${gm.toFixed(1)}%</small></td>
          <td>${sd.toFixed(2)}%</td>
          <td style="color:var(--accent-rose)" title="Year ${mnYr}">${mn.toFixed(1)}% <small style="color:var(--text-muted)">(${mnYr})</small></td>
          <td style="color:var(--accent-emerald)" title="Year ${mxYr}">+${mx.toFixed(1)}% <small style="color:var(--text-muted)">(${mxYr})</small></td>
        </tr>
      `;
    };

    const equitySubRows = activePlugin.equityMarkets.map(mkt => {
      const w = p.equityWeights[mkt.key] ?? mkt.defaultWeight;
      const eff = (w * eqShare).toFixed(1) + '%';
      return fmtRow(mkt.dotClass || mkt.color || 'dot-cyan', mkt.tableLabel || `↳ ${mkt.label}`, eff, mkt.key, true);
    }).join('');

    $('macro-stats-tbody').innerHTML = `
      <tr style="background:rgba(56,189,248,0.05);">
        <td><span class="dot dot-cyan"></span><strong>Stocks / Equities (Blended)</strong></td>
        <td><strong>${p.equityAllocationPct}%</strong></td>
        <td><strong>${bs.blendedEquity.mean.toFixed(1)}% <small style="color:var(--text-muted)">/ ${bs.blendedEquity.geoMean.toFixed(1)}%</small></strong></td>
        <td><strong>${bs.blendedEquity.std.toFixed(2)}%</strong></td>
        <td style="color:var(--accent-rose)">${bs.blendedEquity.min.toFixed(1)}%</td>
        <td style="color:var(--accent-emerald)">+${bs.blendedEquity.max.toFixed(1)}%</td>
      </tr>
      ${equitySubRows}
      ${fmtRow('dot-indigo', ma.govBonds.tableLabel, `${p.giltsAllocationPct}%`, 'govBonds')}
      ${fmtRow('dot-amber', ma.cashInterest.tableLabel, `${p.cashAllocationPct}%`, 'cashInterest')}
      ${fmtRow('dot-emerald', `${ma.housing.tableLabelPrefix} (+${p.propertyYieldPct}% yield • ${ma.housing.currencyTag})`, `${p.propertyAllocationPct}%`, 'housing')}
      <tr style="background:rgba(245,158,11,0.05);">
        <td><span class="dot dot-gold"></span><strong>Commodities (Blended Metals)</strong></td>
        <td><strong>${p.commoditiesAllocationPct}%</strong></td>
        <td><strong>${bs.blendedCommodities.mean.toFixed(1)}% <small style="color:var(--text-muted)">/ ${bs.blendedCommodities.geoMean.toFixed(1)}%</small></strong></td>
        <td><strong>${bs.blendedCommodities.std.toFixed(2)}%</strong></td>
        <td style="color:var(--accent-rose)">${bs.blendedCommodities.min.toFixed(1)}%</td>
        <td style="color:var(--accent-emerald)">+${bs.blendedCommodities.max.toFixed(1)}%</td>
      </tr>
      ${fmtRow('dot-gold', '↳ Gold Bullion (USD)', effGold, 'gold', true)}
      ${fmtRow('dot-silver', '↳ Silver Bullion (USD)', effSilver, 'silver', true)}
      ${fmtRow('dot-sky', '↳ Platinum (USD)', effPlat, 'platinum', true)}
      ${fmtRow('dot-pink', 'Crypto (Bitcoin • USD)', `${p.cryptoAllocationPct}%`, 'crypto')}
      ${fmtRow('dot-red', ma.inflation.label, 'Macro', 'inflation')}
      <tr style="background:rgba(56,189,248,0.11);font-weight:700;">
        <td>Total Blended Portfolio (Gross)</td>
        <td>100%</td>
        <td>${bs.blendedPortfolio.mean.toFixed(1)}% / ${bs.blendedPortfolio.geoMean.toFixed(1)}%</td>
        <td>${(bs.blendedPortfolio.geoMean - st.geoMeans.inflation).toFixed(2)}% real CAGR</td>
        <td colspan="2" style="text-align:right;color:var(--accent-sky);">${st.n} Yrs (${simulator.data[0].year}–${simulator.data[st.n - 1].year})</td>
      </tr>
    `;

    // 2. Stress & Milestone Longevity Table
    const agesToReport = [65, 70, 75, 80, 85, 90, state.params.horizonAge]
      .filter((v, i, a) => v > state.params.currentAge && v <= state.params.horizonAge && a.indexOf(v) === i)
      .slice(0, 7);

    $('milestone-tbody').innerHTML = agesToReport.map(age => {
      const idx = res.ages.indexOf(age);
      if (idx < 0) return '';
      const surv = res.survivalByAge[idx];
      const survColor = surv >= 85 ? 'var(--accent-emerald)' : (surv >= 65 ? 'var(--accent-amber)' : 'var(--accent-rose)');
      return `
        <tr>
          <td>Age ${age}</td>
          <td style="color:${survColor};font-weight:700;">${surv.toFixed(1)}%</td>
          <td style="color:var(--accent-rose)">${charts.formatCurrency(res.percentiles.p10[idx], false)}</td>
          <td style="color:var(--accent-sky);font-weight:700;">${charts.formatCurrency(res.percentiles.p50[idx], false)}</td>
          <td style="color:var(--accent-emerald)">${charts.formatCurrency(res.percentiles.p90[idx], false)}</td>
        </tr>
      `;
    }).join('');
  }

  const STORAGE_KEY = 'can-i-retire:prefs:v1';
  const PERSISTED_INPUT_IDS = [
    'input-current-age', 'input-retirement-age', 'input-horizon-age',
    'input-initial-pot', 'input-annual-contrib', 'input-desired-spend',
    'input-stepdown-age', 'input-stepdown-pct',
    'input-eq-pct', 'input-gilts-pct', 'input-cash-pct', 'input-prop-pct', 'input-comm-pct', 'input-crypto-pct',
    'input-gold-weight', 'input-silver-weight', 'input-platinum-weight',
    'input-prop-yield', 'input-fee-pct',
    'input-sp-age', 'input-sp-amount', 'input-triple-lock',
    'input-downsize-age', 'input-downsize-amount',
    'select-sim-method', 'select-sim-count',
    'input-drift-inflation', 'input-drift-equity', 'input-real-terms'
  ];

  function savePreferences() {
    try {
      const inputs = {};
      PERSISTED_INPUT_IDS.forEach(id => {
        const el = $(id);
        if (!el) return;
        inputs[id] = el.type === 'checkbox' ? el.checked : el.value;
      });
      const payload = {
        datasetId: state.datasetId,
        stressScenario: state.params.stressScenario,
        equityWeightsByDataset: state.equityWeightsByDataset,
        inputs
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_err) {
      // Ignore storage quota or private browsing errors
    }
  }

  function loadPreferences() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return false;

      if (saved.equityWeightsByDataset && typeof saved.equityWeightsByDataset === 'object') {
        Object.assign(state.equityWeightsByDataset, saved.equityWeightsByDataset);
      }
      if (saved.inputs && typeof saved.inputs === 'object') {
        PERSISTED_INPUT_IDS.forEach(id => {
          const el = $(id);
          if (!el || saved.inputs[id] === undefined) return;
          if (el.type === 'checkbox') el.checked = Boolean(saved.inputs[id]);
          else el.value = String(saved.inputs[id]);
        });
      }
      if (saved.stressScenario) {
        state.params.stressScenario = saved.stressScenario;
      }
      if (saved.datasetId && registry.get(saved.datasetId)) {
        state.datasetId = saved.datasetId;
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  function initPwaSupport() {
    // Register offline Service Worker on http/https origins
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    // Wire native PWA Install App button when supported (Chrome, Edge, Android)
    let deferredPrompt = null;
    const installBtn = $('btn-install-pwa');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.style.display = 'inline-flex';
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        try {
          await deferredPrompt.userChoice;
        } finally {
          deferredPrompt = null;
          installBtn.style.display = 'none';
        }
      });
    }

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      if (installBtn) installBtn.style.display = 'none';
    });
  }

  function bindMobileViewSwitcher() {
    const nav = $('mobile-view-nav');
    const container = $('dashboard-container');
    if (!nav || !container) return;

    nav.querySelectorAll('[data-mobile-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.getAttribute('data-mobile-view');
        nav.querySelectorAll('[data-mobile-view]').forEach(b => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        container.classList.toggle('mobile-show-charts', view === 'charts');
        container.classList.toggle('mobile-show-controls', view === 'controls');
        if (view === 'charts') {
          window.requestAnimationFrame(() => renderActiveChart());
        }
      });
    });
  }

  function runAndRefresh() {
    readParamsFromInputs();
    const res = simulator.runSimulation({
      ...state.params,
      seed: state.seed
    });
    state.lastResult = res;
    updateKpiCards(res);
    updateLegendAndControls();
    renderActiveChart();
    updateSecondaryTables(res);
    savePreferences();
  }

  function populateHistoricalEditorTable() {
    const cols = registry.getColumns(activePlugin.id);
    const theadRow = $('modal-data-thead-row');
    if (theadRow) {
      theadRow.innerHTML = cols.map(c => `<th>${c.header}</th>`).join('');
    }

    const tbody = $('modal-data-tbody');
    const valOrEmpty = (v) => (v === null || v === undefined ? '' : v);
    tbody.innerHTML = simulator.data.slice().reverse().map((row, revIdx) => {
      const idx = simulator.data.length - 1 - revIdx;
      const cells = cols.map(c => {
        const stepAttr = c.isYear ? '' : 'step="0.1"';
        const phAttr = c.nullable ? 'placeholder="N/A"' : '';
        return `<td><input type="number" ${stepAttr} class="tbl-input" data-field="${c.key}" value="${valOrEmpty(row[c.key])}" ${phAttr} /></td>`;
      }).join('');
      return `<tr data-idx="${idx}">${cells}</tr>`;
    }).join('');
  }

  function exportHistoricalCsv() {
    const cols = registry.getColumns(activePlugin.id);
    const lines = [cols.map(c => c.csvHeader).join(',')];
    simulator.data.forEach(row => {
      lines.push(cols.map(c => (row[c.key] === null || row[c.key] === undefined ? '' : row[c.key])).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historical-${activePlugin.id}-data-${simulator.data[0].year}-${simulator.data[simulator.data.length - 1].year}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    // Top-level Asset Class Sliders
    $('input-eq-pct').addEventListener('input', () => { syncAllocationSliders('eq'); runAndRefresh(); });
    $('input-gilts-pct').addEventListener('input', () => { syncAllocationSliders('gilts'); runAndRefresh(); });
    $('input-cash-pct').addEventListener('input', () => { syncAllocationSliders('cash'); runAndRefresh(); });
    $('input-prop-pct').addEventListener('input', () => { syncAllocationSliders('prop'); runAndRefresh(); });
    $('input-comm-pct').addEventListener('input', () => { syncAllocationSliders('comm'); runAndRefresh(); });
    $('input-crypto-pct').addEventListener('input', () => { syncAllocationSliders('crypto'); runAndRefresh(); });

    // Precious Metal Commodity Breakdown Sliders
    $('input-gold-weight').addEventListener('input', () => { syncCommoditySliders('gold'); runAndRefresh(); });
    $('input-silver-weight').addEventListener('input', () => { syncCommoditySliders('silver'); runAndRefresh(); });
    $('input-platinum-weight').addEventListener('input', () => { syncCommoditySliders('platinum'); runAndRefresh(); });

    // All numeric / range / checkbox / select controls
    const controlIds = [
      'input-current-age', 'input-retirement-age', 'input-horizon-age',
      'input-initial-pot', 'input-annual-contrib', 'input-desired-spend',
      'input-withdrawal-tax-pct',
      'input-stepdown-age', 'input-stepdown-pct',
      'input-sp-age', 'input-sp-amount', 'input-triple-lock',
      'input-prop-yield', 'input-downsize-age', 'input-downsize-amount',
      'input-fee-pct', 'select-sim-count', 'select-sim-method',
      'input-real-terms', 'input-drift-inflation', 'input-drift-equity'
    ];
    controlIds.forEach(id => {
      const el = $(id);
      if (el) {
        el.addEventListener('input', runAndRefresh);
        el.addEventListener('change', runAndRefresh);
      }
    });

    // Chart tabs
    document.querySelectorAll('[data-tab]').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        document.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
        tabBtn.classList.add('active');
        state.activeTab = tabBtn.getAttribute('data-tab');
        updateLegendAndControls();
        renderActiveChart();
      });
    });

    // Reseed Monte Carlo button
    $('btn-reseed').addEventListener('click', () => {
      state.seed = Math.floor(Math.random() * 9000000) + 100000;
      runAndRefresh();
    });

    // Startup Financial Disclaimer Modal open/accept with required user acknowledgment
    const ackCheckbox = $('chk-ack-disclaimer');
    const acceptBtn = $('btn-accept-disclaimer');
    if (ackCheckbox && acceptBtn) {
      ackCheckbox.addEventListener('change', () => {
        acceptBtn.disabled = !ackCheckbox.checked;
      });
      acceptBtn.addEventListener('click', () => {
        if (!ackCheckbox.checked) return;
        $('disclaimer-modal').classList.remove('open');
      });
    }
    if ($('btn-open-disclaimer')) {
      $('btn-open-disclaimer').addEventListener('click', () => {
        if (ackCheckbox && acceptBtn) {
          ackCheckbox.checked = false;
          acceptBtn.disabled = true;
        }
        $('disclaimer-modal').classList.add('open');
      });
    }

    // Historical Data Modal open/close
    $('btn-open-data').addEventListener('click', () => {
      populateHistoricalEditorTable();
      $('data-modal').classList.add('open');
    });
    $('btn-close-modal').addEventListener('click', () => {
      $('data-modal').classList.remove('open');
    });

    // Add Row in Historical Modal
    $('btn-add-hist-row').addEventListener('click', () => {
      const lastYear = simulator.data.length > 0 ? simulator.data[simulator.data.length - 1].year : 2025;
      const cols = registry.getColumns(activePlugin.id);
      const newRow = { year: lastYear + 1 };
      cols.forEach(c => {
        if (!c.isYear) newRow[c.key] = c.defaultNewVal ?? 0;
      });
      simulator.data.push(simulator.normalizeRow(newRow));
      populateHistoricalEditorTable();
    });

    // Save Historical Table edits
    $('btn-save-hist-data').addEventListener('click', () => {
      const cols = registry.getColumns(activePlugin.id);
      const rows = Array.from($('modal-data-tbody').querySelectorAll('tr'));
      const updated = rows.map(tr => {
        const rec = {};
        cols.forEach(c => {
          const input = tr.querySelector(`[data-field="${c.key}"]`);
          const raw = input ? input.value.trim() : '';
          if (c.nullable) {
            if (raw === '' || raw.toLowerCase() === 'null' || raw.toLowerCase() === 'n/a') {
              rec[c.key] = null;
            } else {
              const n = Number(raw);
              rec[c.key] = Number.isFinite(n) ? n : null;
            }
          } else {
            rec[c.key] = Number(raw) || 0;
          }
        });
        return rec;
      });
      state.customDataByDataset[activePlugin.id] = updated;
      simulator.setHistoricalData(updated);
      $('data-modal').classList.remove('open');
      runAndRefresh();
    });

    // Reset Historical Data to active plugin's default
    $('btn-reset-hist-data').addEventListener('click', () => {
      delete state.customDataByDataset[activePlugin.id];
      simulator.setHistoricalData(registry.getData(activePlugin.id));
      populateHistoricalEditorTable();
      runAndRefresh();
    });

    // Export CSV
    if ($('btn-export-csv')) {
      $('btn-export-csv').addEventListener('click', exportHistoricalCsv);
    }

    // CSV File Upload for custom historical dataset (supports header-mapped plugin CSVs & legacy 5-column CSVs)
    $('csv-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = String(evt.target.result || '');
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length < 2) return;

        const cols = registry.getColumns(activePlugin.id);
        const aliases = activePlugin.csvAliases || {};
        const parseNullable = (s) => {
          const t = String(s ?? '').trim();
          if (t === '' || t.toLowerCase() === 'null' || t.toLowerCase() === 'n/a') return null;
          const n = Number(t);
          return Number.isFinite(n) ? n : null;
        };

        const hasHeader = /[a-zA-Z]/.test(lines[0]);
        const headerKeys = hasHeader
          ? lines[0].split(',').map(h => {
              const clean = h.trim();
              if (aliases[clean]) return aliases[clean];
              const matchCol = cols.find(c => c.csvHeader === clean || c.key === clean);
              return matchCol ? matchCol.key : clean;
            })
          : null;

        const parsed = [];
        lines.forEach((line, idx) => {
          if (idx === 0 && hasHeader) return;
          const rawParts = line.split(',');
          const yearNum = Number(rawParts[0]?.trim());
          if (Number.isNaN(yearNum)) return;

          if (headerKeys && rawParts.length >= cols.length) {
            const rec = { year: yearNum };
            headerKeys.forEach((key, ci) => {
              if (ci === 0 || ci >= rawParts.length) return;
              rec[key] = parseNullable(rawParts[ci]);
            });
            if (rec.inflation === null || rec.inflation === undefined) rec.inflation = 2.5;
            parsed.push(rec);
          } else if (rawParts.length >= cols.length) {
            const rec = { year: yearNum };
            cols.forEach((c, ci) => {
              if (ci === 0) return;
              rec[c.key] = parseNullable(rawParts[ci]);
            });
            if (rec.inflation === null || rec.inflation === undefined) rec.inflation = 2.5;
            parsed.push(rec);
          } else if (rawParts.length >= 5) {
            parsed.push({
              year: yearNum,
              equity: parseNullable(rawParts[1]),
              interest: parseNullable(rawParts[2]),
              property: parseNullable(rawParts[3]),
              inflation: parseNullable(rawParts[4]) ?? 2.5
            });
          }
        });

        if (parsed.length >= 5) {
          state.customDataByDataset[activePlugin.id] = parsed;
          simulator.setHistoricalData(parsed);
          populateHistoricalEditorTable();
          runAndRefresh();
        }
      };
      reader.readAsText(file);
    });

    if ($('btn-reset-defaults')) {
      $('btn-reset-defaults').addEventListener('click', () => {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch (_err) {}
        window.location.reload();
      });
    }

    window.addEventListener('resize', () => {
      renderActiveChart();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const hasSaved = loadPreferences();
    bindEvents();
    bindMobileViewSwitcher();
    initPwaSupport();
    applyDatasetPlugin(state.datasetId, { isInitial: true, preserveSavedInputs: hasSaved });
    syncAllocationSliders('eq');
    syncRegionSliders(activePlugin.equityMarkets[0].key);
    syncCommoditySliders('gold');
    runAndRefresh();
  });
})();
