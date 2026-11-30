// United Kingdom (UK) Historical Dataset Plugin (Default, 1928–2025)
// IMPORTANT POLICY: No data is invented, extrapolated, or backfilled for years prior to an asset's verified benchmark start.
//
// Regional Primary Sources & Coverage:
// - ukEquity     (1970–2025, 56 yrs): UK Shares — Broad-Market Annual Total Return; 1928–1969 = null
// - govBonds     (1985–2025, 41 yrs): UK Gilts — Synthetic 10-Year Constant-Maturity Gilt Total Return derived from Bank of England 10-Year Nominal Par Yield (IUAMNPY, UK OGL v3.0); 1928–1984 = null
// - cashInterest (1928–2025, 98 yrs): UK Base Interest Rate — Bank of England Official Bank Rate / MLR annual average % (UK OGL v3.0)
// - housing      (1969–2025, 57 yrs): UK Housing — HM Land Registry UK House Price Index (UK HPI, Dec-to-Dec YoY %, UK OGL v3.0); 1928–1968 = null
// - inflation    (1928–2025, 98 yrs): UK Inflation — UK Office for National Statistics (ONS) Composite Price Index & Headline CPI (UK OGL v3.0)

(function () {
  window.HistoricalDatasetRegistry.register({
    id: 'uk',
    isDefault: true,
    name: 'United Kingdom (UK)',
    shortName: 'UK',
    flag: '🇬🇧',
    currency: {
      code: 'GBP',
      symbol: '£'
    },
    subtitle: 'Monte Carlo Stress Engine • US/UK/Global Shares, UK Gilts, UK Interest & Housing, Gold/Silver/Platinum & Crypto',

    equityMarkets: [
      {
        key: 'usEquity',
        label: 'US Shares (Large-Cap)',
        shortLabel: 'US',
        tableLabel: '↳ US Shares (Large-Cap • USD)',
        chartLabel: 'US Shares (Large-Cap)',
        legendLabel: 'US Large-Cap Shares (Total Return • 1928–2025)',
        modalHeader: 'US Shares (%)',
        csvHeader: 'usEquity',
        color: '#38bdf8',
        dotClass: 'dot-cyan',
        segClass: 'alloc-seg-us',
        defaultWeight: 50,
        clamp: [-70, 95],
        newRowDefault: 9.5
      },
      {
        key: 'ukEquity',
        label: 'UK Shares (Broad Market)',
        shortLabel: 'UK',
        tableLabel: '↳ UK Shares (Broad Market • GBP)',
        chartLabel: 'UK Shares (Broad Market)',
        legendLabel: 'UK Broad-Market Shares (Total Return • 1970–2025)',
        modalHeader: 'UK Shares (%)',
        csvHeader: 'ukEquity',
        color: '#34d399',
        dotClass: 'dot-emerald',
        segClass: 'alloc-seg-uk',
        defaultWeight: 25,
        clamp: [-70, 140],
        newRowDefault: 7.5
      },
      {
        key: 'globalEquity',
        label: 'Global Shares (Developed Markets)',
        shortLabel: 'GL',
        tableLabel: '↳ Global Shares (Developed • USD)',
        chartLabel: 'Global Shares (Developed Markets)',
        legendLabel: 'Global Developed Shares (Total Return • 1970–2025)',
        modalHeader: 'Global Shares (%)',
        csvHeader: 'globalEquity',
        color: '#a78bfa',
        dotClass: 'dot-violet',
        segClass: 'alloc-seg-global',
        defaultWeight: 25,
        clamp: [-70, 95],
        newRowDefault: 8.8
      }
    ],

    macroAssets: {
      govBonds: {
        label: 'UK Gilts (10Y Gov Bonds)',
        shortLabel: 'UK Gilts',
        tableLabel: 'UK 10Y Gilts (BoE OGL • GBP)',
        chartLabel: 'UK 10Y Gilts Total Return',
        legendLabel: 'UK 10Y Gilts Total Return (Bank of England OGL • 1985–2025)',
        modalHeader: 'UK Gilts (%)',
        csvHeader: 'gilts',
        clamp: [-35, 55],
        newRowDefault: 4.2
      },
      cashInterest: {
        label: 'UK Cash / Base Interest',
        shortLabel: 'UK Interest',
        tableLabel: 'UK Base Interest Rate (BoE • GBP)',
        chartLabel: 'UK Base Interest Rate',
        legendLabel: 'UK BoE Official Bank Rate (1928–2025)',
        modalHeader: 'UK Interest (%)',
        csvHeader: 'ukInterest',
        clamp: [0, 22],
        newRowDefault: 4.0
      },
      housing: {
        label: 'UK Housing / Property',
        shortLabel: 'UK Housing',
        yieldLabel: 'UK Housing Net Yield (%/yr)',
        tableLabelPrefix: 'UK Housing',
        currencyTag: 'GBP',
        chartLabel: 'UK Housing Appreciation',
        legendLabel: 'UK Housing (HM Land Registry UK HPI • 1969–2025)',
        modalHeader: 'UK Housing (%)',
        csvHeader: 'ukHousing',
        clamp: [-35, 45],
        newRowDefault: 3.5
      },
      inflation: {
        label: 'UK CPI Inflation (ONS)',
        shortLabel: 'UK CPI',
        chartLabel: 'UK CPI Inflation',
        legendLabel: 'UK ONS Inflation (1928–2025)',
        modalHeader: 'UK CPI (%)',
        csvHeader: 'inflation',
        clamp: [-6, 30],
        newRowDefault: 2.5
      }
    },

    publicPension: {
      sectionTitle: '4. State Pension & Downsizing',
      ageLabel: 'State Pension Age',
      amountLabel: 'State Pension',
      milestoneLabel: 'State Pension',
      legendLabel: 'State Pension Income',
      defaultAge: 67,
      defaultAmount: 11500,
      escalation: {
        hasBonusFloor: true,
        defaultChecked: true,
        minFloorPct: 2.5,
        checkboxLabel: 'UK State Pension Triple-Lock Escalation (min 2.5% / CPI)',
        staticNote: ''
      }
    },

    ui: {
      cashflowTabIcon: '💷',
      equitiesChartTab: 'Shares (US / UK / Global)',
      macroChartTab: 'UK Interest, Gilts & Housing',
      equitiesChartYRange: { min: -60, max: 140, step: 25 },
      macroChartYRange: { min: -30, max: 45, step: 15 },
      modalTitle: 'Historical Market & UK Macroeconomic Dataset (1928–2025)',
      modalDescription: 'Edit annual US/UK/Global Share Returns, UK Gilts, UK Base Interest Rate, UK Housing Growth, Gold, Silver, Platinum, Crypto, and UK CPI Inflation, or import/export CSV.'
    },

    csvAliases: {
      gilts: 'govBonds',
      ukInterest: 'cashInterest',
      ukHousing: 'housing'
    },

    regionalData: [
      { year: 1928, ukEquity: null, govBonds: null, cashInterest: 4.5, housing: null, inflation: -0.3 },
      { year: 1929, ukEquity: null, govBonds: null, cashInterest: 5.5, housing: null, inflation: -0.9 },
      { year: 1930, ukEquity: null, govBonds: null, cashInterest: 3.38, housing: null, inflation: -2.8 },
      { year: 1931, ukEquity: null, govBonds: null, cashInterest: 4.17, housing: null, inflation: -4.3 },
      { year: 1932, ukEquity: null, govBonds: null, cashInterest: 2.83, housing: null, inflation: -2.6 },
      { year: 1933, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: -2.1 },
      { year: 1934, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 0 },
      { year: 1935, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 0.7 },
      { year: 1936, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 0.7 },
      { year: 1937, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 3.4 },
      { year: 1938, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 1.6 },
      { year: 1939, ukEquity: null, govBonds: null, cashInterest: 2.25, housing: null, inflation: 2.8 },
      { year: 1940, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 16.8 },
      { year: 1941, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 10.8 },
      { year: 1942, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 7.1 },
      { year: 1943, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 3.4 },
      { year: 1944, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 2.7 },
      { year: 1945, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 2.8 },
      { year: 1946, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 3.1 },
      { year: 1947, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 7 },
      { year: 1948, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 7.7 },
      { year: 1949, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 2.8 },
      { year: 1950, ukEquity: null, govBonds: null, cashInterest: 2, housing: null, inflation: 3.1 },
      { year: 1951, ukEquity: null, govBonds: null, cashInterest: 2.08, housing: null, inflation: 9.1 },
      { year: 1952, ukEquity: null, govBonds: null, cashInterest: 3.75, housing: null, inflation: 9.2 },
      { year: 1953, ukEquity: null, govBonds: null, cashInterest: 3.83, housing: null, inflation: 3.1 },
      { year: 1954, ukEquity: null, govBonds: null, cashInterest: 3.17, housing: null, inflation: 1.8 },
      { year: 1955, ukEquity: null, govBonds: null, cashInterest: 4.42, housing: null, inflation: 4.5 },
      { year: 1956, ukEquity: null, govBonds: null, cashInterest: 5.42, housing: null, inflation: 4.9 },
      { year: 1957, ukEquity: null, govBonds: null, cashInterest: 5.71, housing: null, inflation: 3.7 },
      { year: 1958, ukEquity: null, govBonds: null, cashInterest: 5.25, housing: null, inflation: 3 },
      { year: 1959, ukEquity: null, govBonds: null, cashInterest: 4, housing: null, inflation: 0.6 },
      { year: 1960, ukEquity: null, govBonds: null, cashInterest: 5.42, housing: null, inflation: 1 },
      { year: 1961, ukEquity: null, govBonds: null, cashInterest: 5.79, housing: null, inflation: 3.4 },
      { year: 1962, ukEquity: null, govBonds: null, cashInterest: 4.79, housing: null, inflation: 4.3 },
      { year: 1963, ukEquity: null, govBonds: null, cashInterest: 4, housing: null, inflation: 2 },
      { year: 1964, ukEquity: null, govBonds: null, cashInterest: 5.25, housing: null, inflation: 3.3 },
      { year: 1965, ukEquity: null, govBonds: null, cashInterest: 6.42, housing: null, inflation: 4.8 },
      { year: 1966, ukEquity: null, govBonds: null, cashInterest: 6.5, housing: null, inflation: 3.9 },
      { year: 1967, ukEquity: null, govBonds: null, cashInterest: 6.21, housing: null, inflation: 2.5 },
      { year: 1968, ukEquity: null, govBonds: null, cashInterest: 7.42, housing: null, inflation: 4.7 },
      { year: 1969, ukEquity: null, govBonds: null, cashInterest: 7.92, housing: 5.49, inflation: 5.4 },
      { year: 1970, ukEquity: -7.52, govBonds: null, cashInterest: 7.21, housing: 6.77, inflation: 6.4 },
      { year: 1971, ukEquity: 41.93, govBonds: null, cashInterest: 5.92, housing: 16.58, inflation: 9.4 },
      { year: 1972, ukEquity: 12.82, govBonds: null, cashInterest: 6.08, housing: 43.52, inflation: 7.1 },
      { year: 1973, ukEquity: -31.36, govBonds: null, cashInterest: 10.11, housing: 26.23, inflation: 9.2 },
      { year: 1974, ukEquity: -55.33, govBonds: null, cashInterest: 11.9, housing: 3.93, inflation: 16 },
      { year: 1975, ukEquity: 136.32, govBonds: null, cashInterest: 10.77, housing: 7.34, inflation: 24.2 },
      { year: 1976, ukEquity: -3.87, govBonds: null, cashInterest: 11.88, housing: 8.9, inflation: 16.5 },
      { year: 1977, ukEquity: 41.17, govBonds: null, cashInterest: 8.21, housing: 8.56, inflation: 15.8 },
      { year: 1978, ukEquity: 2.65, govBonds: null, cashInterest: 9.25, housing: 22.77, inflation: 8.3 },
      { year: 1979, ukEquity: 4.35, govBonds: null, cashInterest: 13.96, housing: 30.24, inflation: 13.4 },
      { year: 1980, ukEquity: 27.07, govBonds: null, cashInterest: 16.17, housing: 12.7, inflation: 18 },
      { year: 1981, ukEquity: 7.23, govBonds: null, cashInterest: 13.23, housing: 2.53, inflation: 11.9 },
      { year: 1982, ukEquity: 22.07, govBonds: null, cashInterest: 11.8, housing: 5.87, inflation: 8.6 },
      { year: 1983, ukEquity: 23.1, govBonds: null, cashInterest: 9.84, housing: 11.91, inflation: 4.6 },
      { year: 1984, ukEquity: 23.22, govBonds: null, cashInterest: 9.64, housing: 9.6, inflation: 5 },
      { year: 1985, ukEquity: 14.64, govBonds: 13.31, cashInterest: 12.17, housing: 9.49, inflation: 6.1 },
      { year: 1986, ukEquity: 18.86, govBonds: 12.86, cashInterest: 10.71, housing: 14.67, inflation: 3.4 },
      { year: 1987, ukEquity: 2.08, govBonds: 15.99, cashInterest: 9.5, housing: 19.47, inflation: 4.2 },
      { year: 1988, ukEquity: 4.62, govBonds: 7.03, cashInterest: 10.13, housing: 32.87, inflation: 4.9 },
      { year: 1989, ukEquity: 36.1, govBonds: 8.75, cashInterest: 13.75, housing: 7.37, inflation: 5.2 },
      { year: 1990, ukEquity: -9.7, govBonds: 7.64, cashInterest: 14.63, housing: -2.74, inflation: 7 },
      { year: 1991, ukEquity: 20.8, govBonds: 18.04, cashInterest: 11.42, housing: -0.8, inflation: 7.5 },
      { year: 1992, ukEquity: 20.5, govBonds: 19.12, cashInterest: 9.29, housing: -7.35, inflation: 4.3 },
      { year: 1993, ukEquity: 28.4, govBonds: 21.93, cashInterest: 5.8, housing: 1.53, inflation: 2.5 },
      { year: 1994, ukEquity: -5.8, govBonds: -8.97, cashInterest: 5.36, housing: 3.51, inflation: 2 },
      { year: 1995, ukEquity: 23.9, govBonds: 17.11, cashInterest: 6.57, housing: -0.29, inflation: 2.7 },
      { year: 1996, ukEquity: 16.7, govBonds: 6.86, cashInterest: 5.89, housing: 7.39, inflation: 2.5 },
      { year: 1997, ukEquity: 23.6, govBonds: 15.65, cashInterest: 6.57, housing: 7.88, inflation: 1.8 },
      { year: 1998, ukEquity: 13.8, govBonds: 20.51, cashInterest: 7.21, housing: 12.18, inflation: 1.6 },
      { year: 1999, ukEquity: 24.2, govBonds: -3.31, cashInterest: 5.34, housing: 13.85, inflation: 1.3 },
      { year: 2000, ukEquity: -5.9, govBonds: 9.8, cashInterest: 5.98, housing: 13.48, inflation: 0.8 },
      { year: 2001, ukEquity: -13.3, govBonds: 3.42, cashInterest: 5.08, housing: 4.64, inflation: 1.2 },
      { year: 2002, ukEquity: -22.7, govBonds: 10.1, cashInterest: 4, housing: 28.36, inflation: 1.3 },
      { year: 2003, ukEquity: 20.9, govBonds: 1.59, cashInterest: 3.69, housing: 8.29, inflation: 1.4 },
      { year: 2004, ukEquity: 12.8, govBonds: 6.76, cashInterest: 4.4, housing: 10.7, inflation: 1.3 },
      { year: 2005, ukEquity: 22, govBonds: 7.72, cashInterest: 4.65, housing: 6.29, inflation: 2.1 },
      { year: 2006, ukEquity: 16.8, govBonds: -0.44, cashInterest: 4.65, housing: 10.37, inflation: 2.3 },
      { year: 2007, ukEquity: 5.3, govBonds: 5.99, cashInterest: 5.52, housing: 7.0, inflation: 2.3 },
      { year: 2008, ukEquity: -29.9, govBonds: 13.79, cashInterest: 4.63, housing: -14.93, inflation: 3.6 },
      { year: 2009, ukEquity: 30.1, govBonds: -1.96, cashInterest: 0.63, housing: 4.43, inflation: 2.2 },
      { year: 2010, ukEquity: 14.5, govBonds: 8.26, cashInterest: 0.5, housing: 0.37, inflation: 3.3 },
      { year: 2011, ukEquity: -3.5, govBonds: 15.36, cashInterest: 0.5, housing: -0.98, inflation: 4.5 },
      { year: 2012, ukEquity: 12.3, govBonds: 3.89, cashInterest: 0.5, housing: 1.07, inflation: 2.8 },
      { year: 2013, ukEquity: 20.8, govBonds: -7.55, cashInterest: 0.5, housing: 5.41, inflation: 2.6 },
      { year: 2014, ukEquity: 1.2, govBonds: 13.18, cashInterest: 0.5, housing: 7.7, inflation: 1.5 },
      { year: 2015, ukEquity: 1, govBonds: 0.11, cashInterest: 0.5, housing: 6.91, inflation: 0 },
      { year: 2016, ukEquity: 16.8, govBonds: 8.3, cashInterest: 0.4, housing: 5.16, inflation: 0.7 },
      { year: 2017, ukEquity: 13.1, govBonds: 1.52, cashInterest: 0.25, housing: 4.56, inflation: 2.7 },
      { year: 2018, ukEquity: -9.5, govBonds: 0.58, cashInterest: 0.56, housing: 1.95, inflation: 2.5 },
      { year: 2019, ukEquity: 19.2, govBonds: 4.96, cashInterest: 0.75, housing: 0.9, inflation: 1.8 },
      { year: 2020, ukEquity: -9.8, govBonds: 6.79, cashInterest: 0.26, housing: 6.99, inflation: 0.9 },
      { year: 2021, ukEquity: 18.3, govBonds: -6.27, cashInterest: 0.1, housing: 7.33, inflation: 2.6 },
      { year: 2022, ukEquity: 0.3, govBonds: -19.89, cashInterest: 1.13, housing: 7.34, inflation: 9.1 },
      { year: 2023, ukEquity: 7.9, govBonds: 5.15, cashInterest: 4.5, housing: -2.66, inflation: 7.3 },
      { year: 2024, ukEquity: 9.5, govBonds: -2.89, cashInterest: 5.19, housing: 3.05, inflation: 2.5 },
      { year: 2025, ukEquity: 24, govBonds: 4.89, cashInterest: 4.38, housing: 1.44, inflation: 3.4 }
    ],

    stressScenarios: {
      baseline: {
        id: 'baseline',
        pillLabel: 'Baseline Market',
        name: 'Baseline Historical / Market Mix',
        description: 'Standard random block bootstrap or parametric sampling across US/UK/Global stocks, UK Gilts, UK Housing, Commodities & Crypto.',
        applyShock: (yearIdx, sample) => ({ ...sample })
      },
      stagflation70s: {
        id: 'stagflation70s',
        pillLabel: '🔥 1970s UK Stagflation',
        name: '1970s UK Stagflation Sequence',
        description: 'Replays the actual 1973–1977 UK stagflation shock (9.2%–24.2% UK inflation, -31.4% and -55.3% UK equity crashes, double-digit BoE rates, and gold surges) in years 1–5 of retirement.',
        applyShock: (yearIdx, sample) => {
          const shockYears = [
            { usEquity: -14.31, ukEquity: -31.36, globalEquity: -14.51, govBonds: -8.6, cashInterest: 10.11, housing: 23.95, gold: 73.0, silver: 60.3, platinum: 26.1, crypto: -45.0, inflation: 9.2 },
            { usEquity: -25.90, ukEquity: -55.33, globalEquity: -24.48, govBonds: -14.2, cashInterest: 11.90, housing: 4.52, gold: 66.1, silver: 37.4, platinum: 16.7, crypto: -60.0, inflation: 16.0 },
            { usEquity: 37.00, ukEquity: 136.32, globalEquity: 34.50, govBonds: 12.0, cashInterest: 10.77, housing: 10.58, gold: -24.8, silver: -6.6, platinum: -6.9, crypto: 35.0, inflation: 24.2 },
            { usEquity: 23.83, ukEquity: -3.87, globalEquity: 14.71, govBonds: 6.4, cashInterest: 11.88, housing: 8.16, gold: -4.1, silver: 4.2, platinum: -6.1, crypto: -12.0, inflation: 16.5 },
            { usEquity: -6.98, ukEquity: 41.17, globalEquity: 5.00, govBonds: 9.2, cashInterest: 8.21, housing: 7.71, gold: 22.6, silver: 9.2, platinum: 3.3, crypto: 20.0, inflation: 15.8 }
          ];
          if (yearIdx < shockYears.length) {
            return { ...sample, ...shockYears[yearIdx] };
          }
          return { ...sample };
        }
      },
      gfc2008: {
        id: 'gfc2008',
        pillLabel: '📉 2008 GFC + Low Rates',
        name: '2008 GFC + Low Rate Decade',
        description: 'Year 1–2 severe equity & UK housing crash (-36.6% US, -29.9% UK, -40.3% Global equities, -14.8% UK housing) followed by near-zero BoE base rates.',
        applyShock: (yearIdx, sample) => {
          if (yearIdx === 0) {
            return {
              ...sample,
              usEquity: -36.55,
              ukEquity: -29.9,
              globalEquity: -40.33,
              govBonds: 12.8,
              cashInterest: 4.63,
              housing: -14.75,
              gold: 4.3,
              silver: -26.9,
              platinum: 20.6,
              crypto: -65.0,
              inflation: 3.6
            };
          }
          if (yearIdx === 1) {
            return {
              ...sample,
              usEquity: -10.5,
              ukEquity: -8.5,
              globalEquity: -11.0,
              govBonds: -1.2,
              cashInterest: 0.63,
              housing: -5.5,
              inflation: 2.2
            };
          }
          if (yearIdx >= 2 && yearIdx <= 8) {
            return {
              ...sample,
              cashInterest: Math.min(sample.cashInterest, 0.50)
            };
          }
          return { ...sample };
        }
      },
      year1Crash: {
        id: 'year1Crash',
        pillLabel: '⚡ Multi-Asset & Gilt Shock',
        name: '2022-Style Multi-Asset & Gilt Shock',
        description: 'Simulates a simultaneous -18% US/Global equity drop, -23.8% UK Gilt crash, -64.4% crypto crash, and +9.1% UK inflation in Year 1.',
        applyShock: (yearIdx, sample) => {
          if (yearIdx === 0) {
            return {
              ...sample,
              usEquity: -18.04,
              ukEquity: -15.0,
              globalEquity: -17.73,
              govBonds: -23.8,
              cashInterest: 1.13,
              housing: -10.0,
              gold: 0.4,
              silver: 3.7,
              platinum: -11.7,
              crypto: -64.4,
              inflation: 9.1
            };
          }
          if (yearIdx === 1) {
            return { ...sample, inflation: Math.max(sample.inflation, 7.3) };
          }
          return { ...sample };
        }
      },
      prolongedInflation: {
        id: 'prolongedInflation',
        pillLabel: '📈 +3% Inflation Regime',
        name: 'Persistent High Inflation (+3% Drift)',
        description: 'Adds +3.0% structural UK CPI inflation pressure every year, depressing real gilt and equity returns.',
        applyShock: (yearIdx, sample) => ({
          ...sample,
          usEquity: sample.usEquity - 1.5,
          ukEquity: sample.ukEquity - 1.5,
          globalEquity: sample.globalEquity - 1.5,
          govBonds: sample.govBonds - 2.0,
          cashInterest: sample.cashInterest + 1.2,
          housing: sample.housing + 1.0,
          gold: sample.gold + 2.0,
          silver: sample.silver + 1.8,
          platinum: sample.platinum + 1.2,
          crypto: sample.crypto !== null && sample.crypto !== undefined ? sample.crypto - 2.5 : null,
          inflation: sample.inflation + 3.0
        })
      }
    }
  });
})();
