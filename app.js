// Main Application Controller for Retirement Forecaster

(function () {
  const simulator = new window.RetirementSimulator(window.HISTORICAL_DATA_DEFAULT);
  const charts = new window.ForecasterCharts();

  const state = {
    activeTab: 'fan', // 'fan' | 'survival' | 'cashflow' | 'historical'
    cashflowMode: 'median', // 'median' | 'p10'
    historicalMode: 'cohorts', // 'cohorts' | 'equities' | 'uk_macro' | 'commodities_crypto'
    showSpaghetti: true,
    seed: 20261116,
    params: {
      currentAge: 58,
      retirementAge: 62,
      horizonAge: 95,
      initialPot: 550000,
      annualContribution: 18000,
      desiredSpend: 38000,
      spendStepDownAge: 80,
      spendStepDownPct: 15,
      statePensionAge: 67,
      statePensionAmount: 11500,
      tripleLock: true,
      // Top-level Asset Class Weights (sum = 100%)
      equityAllocationPct: 55,
      giltsAllocationPct: 15,
      cashAllocationPct: 5,
      propertyAllocationPct: 15,
      commoditiesAllocationPct: 8,
      cryptoAllocationPct: 2,
      // Regional Share Weights (% of Stocks, sum = 100%)
      usEquityWeightPct: 50,
      ukEquityWeightPct: 25,
      globalEquityWeightPct: 25,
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

  function updateSubBreakdownLabels() {
    const p = state.params;
    const eqShare = p.equityAllocationPct / 100;
    const commShare = p.commoditiesAllocationPct / 100;

    // Regional Share labels
    const effUs = (p.usEquityWeightPct * eqShare).toFixed(1);
    const effUk = (p.ukEquityWeightPct * eqShare).toFixed(1);
    const effGl = (p.globalEquityWeightPct * eqShare).toFixed(1);

    $('val-us-eq-weight').innerHTML = `${p.usEquityWeightPct}% <small class="eff-pct">(${effUs}% pot)</small>`;
    $('val-uk-eq-weight').innerHTML = `${p.ukEquityWeightPct}% <small class="eff-pct">(${effUk}% pot)</small>`;
    $('val-global-eq-weight').innerHTML = `${p.globalEquityWeightPct}% <small class="eff-pct">(${effGl}% pot)</small>`;
    $('val-eq-region-summary').textContent = `US ${p.usEquityWeightPct} / UK ${p.ukEquityWeightPct} / GL ${p.globalEquityWeightPct}`;

    $('alloc-seg-us').style.width = `${p.usEquityWeightPct}%`;
    $('alloc-seg-uk').style.width = `${p.ukEquityWeightPct}%`;
    $('alloc-seg-global').style.width = `${p.globalEquityWeightPct}%`;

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
    const items = [
      { key: 'us', inputId: 'input-us-eq-weight', paramKey: 'usEquityWeightPct', val: Number($('input-us-eq-weight').value) },
      { key: 'uk', inputId: 'input-uk-eq-weight', paramKey: 'ukEquityWeightPct', val: Number($('input-uk-eq-weight').value) },
      { key: 'global', inputId: 'input-global-eq-weight', paramKey: 'globalEquityWeightPct', val: Number($('input-global-eq-weight').value) }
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

    p.statePensionAge = Math.min(85, Math.max(55, readNum('input-sp-age', 67)));
    p.statePensionAmount = Math.max(0, readNum('input-sp-amount', 11500));
    p.tripleLock = $('input-triple-lock').checked;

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
      legendEl.innerHTML = `
        <div class="legend-item"><span class="dot dot-violet"></span>State Pension Income</div>
        <div class="legend-item"><span class="dot dot-cyan"></span>Net Pension Pot Drawdown</div>
        ${taxLegend}
        <div class="legend-item"><span class="dot dot-red"></span>Unmet Spending Shortfall (Pot Exhausted)</div>
      `;
    } else if (state.activeTab === 'historical') {
      subControlsEl.innerHTML = `
        <div class="stress-pills">
          <button class="stress-pill ${state.historicalMode === 'cohorts' ? 'active' : ''}" data-hmode="cohorts">Cohort Backtest</button>
          <button class="stress-pill ${state.historicalMode === 'equities' ? 'active' : ''}" data-hmode="equities">Shares (US / UK / Global)</button>
          <button class="stress-pill ${state.historicalMode === 'uk_macro' ? 'active' : ''}" data-hmode="uk_macro">UK Interest, Gilts &amp; Housing</button>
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
        legendEl.innerHTML = `
          <div class="legend-item"><span class="dot dot-cyan"></span>US Shares (S&amp;P 500 Total Return • 1928–2025)</div>
          <div class="legend-item"><span class="dot dot-emerald"></span>UK Shares (FT 30 / FTSE All-Share • 1970–2025)</div>
          <div class="legend-item"><span class="dot dot-violet"></span>Global Shares (MSCI World Total Return • 1970–2025)</div>
        `;
      } else if (state.historicalMode === 'uk_macro') {
        legendEl.innerHTML = `
          <div class="legend-item"><span class="dot dot-emerald"></span>UK Housing (Nationwide HPI • 1953–2025)</div>
          <div class="legend-item"><span class="dot dot-cyan"></span>UK Gilts Total Return (FTSE Actuaries • 2007–2025)</div>
          <div class="legend-item"><span class="dot dot-amber"></span>UK BoE Official Bank Rate (1928–2025)</div>
          <div class="legend-item"><span class="dot dot-red"></span>UK ONS Inflation (1928–2025)</div>
        `;
      } else if (state.historicalMode === 'commodities_crypto') {
        legendEl.innerHTML = `
          <div class="legend-item"><span class="dot dot-amber"></span>Gold Bullion (1928–2025)</div>
          <div class="legend-item"><span class="dot dot-silver"></span>Silver Bullion (1969–2025)</div>
          <div class="legend-item"><span class="dot dot-cyan"></span>Platinum (1972–2025)</div>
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

    const eqShare = p.equityAllocationPct / 100;
    const commShare = p.commoditiesAllocationPct / 100;

    const effUs = (p.usEquityWeightPct * eqShare).toFixed(1) + '%';
    const effUk = (p.ukEquityWeightPct * eqShare).toFixed(1) + '%';
    const effGl = (p.globalEquityWeightPct * eqShare).toFixed(1) + '%';

    const effGold = (p.goldWeightPct * commShare).toFixed(1) + '%';
    const effSilver = (p.silverWeightPct * commShare).toFixed(1) + '%';
    const effPlat = (p.platinumWeightPct * commShare).toFixed(1) + '%';

    const baseFirstYr = simulator.data[0]?.year || 1928;
    const fmtRow = (dotClass, label, wtStr, key, isSub = false) => {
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
      return `
        <tr style="${rowStyle}">
          <td style="${indent}"><span class="dot ${dotClass}"></span>${label}${rangeBadge}</td>
          <td>${wtStr}</td>
          <td title="Arithmetic: ${m.toFixed(2)}% | Geometric CAGR: ${gm.toFixed(2)}%">${m.toFixed(1)}% <small style="color:var(--text-muted)">/ ${gm.toFixed(1)}%</small></td>
          <td>${sd.toFixed(2)}%</td>
          <td style="color:var(--accent-rose)" title="Year ${mnYr}">${mn.toFixed(1)}% <small style="color:var(--text-muted)">(${mnYr})</small></td>
          <td style="color:var(--accent-emerald)" title="Year ${mxYr}">+${mx.toFixed(1)}% <small style="color:var(--text-muted)">(${mxYr})</small></td>
        </tr>
      `;
    };

    $('macro-stats-tbody').innerHTML = `
      <tr style="background:rgba(56,189,248,0.05);">
        <td><span class="dot dot-cyan"></span><strong>Stocks / Equities (Blended)</strong></td>
        <td><strong>${p.equityAllocationPct}%</strong></td>
        <td><strong>${bs.blendedEquity.mean.toFixed(1)}% <small style="color:var(--text-muted)">/ ${bs.blendedEquity.geoMean.toFixed(1)}%</small></strong></td>
        <td><strong>${bs.blendedEquity.std.toFixed(2)}%</strong></td>
        <td style="color:var(--accent-rose)">${bs.blendedEquity.min.toFixed(1)}%</td>
        <td style="color:var(--accent-emerald)">+${bs.blendedEquity.max.toFixed(1)}%</td>
      </tr>
      ${fmtRow('dot-cyan', '↳ US Shares (S&P 500 • USD)', effUs, 'usEquity', true)}
      ${fmtRow('dot-emerald', '↳ UK Shares (FTSE • GBP)', effUk, 'ukEquity', true)}
      ${fmtRow('dot-violet', '↳ Global Shares (MSCI World • USD)', effGl, 'globalEquity', true)}
      ${fmtRow('dot-indigo', 'UK Gilts (Gov Bonds • GBP)', `${p.giltsAllocationPct}%`, 'gilts')}
      ${fmtRow('dot-amber', 'UK Base Interest Rate (GBP)', `${p.cashAllocationPct}%`, 'ukInterest')}
      ${fmtRow('dot-emerald', `UK Housing (+${p.propertyYieldPct}% yield • GBP)`, `${p.propertyAllocationPct}%`, 'ukHousing')}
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
      ${fmtRow('dot-red', 'UK CPI Inflation (ONS)', 'Macro', 'inflation')}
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
  }

  function populateHistoricalEditorTable() {
    const tbody = $('modal-data-tbody');
    const valOrEmpty = (v) => (v === null || v === undefined ? '' : v);
    tbody.innerHTML = simulator.data.slice().reverse().map((row, revIdx) => {
      const idx = simulator.data.length - 1 - revIdx;
      return `
        <tr data-idx="${idx}">
          <td><input type="number" class="tbl-input" data-field="year" value="${row.year}" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="usEquity" value="${valOrEmpty(row.usEquity)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="ukEquity" value="${valOrEmpty(row.ukEquity)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="globalEquity" value="${valOrEmpty(row.globalEquity)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="gilts" value="${valOrEmpty(row.gilts)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="ukInterest" value="${valOrEmpty(row.ukInterest)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="ukHousing" value="${valOrEmpty(row.ukHousing)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="gold" value="${valOrEmpty(row.gold)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="silver" value="${valOrEmpty(row.silver)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="platinum" value="${valOrEmpty(row.platinum)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="crypto" value="${valOrEmpty(row.crypto)}" placeholder="N/A" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="inflation" value="${valOrEmpty(row.inflation)}" /></td>
        </tr>
      `;
    }).join('');
  }

  function exportHistoricalCsv() {
    const headers = [
      'year',
      'usEquity',
      'ukEquity',
      'globalEquity',
      'gilts',
      'ukInterest',
      'ukHousing',
      'gold',
      'silver',
      'platinum',
      'crypto',
      'inflation'
    ];
    const lines = [headers.join(',')];
    simulator.data.forEach(row => {
      lines.push(headers.map(h => (row[h] === null || row[h] === undefined ? '' : row[h])).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historical-market-data-${simulator.data[0].year}-${simulator.data[simulator.data.length - 1].year}.csv`;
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

    // Regional Share Breakdown Sliders
    $('input-us-eq-weight').addEventListener('input', () => { syncRegionSliders('us'); runAndRefresh(); });
    $('input-uk-eq-weight').addEventListener('input', () => { syncRegionSliders('uk'); runAndRefresh(); });
    $('input-global-eq-weight').addEventListener('input', () => { syncRegionSliders('global'); runAndRefresh(); });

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

    // Stress scenario pills
    document.querySelectorAll('[data-stress]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-stress]').forEach(b => {
          b.classList.remove('active', 'active-danger');
        });
        const sId = btn.getAttribute('data-stress');
        state.params.stressScenario = sId;
        btn.classList.add(sId === 'baseline' ? 'active' : 'active-danger');
        $('stress-desc').textContent = window.STRESS_SCENARIOS[sId].description;
        runAndRefresh();
      });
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
      simulator.data.push(simulator.normalizeRow({
        year: lastYear + 1,
        usEquity: 9.5,
        ukEquity: 7.5,
        globalEquity: 8.8,
        gilts: 4.2,
        ukInterest: 4.0,
        ukHousing: 3.5,
        gold: 6.0,
        silver: 6.5,
        platinum: 5.0,
        crypto: 20.0,
        inflation: 2.5
      }));
      populateHistoricalEditorTable();
    });

    // Save Historical Table edits
    $('btn-save-hist-data').addEventListener('click', () => {
      const rows = Array.from($('modal-data-tbody').querySelectorAll('tr'));
      const updated = rows.map(tr => {
        const getVal = (f) => Number(tr.querySelector(`[data-field="${f}"]`).value) || 0;
        const getNullableVal = (f) => {
          const raw = tr.querySelector(`[data-field="${f}"]`).value.trim();
          if (raw === '' || raw.toLowerCase() === 'null' || raw.toLowerCase() === 'n/a') return null;
          const n = Number(raw);
          return Number.isFinite(n) ? n : null;
        };
        return {
          year: getVal('year'),
          usEquity: getNullableVal('usEquity'),
          ukEquity: getNullableVal('ukEquity'),
          globalEquity: getNullableVal('globalEquity'),
          gilts: getNullableVal('gilts'),
          ukInterest: getNullableVal('ukInterest'),
          ukHousing: getNullableVal('ukHousing'),
          gold: getNullableVal('gold'),
          silver: getNullableVal('silver'),
          platinum: getNullableVal('platinum'),
          crypto: getNullableVal('crypto'),
          inflation: getVal('inflation')
        };
      });
      simulator.setHistoricalData(updated);
      $('data-modal').classList.remove('open');
      runAndRefresh();
    });

    // Reset Historical Data
    $('btn-reset-hist-data').addEventListener('click', () => {
      simulator.setHistoricalData(window.HISTORICAL_DATA_DEFAULT);
      populateHistoricalEditorTable();
      runAndRefresh();
    });

    // Export CSV
    if ($('btn-export-csv')) {
      $('btn-export-csv').addEventListener('click', exportHistoricalCsv);
    }

    // CSV File Upload for custom historical dataset (supports both 12-column and legacy 5-column CSVs)
    $('csv-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = String(evt.target.result || '');
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const parsed = [];
        const parseNullable = (s) => {
          const t = String(s ?? '').trim();
          if (t === '' || t.toLowerCase() === 'null' || t.toLowerCase() === 'n/a') return null;
          const n = Number(t);
          return Number.isFinite(n) ? n : null;
        };
        lines.forEach((line, idx) => {
          if (idx === 0 && /[a-zA-Z]/.test(line)) return; // skip header
          const rawParts = line.split(',');
          const yearNum = Number(rawParts[0]?.trim());
          if (rawParts.length >= 12 && !Number.isNaN(yearNum)) {
            parsed.push({
              year: yearNum,
              usEquity: parseNullable(rawParts[1]),
              ukEquity: parseNullable(rawParts[2]),
              globalEquity: parseNullable(rawParts[3]),
              gilts: parseNullable(rawParts[4]),
              ukInterest: parseNullable(rawParts[5]),
              ukHousing: parseNullable(rawParts[6]),
              gold: parseNullable(rawParts[7]),
              silver: parseNullable(rawParts[8]),
              platinum: parseNullable(rawParts[9]),
              crypto: parseNullable(rawParts[10]),
              inflation: parseNullable(rawParts[11]) ?? 2.5
            });
          } else if (rawParts.length >= 5 && !Number.isNaN(yearNum)) {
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
          simulator.setHistoricalData(parsed);
          populateHistoricalEditorTable();
          runAndRefresh();
        }
      };
      reader.readAsText(file);
    });

    window.addEventListener('resize', () => {
      renderActiveChart();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    syncAllocationSliders('eq');
    syncRegionSliders('us');
    syncCommoditySliders('gold');
    runAndRefresh();
  });
})();
