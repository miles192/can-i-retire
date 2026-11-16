// Interactive High-DPI Canvas Charting Suite for Retirement Forecaster

class ForecasterCharts {
  constructor() {
    this.currencySymbol = '£';
    this.hoverState = {};
  }

  formatCurrency(val, compact = true) {
    if (val === undefined || val === null || Number.isNaN(val)) return `${this.currencySymbol}0`;
    const sign = val < 0 ? '-' : '';
    const abs = Math.abs(val);
    if (compact) {
      if (abs >= 1e6) return `${sign}${this.currencySymbol}${(abs / 1e6).toFixed(2)}m`;
      if (abs >= 1e3) return `${sign}${this.currencySymbol}${Math.round(abs / 1e3)}k`;
    }
    return `${sign}${this.currencySymbol}${Math.round(abs).toLocaleString()}`;
  }

  setupCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, rect.width || canvas.parentElement.clientWidth || 720);
    const height = Math.max(260, rect.height || 380);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  // 1. Monte Carlo Percentile Fan & Spaghetti Trajectory Chart
  renderFanChart(canvas, tooltipEl, simResult, params, options = {}) {
    if (!canvas || !simResult) return;
    const { ctx, width, height } = this.setupCanvas(canvas);
    const pad = { top: 28, right: 28, bottom: 44, left: 72 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    ctx.clearRect(0, 0, width, height);

    const ages = simResult.ages;
    const { p5, p10, p25, p50, p75, p90, p95 } = simResult.percentiles;
    const n = ages.length;

    // Cap Y max at p95 peak (or p90 * 1.15) so extreme outliers don't flatten median
    const maxP90 = Math.max(...p90, params.initialPot * 1.2, 10000);
    const maxP95 = Math.max(...p95);
    const yMax = Math.min(maxP95, maxP90 * 1.35) * 1.06;

    const xForIdx = (i) => pad.left + (i / Math.max(1, n - 1)) * plotW;
    const yForVal = (v) => pad.top + plotH - (Math.min(yMax, Math.max(0, v)) / yMax) * plotH;

    // Grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    const yTicks = 5;
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';

    for (let t = 0; t <= yTicks; t++) {
      const val = (yMax / yTicks) * t;
      const y = yForVal(val);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillText(this.formatCurrency(val, true), pad.left - 10, y + 4);
    }

    // X-axis age labels
    ctx.textAlign = 'center';
    const ageStep = n > 35 ? 5 : (n > 18 ? 3 : 2);
    for (let i = 0; i < n; i++) {
      if (ages[i] % ageStep === 0 || i === 0 || i === n - 1) {
        const x = xForIdx(i);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`Age ${ages[i]}`, x, height - 14);
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + plotH);
        ctx.stroke();
      }
    }

    // Helper for filled percentile band
    const drawBand = (upperArr, lowerArr, fillStyle) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = xForIdx(i);
        const y = yForVal(upperArr[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = n - 1; i >= 0; i--) {
        const x = xForIdx(i);
        const y = yForVal(lowerArr[i]);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
    };

    // Draw 5-95, 10-90, 25-75 bands
    drawBand(p95, p5, 'rgba(56, 189, 248, 0.08)');
    drawBand(p90, p10, 'rgba(56, 189, 248, 0.14)');
    drawBand(p75, p25, 'rgba(56, 189, 248, 0.24)');

    // Optional spaghetti sample trajectories
    if (options.showSpaghetti !== false && simResult.sampleTrajectories) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      simResult.sampleTrajectories.forEach(traj => {
        ctx.beginPath();
        for (let i = 0; i < traj.length; i++) {
          const x = xForIdx(i);
          const y = yForVal(traj[i]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    }

    // Draw line helper
    const drawLine = (arr, color, lineWidth = 2, dash = []) => {
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      for (let i = 0; i < n; i++) {
        const x = xForIdx(i);
        const y = yForVal(arr[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    // Draw P90 (Optimistic), P50 (Median), P10 (Stress Tail)
    drawLine(p90, '#34d399', 1.8, [4, 4]);
    drawLine(p50, '#38bdf8', 3.0);
    drawLine(p10, '#f87171', 2.2, [5, 3]);

    // Vertical milestone lines (Retirement Age & State Pension Age)
    const drawMilestone = (targetAge, label, color) => {
      const idx = ages.indexOf(targetAge);
      if (idx <= 0 || idx >= n - 1) return;
      const x = xForIdx(idx);
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 6, pad.top + 14);
      ctx.restore();
    };

    if (params.retirementAge > params.currentAge) {
      drawMilestone(params.retirementAge, `Retire (${params.retirementAge})`, '#fbbf24');
    }
    if (params.statePensionAge > params.currentAge && params.statePensionAge < params.horizonAge) {
      drawMilestone(params.statePensionAge, `State Pension (${params.statePensionAge})`, '#a78bfa');
    }

    // Interactive Hover Crosshair
    const hoverIdx = this.hoverState.fanIdx;
    if (hoverIdx !== undefined && hoverIdx !== null && hoverIdx >= 0 && hoverIdx < n) {
      const hx = xForIdx(hoverIdx);
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1;
      ctx.moveTo(hx, pad.top);
      ctx.lineTo(hx, pad.top + plotH);
      ctx.stroke();

      // Highlight dots
      [
        { val: p90[hoverIdx], color: '#34d399' },
        { val: p50[hoverIdx], color: '#38bdf8' },
        { val: p10[hoverIdx], color: '#f87171' }
      ].forEach(pt => {
        ctx.beginPath();
        ctx.fillStyle = pt.color;
        ctx.arc(hx, yForVal(pt.val), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      ctx.restore();
    }

    // Bind pointer events once
    if (!canvas._boundFan) {
      canvas._boundFan = true;
      canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const latestSim = canvas._latestSim;
        const latestParams = canvas._latestParams;
        const latestOpts = canvas._latestOpts;
        if (!latestSim) return;

        const curPlotW = rect.width - pad.left - pad.right;
        const ratio = (mx - pad.left) / Math.max(1, curPlotW);
        const idx = Math.round(ratio * (latestSim.ages.length - 1));

        if (idx >= 0 && idx < latestSim.ages.length) {
          this.hoverState.fanIdx = idx;
          this.renderFanChart(canvas, tooltipEl, latestSim, latestParams, latestOpts);
          if (tooltipEl) {
            const age = latestSim.ages[idx];
            const surv = latestSim.survivalByAge[idx].toFixed(1);
            tooltipEl.style.display = 'block';
            const leftPos = Math.min(rect.width - 230, Math.max(12, mx + 14));
            tooltipEl.style.left = `${leftPos}px`;
            tooltipEl.style.top = `16px`;
            tooltipEl.innerHTML = `
              <div class="tt-title">Age ${age} <span class="tt-badge">${surv}% Solvent</span></div>
              <div class="tt-row"><span class="dot dot-emerald"></span>90th Pct (Optimistic): <strong>${this.formatCurrency(latestSim.percentiles.p90[idx], false)}</strong></div>
              <div class="tt-row"><span class="dot dot-sky"></span>75th Pct: <strong>${this.formatCurrency(latestSim.percentiles.p75[idx], false)}</strong></div>
              <div class="tt-row"><span class="dot dot-cyan"></span>50th Pct (Median): <strong>${this.formatCurrency(latestSim.percentiles.p50[idx], false)}</strong></div>
              <div class="tt-row"><span class="dot dot-amber"></span>25th Pct: <strong>${this.formatCurrency(latestSim.percentiles.p25[idx], false)}</strong></div>
              <div class="tt-row"><span class="dot dot-red"></span>10th Pct (Stress): <strong>${this.formatCurrency(latestSim.percentiles.p10[idx], false)}</strong></div>
            `;
          }
        }
      });

      canvas.addEventListener('mouseleave', () => {
        this.hoverState.fanIdx = null;
        if (tooltipEl) tooltipEl.style.display = 'none';
        if (canvas._latestSim) {
          this.renderFanChart(canvas, tooltipEl, canvas._latestSim, canvas._latestParams, canvas._latestOpts);
        }
      });
    }

    canvas._latestSim = simResult;
    canvas._latestParams = params;
    canvas._latestOpts = options;
  }

  // 2. Solvency Survival Curve & Depletion Age Histogram
  renderSurvivalChart(canvas, tooltipEl, simResult, params) {
    if (!canvas || !simResult) return;
    const { ctx, width, height } = this.setupCanvas(canvas);
    const pad = { top: 28, right: 54, bottom: 44, left: 64 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    ctx.clearRect(0, 0, width, height);

    const ages = simResult.ages;
    const survival = simResult.survivalByAge;
    const n = ages.length;

    // Count depletion frequency by age
    const depCounts = new Array(n).fill(0);
    simResult.depletionAges.forEach(depAge => {
      const idx = ages.indexOf(depAge);
      if (idx >= 0) depCounts[idx]++;
    });
    const maxDepPct = Math.max(10, ...depCounts.map(c => (c / simResult.numRuns) * 100)) * 1.2;

    const xForIdx = (i) => pad.left + (i / Math.max(1, n - 1)) * plotW;
    const yForSurv = (pct) => pad.top + plotH - (pct / 100) * plotH;
    const yForDep = (pct) => pad.top + plotH - (pct / maxDepPct) * plotH;

    // Horizontal grid lines (0% to 100%)
    ctx.font = '11px Inter, system-ui, sans-serif';
    for (let p = 0; p <= 100; p += 20) {
      const y = yForSurv(p);
      ctx.strokeStyle = p === 90 ? 'rgba(52, 211, 153, 0.3)' : 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.fillText(`${p}%`, pad.left - 10, y + 4);
    }

    // 90% confidence threshold marker
    const y90 = yForSurv(90);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.beginPath();
    ctx.moveTo(pad.left, y90);
    ctx.lineTo(width - pad.right, y90);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.textAlign = 'left';
    ctx.fillText('90% Confidence Target', pad.left + 8, y90 - 6);
    ctx.restore();

    // X-axis age labels
    ctx.textAlign = 'center';
    const ageStep = n > 35 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      if (ages[i] % ageStep === 0 || i === 0 || i === n - 1) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`Age ${ages[i]}`, xForIdx(i), height - 14);
      }
    }

    // Depletion histogram bars
    const barW = Math.max(4, (plotW / n) * 0.68);
    for (let i = 0; i < n; i++) {
      if (depCounts[i] > 0) {
        const pct = (depCounts[i] / simResult.numRuns) * 100;
        const x = xForIdx(i) - barW / 2;
        const y = yForDep(pct);
        const h = pad.top + plotH - y;
        ctx.fillStyle = 'rgba(248, 113, 113, 0.42)';
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.lineWidth = 1;
        ctx.fillRect(x, y, barW, h);
        ctx.strokeRect(x, y, barW, h);
      }
    }

    // Area under survival curve
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = xForIdx(i);
      const y = yForSurv(survival[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(xForIdx(n - 1), pad.top + plotH);
    ctx.lineTo(xForIdx(0), pad.top + plotH);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
    grad.addColorStop(0, 'rgba(52, 211, 153, 0.26)');
    grad.addColorStop(1, 'rgba(52, 211, 153, 0.02)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Survival line
    ctx.beginPath();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    for (let i = 0; i < n; i++) {
      const x = xForIdx(i);
      const y = yForSurv(survival[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // 3. Annual Cashflow & Income Breakdown Chart
  renderCashflowChart(canvas, tooltipEl, simResult, params, pathMode = 'median') {
    if (!canvas || !simResult) return;
    const { ctx, width, height } = this.setupCanvas(canvas);
    const pad = { top: 28, right: 28, bottom: 44, left: 72 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    ctx.clearRect(0, 0, width, height);

    const targetPath = pathMode === 'p10' ? simResult.p10Path : simResult.medianPath;
    // Filter to retirement years (or all years from currentAge+1)
    const records = targetPath.records.slice(1);
    const n = records.length;
    if (n === 0) return;

    const maxSpend = Math.max(
      10000,
      ...records.map(r => r.statePensionReal + r.withdrawalReal + r.shortfallReal)
    ) * 1.15;

    const xForIdx = (i) => pad.left + ((i + 0.5) / n) * plotW;
    const yForVal = (v) => pad.top + plotH - (Math.min(maxSpend, Math.max(0, v)) / maxSpend) * plotH;

    // Grid
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    for (let t = 0; t <= 5; t++) {
      const val = (maxSpend / 5) * t;
      const y = yForVal(val);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(this.formatCurrency(val, true), pad.left - 10, y + 4);
    }

    const barW = Math.max(4, (plotW / n) * 0.72);

    records.forEach((r, i) => {
      const x = xForIdx(i) - barW / 2;
      let baseVal = 0;

      // 1. State Pension
      if (r.statePensionReal > 0) {
        const yTop = yForVal(baseVal + r.statePensionReal);
        const yBot = yForVal(baseVal);
        ctx.fillStyle = '#a78bfa';
        ctx.fillRect(x, yTop, barW, Math.max(1, yBot - yTop));
        baseVal += r.statePensionReal;
      }

      // 2. Portfolio Withdrawal
      if (r.withdrawalReal > 0) {
        const yTop = yForVal(baseVal + r.withdrawalReal);
        const yBot = yForVal(baseVal);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x, yTop, barW, Math.max(1, yBot - yTop));
        baseVal += r.withdrawalReal;
      }

      // 3. Unmet Shortfall (if pot ran out)
      if (r.shortfallReal > 0) {
        const yTop = yForVal(baseVal + r.shortfallReal);
        const yBot = yForVal(baseVal);
        ctx.fillStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.fillRect(x, yTop, barW, Math.max(1, yBot - yTop));
        baseVal += r.shortfallReal;
      }

      // X-axis age labels
      if (r.age % (n > 30 ? 5 : 3) === 0 || i === 0 || i === n - 1) {
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(`Age ${r.age}`, xForIdx(i), height - 14);
      }
    });
  }

  // 4. Historical Backtest & Macro Series Chart
  renderHistoricalChart(canvas, tooltipEl, simResult, historicalData, viewMode = 'cohorts') {
    if (!canvas || !simResult) return;
    const { ctx, width, height } = this.setupCanvas(canvas);
    const pad = { top: 28, right: 28, bottom: 44, left: 72 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    ctx.clearRect(0, 0, width, height);

    if (viewMode === 'macro') {
      // Plot historical annual % returns for Equity, Property, Interest, Inflation
      const data = historicalData;
      const n = data.length;
      const yMin = -45;
      const yMax = 55;
      const xForIdx = (i) => pad.left + (i / Math.max(1, n - 1)) * plotW;
      const yForPct = (v) => pad.top + plotH - ((Math.min(yMax, Math.max(yMin, v)) - yMin) / (yMax - yMin)) * plotH;

      // Grid
      ctx.font = '11px Inter, system-ui, sans-serif';
      for (let p = -40; p <= 50; p += 15) {
        const y = yForPct(p);
        ctx.strokeStyle = p === 0 ? 'rgba(255,255,255,0.3)' : 'rgba(148,163,184,0.14)';
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(width - pad.right, y);
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.fillText(`${p}%`, pad.left - 10, y + 4);
      }

      for (let i = 0; i < n; i += 10) {
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(String(data[i].year), xForIdx(i), height - 14);
      }

      const drawSeries = (key, color, widthLine = 1.6) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = widthLine;
        for (let i = 0; i < n; i++) {
          const x = xForIdx(i);
          const y = yForPct(data[i][key]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      drawSeries('equity', '#38bdf8', 1.5);
      drawSeries('property', '#34d399', 1.8);
      drawSeries('inflation', '#f87171', 1.8);
      drawSeries('interest', '#fbbf24', 1.8);
      return;
    }

    // Historical Cohort Backtest View
    const cohorts = simResult.historicalCohorts;
    const ages = simResult.ages;
    const n = ages.length;

    const maxVal = Math.max(
      ...cohorts.median.trajectory,
      cohorts.best.trajectory[0] * 2.5,
      100000
    ) * 1.15;

    const xForIdx = (i) => pad.left + (i / Math.max(1, n - 1)) * plotW;
    const yForVal = (v) => pad.top + plotH - (Math.min(maxVal, Math.max(0, v)) / maxVal) * plotH;

    // Grid
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    for (let t = 0; t <= 5; t++) {
      const val = (maxVal / 5) * t;
      const y = yForVal(val);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(this.formatCurrency(val, true), pad.left - 10, y + 4);
    }

    // All historical cohorts in subtle background
    ctx.lineWidth = 1;
    cohorts.all.forEach(c => {
      ctx.strokeStyle = c.survived ? 'rgba(56, 189, 248, 0.11)' : 'rgba(248, 113, 113, 0.22)';
      ctx.beginPath();
      for (let i = 0; i < c.trajectory.length; i++) {
        const x = xForIdx(i);
        const y = yForVal(c.trajectory[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // Highlight iconic historical cohorts (Worst, 1973 Stagflation, 2000, Median)
    const findCohort = (yr) => cohorts.all.find(c => c.startYear === yr);
    const highlights = [
      { cohort: cohorts.worst, color: '#ef4444', label: `Worst (${cohorts.worst.startYear})`, w: 2.8 },
      { cohort: findCohort(1973) || cohorts.secondWorst, color: '#f59e0b', label: '1973 Stagflation', w: 2.2 },
      { cohort: findCohort(2000), color: '#a78bfa', label: '2000 Dot-Com Peak', w: 2.2 },
      { cohort: cohorts.median, color: '#38bdf8', label: `Historical Median (${cohorts.median.startYear})`, w: 2.8 }
    ];

    highlights.forEach(h => {
      if (!h.cohort) return;
      ctx.beginPath();
      ctx.strokeStyle = h.color;
      ctx.lineWidth = h.w;
      for (let i = 0; i < h.cohort.trajectory.length; i++) {
        const x = xForIdx(i);
        const y = yForVal(h.cohort.trajectory[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // X-axis labels
    ctx.textAlign = 'center';
    const ageStep = n > 35 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      if (ages[i] % ageStep === 0 || i === 0 || i === n - 1) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`Age ${ages[i]}`, xForIdx(i), height - 14);
      }
    }
  }
}

window.ForecasterCharts = ForecasterCharts;
