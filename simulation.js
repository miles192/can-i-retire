// Retirement Monte Carlo & Historical Cohort Simulation Engine

class RetirementSimulator {
  constructor(historicalData) {
    this.setHistoricalData(historicalData || window.HISTORICAL_DATA_DEFAULT);
  }

  setHistoricalData(data) {
    this.data = Array.isArray(data) && data.length >= 5
      ? data.map(d => ({
          year: Number(d.year),
          equity: Number(d.equity),
          interest: Number(d.interest),
          property: Number(d.property),
          inflation: Number(d.inflation)
        })).sort((a, b) => a.year - b.year)
      : [...window.HISTORICAL_DATA_DEFAULT];
    this.stats = this.computeStats(this.data);
  }

  computeStats(data) {
    const keys = ['equity', 'interest', 'property', 'inflation'];
    const n = data.length;
    const means = {};
    const stds = {};
    const mins = {};
    const maxs = {};

    keys.forEach(k => {
      const vals = data.map(d => d[k]);
      const mean = vals.reduce((a, b) => a + b, 0) / n;
      const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / Math.max(1, n - 1);
      means[k] = mean;
      stds[k] = Math.sqrt(variance);
      mins[k] = Math.min(...vals);
      maxs[k] = Math.max(...vals);
    });

    // 4x4 covariance & correlation matrix
    const cov = Array.from({ length: 4 }, () => Array(4).fill(0));
    const corr = Array.from({ length: 4 }, () => Array(4).fill(0));

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let sum = 0;
        for (let r = 0; r < n; r++) {
          sum += (data[r][keys[i]] - means[keys[i]]) * (data[r][keys[j]] - means[keys[j]]);
        }
        cov[i][j] = sum / Math.max(1, n - 1);
        const denom = stds[keys[i]] * stds[keys[j]];
        corr[i][j] = denom > 0 ? cov[i][j] / denom : (i === j ? 1 : 0);
      }
    }

    // Cholesky decomposition of covariance matrix (with small ridge for numerical stability)
    const L = Array.from({ length: 4 }, () => Array(4).fill(0));
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j <= i; j++) {
        let sum = cov[i][j];
        if (i === j) sum += 1e-6;
        for (let k = 0; k < j; k++) {
          sum -= L[i][k] * L[j][k];
        }
        if (i === j) {
          L[i][j] = Math.sqrt(Math.max(sum, 1e-6));
        } else {
          L[i][j] = sum / L[j][j];
        }
      }
    }

    return { keys, n, means, stds, mins, maxs, cov, corr, cholesky: L };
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

  // Sample a sequence of years using Block Bootstrap or Parametric Correlated Normal
  generateMacroPath(yearsCount, method, stressId, rng, customDrift = {}) {
    const scenario = window.STRESS_SCENARIOS[stressId] || window.STRESS_SCENARIOS.baseline;
    const path = [];
    const n = this.data.length;

    if (method === 'parametric') {
      const { means, cholesky } = this.stats;
      const mVec = [
        means.equity + (customDrift.equityDelta || 0),
        means.interest + (customDrift.interestDelta || 0),
        means.property + (customDrift.propertyDelta || 0),
        means.inflation + (customDrift.inflationDelta || 0)
      ];

      for (let y = 0; y < yearsCount; y++) {
        const z = [
          this.sampleNormal(rng),
          this.sampleNormal(rng),
          this.sampleNormal(rng),
          this.sampleNormal(rng)
        ];
        const raw = [0, 0, 0, 0];
        for (let i = 0; i < 4; i++) {
          let s = mVec[i];
          for (let j = 0; j <= i; j++) {
            s += cholesky[i][j] * z[j];
          }
          raw[i] = s;
        }
        const sample = {
          equity: Math.max(-75, Math.min(95, raw[0])),
          interest: Math.max(-1, Math.min(22, raw[1])),
          property: Math.max(-35, Math.min(45, raw[2])),
          inflation: Math.max(-12, Math.min(28, raw[3]))
        };
        path.push(scenario.applyShock(y, sample));
      }
    } else {
      // Block Bootstrap (3-to-5 year blocks preserve macro regime autocorrelation)
      const blockSize = method === 'bootstrap_single' ? 1 : 3;
      let y = 0;
      while (y < yearsCount) {
        const startIdx = Math.floor(rng() * n);
        for (let b = 0; b < blockSize && y < yearsCount; b++) {
          const d = this.data[(startIdx + b) % n];
          const sample = {
            equity: d.equity + (customDrift.equityDelta || 0),
            interest: d.interest + (customDrift.interestDelta || 0),
            property: d.property + (customDrift.propertyDelta || 0),
            inflation: d.inflation + (customDrift.inflationDelta || 0)
          };
          path.push(scenario.applyShock(y, sample));
          y++;
        }
      }
    }

    return path;
  }

  // Simulate a single lifetime trajectory given a macro path
  simulateSinglePath(params, macroPath) {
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
      equityAllocationPct,
      cashBondAllocationPct,
      propertyYieldPct,
      downsizeAge,
      downsizeEquityRelease,
      annualFeePct,
      adjustForInflation // view output in real (today's) terms vs nominal
    } = params;

    const totalYears = Math.max(1, horizonAge - currentAge);
    const wEq = equityAllocationPct / 100;
    const wBond = cashBondAllocationPct / 100;
    const wProp = propertyAllocationPct / 100;
    const feeRate = (annualFeePct || 0) / 100;

    let nominalPot = initialPot;
    let cumulativeInflationFactor = 1.0;
    let nominalStatePension = statePensionAmount;
    let nominalDesiredSpend = desiredSpend;
    let nominalContribution = annualContribution;
    let depletionAge = null;

    const yearlyRecords = [];
    // Record initial state at index 0 (currentAge)
    yearlyRecords.push({
      age: currentAge,
      yearOffset: 0,
      potReal: initialPot,
      potNominal: initialPot,
      spendReal: 0,
      statePensionReal: 0,
      propertyIncomeReal: 0,
      withdrawalReal: 0,
      shortfallReal: 0,
      portfolioReturnPct: 0,
      inflationPct: 0
    });

    for (let y = 0; y < totalYears; y++) {
      const age = currentAge + y + 1;
      const isRetired = age > retirementAge;
      const retirementYearIdx = isRetired ? (age - retirementAge - 1) : -1;

      const macro = macroPath[y];
      const infRate = macro.inflation / 100;
      cumulativeInflationFactor *= (1 + infRate);

      // Update nominal cashflow targets with inflation
      nominalDesiredSpend *= (1 + infRate);
      nominalContribution *= (1 + infRate);

      // State pension triple-lock: max(inflation, 2.5%, avg earnings proxy ~3.2%) or pure CPI
      if (tripleLock) {
        const tripleLockBump = Math.max(infRate, 0.025);
        nominalStatePension *= (1 + tripleLockBump);
      } else {
        nominalStatePension *= (1 + infRate);
      }

      // Blended portfolio nominal return
      // Property component earns capital growth + net rental/imputed yield
      const propTotalReturn = (macro.property + (propertyYieldPct || 0)) / 100;
      const eqReturn = macro.equity / 100;
      const bondReturn = macro.interest / 100;

      const grossPortfolioReturn = (wEq * eqReturn) + (wBond * bondReturn) + (wProp * propTotalReturn);
      const netPortfolioReturn = grossPortfolioReturn - feeRate;

      let yearSpendNominal = 0;
      let yearStatePensionNominal = 0;
      let yearLumpSumNominal = 0;
      let yearWithdrawalNominal = 0;
      let yearShortfallNominal = 0;

      // Check downsizing / lump sum event at specific age
      if (downsizeAge && age === downsizeAge && downsizeEquityRelease !== 0) {
        yearLumpSumNominal = downsizeEquityRelease * cumulativeInflationFactor;
        nominalPot += yearLumpSumNominal;
      }

      if (!isRetired) {
        // Accumulation phase
        nominalPot = nominalPot * (1 + netPortfolioReturn) + nominalContribution;
      } else {
        // Retirement phase
        let stepFactor = 1.0;
        if (spendStepDownAge && age >= spendStepDownAge) {
          stepFactor = 1.0 - ((spendStepDownPct || 0) / 100);
        }
        yearSpendNominal = nominalDesiredSpend * stepFactor;

        if (age >= statePensionAge) {
          yearStatePensionNominal = nominalStatePension;
        }

        const netNeededFromPot = Math.max(0, yearSpendNominal - yearStatePensionNominal);

        // Withdraw at start/mid-year, then compound remaining balance
        const startAfterWithdrawal = nominalPot - netNeededFromPot * 0.5;
        const growthBase = Math.max(0, startAfterWithdrawal);
        const investmentGain = growthBase * netPortfolioReturn;
        const endPot = nominalPot + investmentGain - netNeededFromPot;

        if (endPot >= 0) {
          yearWithdrawalNominal = netNeededFromPot;
          nominalPot = endPot;
        } else {
          // Pot depleted during this year
          yearWithdrawalNominal = Math.max(0, nominalPot + Math.max(0, investmentGain));
          yearShortfallNominal = Math.max(0, netNeededFromPot - yearWithdrawalNominal);
          nominalPot = 0;
          if (depletionAge === null) {
            depletionAge = age;
          }
        }
      }

      const deflator = adjustForInflation ? cumulativeInflationFactor : 1.0;
      const propIncomeNominal = (nominalPot * wProp) * ((propertyYieldPct || 0) / 100);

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
        shortfallReal: yearShortfallNominal / deflator,
        portfolioReturnPct: netPortfolioReturn * 100,
        inflationPct: macro.inflation
      });
    }

    return {
      depletionAge,
      survived: depletionAge === null,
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
      // Build macro path; apply stress scenario specifically starting at retirement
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

    // Calculate age-by-age percentiles & survival rate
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

      const getPct = (pct) => {
        const idx = Math.min(vals.length - 1, Math.max(0, Math.floor((pct / 100) * (vals.length - 1))));
        return vals[idx];
      };

      percentiles.p5.push(getPct(5));
      percentiles.p10.push(getPct(10));
      percentiles.p25.push(getPct(25));
      percentiles.p50.push(getPct(50));
      percentiles.p75.push(getPct(75));
      percentiles.p90.push(getPct(90));
      percentiles.p95.push(getPct(95));
    }

    // Sort all paths by terminal wealth & depletion age to pick representative paths
    const sortedByOutcome = [...paths].sort((a, b) => {
      if (a.survived && b.survived) return a.terminalPotDisplay - b.terminalPotDisplay;
      if (a.survived) return 1;
      if (b.survived) return -1;
      return a.depletionAge - b.depletionAge;
    });

    const p10Path = sortedByOutcome[Math.floor(numRuns * 0.10)];
    const medianPath = sortedByOutcome[Math.floor(numRuns * 0.50)];
    const p90Path = sortedByOutcome[Math.floor(numRuns * 0.90)];

    // Pick 25 random sample paths for spaghetti visualization
    const sampleTrajectories = [];
    const step = Math.max(1, Math.floor(numRuns / 25));
    for (let i = 0; i < numRuns && sampleTrajectories.length < 25; i += step) {
      sampleTrajectories.push(paths[i].records.map(r => r.potDisplay ?? r.potReal));
    }

    // Historical Cohort Backtest (test starting retirement in each historical year)
    const historicalCohorts = this.runHistoricalCohorts(params);

    // Estimate Safe Withdrawal Rate (annual spend at 90% success probability)
    const swrInfo = this.estimateSafeWithdrawalRate(params);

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
      swrInfo
    };
  }

  runHistoricalCohorts(params) {
    const totalYears = Math.max(1, params.horizonAge - params.currentAge);
    const n = this.data.length;
    const cohorts = [];

    for (let startIdx = 0; startIdx < n; startIdx++) {
      const startYear = this.data[startIdx].year;
      const macroPath = [];
      for (let y = 0; y < totalYears; y++) {
        const d = this.data[(startIdx + y) % n];
        macroPath.push({
          equity: d.equity,
          interest: d.interest,
          property: d.property,
          inflation: d.inflation
        });
      }
      const sim = this.simulateSinglePath(params, macroPath);
      cohorts.push({
        startYear,
        survived: sim.survived,
        depletionAge: sim.depletionAge,
        terminalPot: sim.terminalPotDisplay,
        trajectory: sim.records.map(r => r.potDisplay ?? r.potReal)
      });
    }

    // Find worst and best historical cohorts
    const sorted = [...cohorts].sort((a, b) => {
      if (a.survived && b.survived) return a.terminalPot - b.terminalPot;
      if (a.survived) return 1;
      if (b.survived) return -1;
      return a.depletionAge - b.depletionAge;
    });

    return {
      all: cohorts,
      worst: sorted[0],
      secondWorst: sorted[1] || sorted[0],
      median: sorted[Math.floor(sorted.length / 2)],
      best: sorted[sorted.length - 1],
      historicalSuccessRate: (cohorts.filter(c => c.survived).length / cohorts.length) * 100
    };
  }

  estimateSafeWithdrawalRate(params) {
    // Quick binary search over desiredSpend using 200 deterministic paths for fast SWR estimation
    const testRuns = 200;
    const totalYears = Math.max(1, params.horizonAge - params.currentAge);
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

    let low = 5000;
    let high = Math.max(params.initialPot * 0.25, params.desiredSpend * 2.5, 150000);
    for (let iter = 0; iter < 12; iter++) {
      const mid = (low + high) / 2;
      if (evalSpend(mid) >= 90) {
        low = mid;
      } else {
        high = mid;
      }
    }

    const safeSpend90 = Math.round(low / 100) * 100;
    const netWithdrawalAtRetire = Math.max(0, params.desiredSpend - params.statePensionAmount);
    const currentImpliedRate = params.initialPot > 0 ? (netWithdrawalAtRetire / params.initialPot) * 100 : 0;
    const safeWithdrawalRatePct = params.initialPot > 0
      ? (Math.max(0, safeSpend90 - params.statePensionAmount) / params.initialPot) * 100
      : 0;

    return {
      safeAnnualSpend90: safeSpend90,
      currentImpliedRate,
      safeWithdrawalRatePct
    };
  }
}

window.RetirementSimulator = RetirementSimulator;
