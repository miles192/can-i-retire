// Retirement Monte Carlo & Multi-Asset Historical Cohort Simulation Engine

class RetirementSimulator {
  constructor(historicalData) {
    this.assetKeys = [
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
    this.setHistoricalData(historicalData || window.HISTORICAL_DATA_DEFAULT);
  }

  normalizeRow(d) {
    const hasLegacy =
      d.usEquity === undefined &&
      d.ukEquity === undefined &&
      d.globalEquity === undefined &&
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
      return {
        year,
        usEquity: legacyEq,
        ukEquity: legacyEq,
        globalEquity: legacyEq,
        gilts: legacyInt,
        ukInterest: legacyInt,
        ukHousing: legacyProp,
        gold: null,
        silver: null,
        platinum: null,
        crypto: null,
        inflation: inf,
        equity: legacyEq,
        interest: legacyInt,
        property: legacyProp
      };
    }

    const usEquity = numOrNull(d.usEquity);
    const ukEquity = numOrNull(d.ukEquity);
    const globalEquity = numOrNull(d.globalEquity);
    const gilts = numOrNull(d.gilts);
    const ukInterest = numOrNull(d.ukInterest);
    const ukHousing = numOrNull(d.ukHousing);
    const gold = numOrNull(d.gold);
    const silver = numOrNull(d.silver);
    const platinum = numOrNull(d.platinum);
    const crypto = numOrNull(d.crypto);
    const inflation = numOrFallback(d.inflation, 2.5);

    return {
      year,
      usEquity,
      ukEquity,
      globalEquity,
      gilts,
      ukInterest,
      ukHousing,
      gold,
      silver,
      platinum,
      crypto,
      inflation,
      // Legacy aliases for backward compatibility
      equity: globalEquity !== null ? globalEquity : usEquity,
      interest: ukInterest,
      property: ukHousing
    };
  }

  setHistoricalData(data) {
    this.data = Array.isArray(data) && data.length >= 5
      ? data.map(d => this.normalizeRow(d)).sort((a, b) => a.year - b.year)
      : window.HISTORICAL_DATA_DEFAULT.map(d => this.normalizeRow(d));
    this.validRowsByKey = {};
    this.assetKeys.forEach(k => {
      this.validRowsByKey[k] = this.data.filter(d => d[k] !== null && d[k] !== undefined && Number.isFinite(d[k]));
    });
    this.validCryptoRows = this.validRowsByKey.crypto || [];
    this.stats = this.computeStats(this.data);
  }

  computeStats(data) {
    const keys = this.assetKeys;
    const kLen = keys.length;
    const n = data.length;
    const means = {};
    const stds = {};
    const mins = {};
    const maxs = {};
    const minYears = {};
    const maxYears = {};
    const validCounts = {};
    const firstYears = {};
    const lastYears = {};

    keys.forEach(k => {
      const validRows = data.filter(d => d[k] !== null && d[k] !== undefined && Number.isFinite(d[k]));
      validCounts[k] = validRows.length;

      if (validRows.length === 0) {
        means[k] = 0;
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

    // Multi-asset pairwise correlation & covariance matrix over overlapping non-null years
    const cov = Array.from({ length: kLen }, () => Array(kLen).fill(0));
    const corr = Array.from({ length: kLen }, () => Array(kLen).fill(0));

    for (let i = 0; i < kLen; i++) {
      for (let j = 0; j < kLen; j++) {
        const ki = keys[i];
        const kj = keys[j];
        if (i === j) {
          corr[i][j] = 1.0;
          cov[i][j] = stds[ki] * stds[ki];
          continue;
        }
        const pairs = data.filter(
          d => d[ki] !== null && d[ki] !== undefined && Number.isFinite(d[ki]) &&
               d[kj] !== null && d[kj] !== undefined && Number.isFinite(d[kj])
        );
        if (pairs.length < 3 || stds[ki] === 0 || stds[kj] === 0) {
          corr[i][j] = 0;
          cov[i][j] = 0;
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
        }
      }
    }

    // Cholesky decomposition of covariance matrix (with ridge fallback for numerical stability)
    const L = Array.from({ length: kLen }, () => Array(kLen).fill(0));
    for (let i = 0; i < kLen; i++) {
      for (let j = 0; j <= i; j++) {
        let sum = cov[i][j];
        if (i === j) sum += 1e-3;
        for (let k = 0; k < j; k++) {
          sum -= L[i][k] * L[j][k];
        }
        if (i === j) {
          L[i][j] = Math.sqrt(Math.max(sum, Math.pow(stds[keys[i]] * 0.25, 2), 1e-4));
        } else {
          L[i][j] = L[j][j] > 0 ? (sum / L[j][j]) : 0;
        }
      }
    }

    return {
      keys,
      n,
      means,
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
      cholesky: L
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
      if (len === 0) return { mean: 0, std: 0, min: 0, max: 0 };
      const mean = arr.reduce((a, b) => a + b, 0) / len;
      const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / Math.max(1, len - 1);
      return {
        mean,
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

  // Sample a sequence of years using Block Bootstrap or Parametric Correlated Normal
  generateMacroPath(yearsCount, method, stressId, rng, customDrift = {}) {
    const scenario = window.STRESS_SCENARIOS[stressId] || window.STRESS_SCENARIOS.baseline;
    const path = [];
    const n = this.data.length;
    const eqDelta = customDrift.equityDelta || 0;
    const intDelta = customDrift.interestDelta || 0;
    const propDelta = customDrift.propertyDelta || 0;
    const infDelta = customDrift.inflationDelta || 0;

    if (method === 'parametric') {
      const { keys, means, cholesky } = this.stats;
      const kLen = keys.length;
      const mVec = [
        means.usEquity + eqDelta,
        means.ukEquity + eqDelta,
        means.globalEquity + eqDelta,
        means.gilts + intDelta,
        means.ukInterest + intDelta,
        means.ukHousing + propDelta,
        means.gold,
        means.silver,
        means.platinum,
        means.crypto + eqDelta,
        means.inflation + infDelta
      ];

      const clampBounds = {
        usEquity: [-70, 95],
        ukEquity: [-70, 140],
        globalEquity: [-70, 95],
        gilts: [-35, 55],
        ukInterest: [-1, 22],
        ukHousing: [-35, 45],
        gold: [-45, 130],
        silver: [-65, 180],
        platinum: [-55, 110],
        crypto: [-85, 250],
        inflation: [-10, 30]
      };

      for (let y = 0; y < yearsCount; y++) {
        const z = Array.from({ length: kLen }, () => this.sampleNormal(rng));
        const sample = {};
        for (let i = 0; i < kLen; i++) {
          let s = mVec[i];
          for (let j = 0; j <= i; j++) {
            s += cholesky[i][j] * z[j];
          }
          const key = keys[i];
          const [lo, hi] = clampBounds[key];
          sample[key] = Math.max(lo, Math.min(hi, s));
        }
        path.push(scenario.applyShock(y, sample));
      }
    } else {
      // Block Bootstrap (3-year blocks preserve multi-year macro regime autocorrelation)
      const blockSize = method === 'bootstrap_single' ? 1 : 3;
      const resolveSeriesVal = (d, key, fallbackIdx, b) => {
        const direct = d[key];
        if (direct !== null && direct !== undefined && Number.isFinite(direct)) {
          return direct;
        }
        const vRows = this.validRowsByKey?.[key];
        if (vRows && vRows.length > 0) {
          return vRows[(fallbackIdx + b) % vRows.length][key];
        }
        return this.stats?.means?.[key] || 0;
      };

      let y = 0;
      while (y < yearsCount) {
        const startIdx = Math.floor(rng() * n);
        // Independent block start index for any series that is null in the sampled historical year
        const fallbackIdx = Math.floor(rng() * 100000);
        for (let b = 0; b < blockSize && y < yearsCount; b++) {
          const d = this.data[(startIdx + b) % n];

          const sample = {
            usEquity: resolveSeriesVal(d, 'usEquity', fallbackIdx, b) + eqDelta,
            ukEquity: resolveSeriesVal(d, 'ukEquity', fallbackIdx, b) + eqDelta,
            globalEquity: resolveSeriesVal(d, 'globalEquity', fallbackIdx, b) + eqDelta,
            gilts: resolveSeriesVal(d, 'gilts', fallbackIdx, b) + intDelta,
            ukInterest: resolveSeriesVal(d, 'ukInterest', fallbackIdx, b) + intDelta,
            ukHousing: resolveSeriesVal(d, 'ukHousing', fallbackIdx, b) + propDelta,
            gold: resolveSeriesVal(d, 'gold', fallbackIdx, b),
            silver: resolveSeriesVal(d, 'silver', fallbackIdx, b),
            platinum: resolveSeriesVal(d, 'platinum', fallbackIdx, b),
            crypto: resolveSeriesVal(d, 'crypto', fallbackIdx, b) + eqDelta,
            inflation: resolveSeriesVal(d, 'inflation', fallbackIdx, b) + infDelta
          };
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

    // 1. Regional share breakdown (% of Stocks) — normalize across available non-null equity markets in that year
    const eqSubs = [
      { w: (params.usEquityWeightPct ?? 50) / 100, val: macro.usEquity },
      { w: (params.ukEquityWeightPct ?? 25) / 100, val: macro.ukEquity },
      { w: (params.globalEquityWeightPct ?? 25) / 100, val: macro.globalEquity }
    ].filter(s => isValid(s.val));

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
    const housingTotalPct = isValid(macro.ukHousing)
      ? macro.ukHousing + (params.propertyYieldPct || 0)
      : null;

    const topAssets = [
      { key: 'stocks', w: (params.equityAllocationPct ?? 55) / 100, val: blendedEquityPct },
      { key: 'gilts', w: (params.giltsAllocationPct ?? 15) / 100, val: isValid(macro.gilts) ? macro.gilts : null },
      { key: 'cash', w: (params.cashAllocationPct ?? 5) / 100, val: isValid(macro.ukInterest) ? macro.ukInterest : null },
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
      propertyYieldPct,
      downsizeAge,
      downsizeEquityRelease,
      adjustForInflation // view output in real (today's) terms vs nominal
    } = params;

    const totalYears = Math.max(1, horizonAge - currentAge);
    const wProp = (propertyAllocationPct || 0) / 100;

    let nominalPot = initialPot;
    let cumulativeInflationFactor = 1.0;
    let nominalStatePension = statePensionAmount;
    let nominalDesiredSpend = desiredSpend;
    let nominalContribution = annualContribution;
    let depletionAge = null;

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

      // Update nominal cashflow targets with UK CPI inflation
      nominalDesiredSpend *= (1 + infRate);
      nominalContribution *= (1 + infRate);

      // State pension triple-lock: max(inflation, 2.5%) or pure CPI
      if (tripleLock) {
        const tripleLockBump = Math.max(infRate, 0.025);
        nominalStatePension *= (1 + tripleLockBump);
      } else {
        nominalStatePension *= (1 + infRate);
      }

      const { netReturn: netPortfolioReturn } = this.computeAnnualPortfolioReturn(params, macro);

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

        // Withdraw at mid-year, then compound remaining balance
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

    const sortedByOutcome = [...paths].sort((a, b) => {
      if (a.survived && b.survived) return a.terminalPotDisplay - b.terminalPotDisplay;
      if (a.survived) return 1;
      if (b.survived) return -1;
      return a.depletionAge - b.depletionAge;
    });

    const p10Path = sortedByOutcome[Math.floor(numRuns * 0.10)];
    const medianPath = sortedByOutcome[Math.floor(numRuns * 0.50)];
    const p90Path = sortedByOutcome[Math.floor(numRuns * 0.90)];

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
    const cohorts = [];

    for (let startIdx = 0; startIdx < n; startIdx++) {
      const startYear = this.data[startIdx].year;
      const macroPath = [];
      for (let y = 0; y < totalYears; y++) {
        const d = this.data[(startIdx + y) % n];
        macroPath.push({ ...d });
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
