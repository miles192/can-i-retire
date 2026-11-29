// Main Application Controller for Retirement Forecaster

(function () {
  const simulator = new window.RetirementSimulator(window.HISTORICAL_DATA_DEFAULT);
  const charts = new window.ForecasterCharts();

  const state = {
    activeTab: 'fan', // 'fan' | 'survival' | 'cashflow' | 'historical'
    cashflowMode: 'median', // 'median' | 'p10'
    historicalMode: 'cohorts', // 'cohorts' | 'macro'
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
      equityAllocationPct: 60,
      cashBondAllocationPct: 25,
      propertyAllocationPct: 15,
      propertyYieldPct: 2.5,
      downsizeAge: 75,
      downsizeEquityRelease: 0,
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

  function syncAllocationSliders(changedKey) {
    let eq = Number($('input-eq-pct').value);
    let bond = Number($('input-bond-pct').value);
    let prop = Number($('input-prop-pct').value);

    const total = eq + bond + prop;
    if (total !== 100) {
      if (changedKey === 'eq') {
        const rem = Math.max(0, 100 - eq);
        const otherSum = bond + prop;
        if (otherSum === 0) {
          bond = rem;
          prop = 0;
        } else {
          bond = Math.round((bond / otherSum) * rem);
          prop = rem - bond;
        }
      } else if (changedKey === 'bond') {
        const rem = Math.max(0, 100 - bond);
        const otherSum = eq + prop;
        if (otherSum === 0) {
          eq = rem;
          prop = 0;
        } else {
          eq = Math.round((eq / otherSum) * rem);
          prop = rem - eq;
        }
      } else {
        const rem = Math.max(0, 100 - prop);
        const otherSum = eq + bond;
        if (otherSum === 0) {
          eq = rem;
          bond = 0;
        } else {
          eq = Math.round((eq / otherSum) * rem);
          bond = rem - eq;
        }
      }
      $('input-eq-pct').value = eq;
      $('input-bond-pct').value = bond;
      $('input-prop-pct').value = prop;
    }

    $('val-eq-pct').textContent = `${eq}%`;
    $('val-bond-pct').textContent = `${bond}%`;
    $('val-prop-pct').textContent = `${prop}%`;

    $('alloc-seg-eq').style.width = `${eq}%`;
    $('alloc-seg-bond').style.width = `${bond}%`;
    $('alloc-seg-prop').style.width = `${prop}%`;

    state.params.equityAllocationPct = eq;
    state.params.cashBondAllocationPct = bond;
    state.params.propertyAllocationPct = prop;
  }

  function readParamsFromInputs() {
    const p = state.params;
    p.currentAge = Math.min(90, Math.max(20, Number($('input-current-age').value) || 58));
    p.retirementAge = Math.max(p.currentAge, Math.min(92, Number($('input-retirement-age').value) || 62));
    p.horizonAge = Math.max(p.retirementAge + 5, Math.min(110, Number($('input-horizon-age').value) || 95));

    p.initialPot = Math.max(0, Number($('input-initial-pot').value) || 0);
    p.annualContribution = Math.max(0, Number($('input-annual-contrib').value) || 0);
    p.desiredSpend = Math.max(1000, Number($('input-desired-spend').value) || 30000);
    p.spendStepDownAge = Number($('input-stepdown-age').value) || 80;
    p.spendStepDownPct = Number($('input-stepdown-pct').value) || 0;

    p.statePensionAge = Number($('input-sp-age').value) || 67;
    p.statePensionAmount = Math.max(0, Number($('input-sp-amount').value) || 0);
    p.tripleLock = $('input-triple-lock').checked;

    p.propertyYieldPct = Number($('input-prop-yield').value) || 0;
    p.downsizeAge = Number($('input-downsize-age').value) || 75;
    p.downsizeEquityRelease = Number($('input-downsize-amount').value) || 0;
    p.annualFeePct = Number($('input-fee-pct').value) || 0;

    p.numSimulations = Number($('select-sim-count').value) || 1500;
    p.simMethod = $('select-sim-method').value;
    p.adjustForInflation = $('input-real-terms').checked;

    p.customDrift.inflationDelta = Number($('input-drift-inflation').value) || 0;
    p.customDrift.equityDelta = Number($('input-drift-equity').value) || 0;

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
        <div class="legend-item"><span class="dot" style="background:rgba(56,189,248,0.35)"></span>25th–75th & 5th–95th Confidence Bands</div>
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

      legendEl.innerHTML = `
        <div class="legend-item"><span class="dot dot-violet"></span>State Pension Income</div>
        <div class="legend-item"><span class="dot dot-cyan"></span>Pension Pot Drawdown</div>
        <div class="legend-item"><span class="dot dot-red"></span>Unmet Spending Shortfall (Pot Exhausted)</div>
      `;
    } else if (state.activeTab === 'historical') {
      subControlsEl.innerHTML = `
        <div class="stress-pills">
          <button class="stress-pill ${state.historicalMode === 'cohorts' ? 'active' : ''}" id="hist-btn-cohorts">Cohort Trajectories (1928–2025)</button>
          <button class="stress-pill ${state.historicalMode === 'macro' ? 'active' : ''}" id="hist-btn-macro">Historical Rates, Stocks & Property</button>
        </div>
      `;
      $('hist-btn-cohorts').addEventListener('click', () => {
        state.historicalMode = 'cohorts';
        updateLegendAndControls();
        renderActiveChart();
      });
      $('hist-btn-macro').addEventListener('click', () => {
        state.historicalMode = 'macro';
        updateLegendAndControls();
        renderActiveChart();
      });

      if (state.historicalMode === 'cohorts') {
        const c = state.lastResult.historicalCohorts;
        legendEl.innerHTML = `
          <div class="legend-item"><span class="dot dot-cyan"></span>Median Historical Cohort (${c.median.startYear})</div>
          <div class="legend-item"><span class="dot dot-red"></span>Worst Historical Cohort (${c.worst.startYear})</div>
          <div class="legend-item"><span class="dot dot-amber"></span>1973 Stagflation Cohort</div>
          <div class="legend-item"><span class="dot dot-violet"></span>2000 Dot-Com Peak Cohort</div>
        `;
      } else {
        legendEl.innerHTML = `
          <div class="legend-item"><span class="dot dot-cyan"></span>Equity Annual Return (%)</div>
          <div class="legend-item"><span class="dot dot-emerald"></span>Property Price Growth (%)</div>
          <div class="legend-item"><span class="dot dot-amber"></span>Interest Rate / Bond Yield (%)</div>
          <div class="legend-item"><span class="dot dot-red"></span>CPI Inflation (%)</div>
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
    // 1. Empirical Historical Dataset Statistics Table
    const st = simulator.stats;
    const wEq = state.params.equityAllocationPct / 100;
    const wBond = state.params.cashBondAllocationPct / 100;
    const wProp = state.params.propertyAllocationPct / 100;
    const blendedMean =
      wEq * st.means.equity +
      wBond * st.means.interest +
      wProp * (st.means.property + state.params.propertyYieldPct);

    $('macro-stats-tbody').innerHTML = `
      <tr>
        <td><span class="dot dot-cyan"></span>Equities (Stock Market)</td>
        <td>${st.means.equity.toFixed(2)}%</td>
        <td>${st.stds.equity.toFixed(2)}%</td>
        <td style="color:var(--accent-rose)">${st.mins.equity.toFixed(1)}%</td>
        <td style="color:var(--accent-emerald)">+${st.maxs.equity.toFixed(1)}%</td>
      </tr>
      <tr>
        <td><span class="dot dot-amber"></span>Interest Rates / Bonds</td>
        <td>${st.means.interest.toFixed(2)}%</td>
        <td>${st.stds.interest.toFixed(2)}%</td>
        <td>${st.mins.interest.toFixed(1)}%</td>
        <td>+${st.maxs.interest.toFixed(1)}%</td>
      </tr>
      <tr>
        <td><span class="dot dot-emerald"></span>Property Price Growth</td>
        <td>${st.means.property.toFixed(2)}%</td>
        <td>${st.stds.property.toFixed(2)}%</td>
        <td style="color:var(--accent-rose)">${st.mins.property.toFixed(1)}%</td>
        <td style="color:var(--accent-emerald)">+${st.maxs.property.toFixed(1)}%</td>
      </tr>
      <tr>
        <td><span class="dot dot-red"></span>CPI Inflation</td>
        <td>${st.means.inflation.toFixed(2)}%</td>
        <td>${st.stds.inflation.toFixed(2)}%</td>
        <td>${st.mins.inflation.toFixed(1)}%</td>
        <td style="color:var(--accent-rose)">+${st.maxs.inflation.toFixed(1)}%</td>
      </tr>
      <tr style="background:rgba(56,189,248,0.06);font-weight:700;">
        <td>Blended Portfolio (Gross)</td>
        <td>${blendedMean.toFixed(2)}%</td>
        <td>${(blendedMean - st.means.inflation).toFixed(2)}% real</td>
        <td colspan="2" style="text-align:right;color:var(--accent-sky);">${st.n} Historical Years (${simulator.data[0].year}–${simulator.data[st.n - 1].year})</td>
      </tr>
    `;

    // 2. Stress & Milestone Longevity Table
    const agesToReport = [65, 70, 75, 80, 85, 90, state.params.horizonAge]
      .filter((v, i, a) => v > state.params.currentAge && v <= state.params.horizonAge && a.indexOf(v) === i)
      .slice(0, 6);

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
    tbody.innerHTML = simulator.data.slice().reverse().map((row, revIdx) => {
      const idx = simulator.data.length - 1 - revIdx;
      return `
        <tr data-idx="${idx}">
          <td><input type="number" class="tbl-input" data-field="year" value="${row.year}" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="equity" value="${row.equity}" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="interest" value="${row.interest}" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="property" value="${row.property}" /></td>
          <td><input type="number" step="0.1" class="tbl-input" data-field="inflation" value="${row.inflation}" /></td>
        </tr>
      `;
    }).join('');
  }

  function bindEvents() {
    // Allocation sliders
    $('input-eq-pct').addEventListener('input', () => { syncAllocationSliders('eq'); runAndRefresh(); });
    $('input-bond-pct').addEventListener('input', () => { syncAllocationSliders('bond'); runAndRefresh(); });
    $('input-prop-pct').addEventListener('input', () => { syncAllocationSliders('prop'); runAndRefresh(); });

    // All numeric / range / checkbox / select controls
    const controlIds = [
      'input-current-age', 'input-retirement-age', 'input-horizon-age',
      'input-initial-pot', 'input-annual-contrib', 'input-desired-spend',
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
      simulator.data.push({
        year: lastYear + 1,
        equity: 8.5,
        interest: 4.0,
        property: 3.5,
        inflation: 2.5
      });
      populateHistoricalEditorTable();
    });

    // Save Historical Table edits
    $('btn-save-hist-data').addEventListener('click', () => {
      const rows = Array.from($('modal-data-tbody').querySelectorAll('tr'));
      const updated = rows.map(tr => {
        const getVal = (f) => Number(tr.querySelector(`[data-field="${f}"]`).value) || 0;
        return {
          year: getVal('year'),
          equity: getVal('equity'),
          interest: getVal('interest'),
          property: getVal('property'),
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

    // CSV File Upload for custom historical dataset
    $('csv-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = String(evt.target.result || '');
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const parsed = [];
        lines.forEach((line, idx) => {
          if (idx === 0 && /[a-zA-Z]/.test(line)) return; // skip header
          const parts = line.split(',').map(s => Number(s.trim()));
          if (parts.length >= 5 && !Number.isNaN(parts[0])) {
            parsed.push({
              year: parts[0],
              equity: parts[1],
              interest: parts[2],
              property: parts[3],
              inflation: parts[4]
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
    runAndRefresh();
  });
})();
