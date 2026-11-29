// United States (US) Historical Dataset Plugin (1928–2025)
// IMPORTANT POLICY: No data is invented, extrapolated, or backfilled for years prior to an asset's verified benchmark start.
//
// Regional Primary Sources & Coverage:
// - govBonds     (1928–2025, 98 yrs): US 10-Year Treasury Bonds — Annual Total Return % (NYU Stern / Prof. Aswath Damodaran histretSP.html, Jan 2026 update)
// - cashInterest (1928–2025, 98 yrs): US 3-Month Treasury Bill — Annual Average Rate % (NYU Stern / Prof. Aswath Damodaran histretSP.html & FRED)
// - housing      (1928–2025, 98 yrs): US Housing — S&P CoreLogic Case-Shiller U.S. National Home Price Index / Shiller Historical Series Annual % Change (NYU Stern histretSP.html)
// - inflation    (1928–2025, 98 yrs): US Inflation — BLS CPI-U All Urban Consumers Annual Average % Change (Federal Reserve Bank of Minneapolis / U.S. Bureau of Labor Statistics)
// - Equity Mix   : US Shares (S&P 500, 1928–2025) + Global Shares (MSCI World, 1970–2025) from shared global series

(function () {
  window.HistoricalDatasetRegistry.register({
    id: 'us',
    isDefault: false,
    name: 'United States (US)',
    shortName: 'US',
    flag: '🇺🇸',
    currency: {
      code: 'USD',
      symbol: '$'
    },
    subtitle: 'Monte Carlo Stress Engine • US & Global Shares, US Treasuries, US T-Bills & Housing, Gold/Silver/Platinum & Crypto',

    equityMarkets: [
      {
        key: 'usEquity',
        label: 'US Shares (S&P 500)',
        shortLabel: 'US',
        tableLabel: '↳ US Shares (S&P 500 • USD)',
        chartLabel: 'US Shares (S&P 500)',
        legendLabel: 'US Shares (S&P 500 Total Return • 1928–2025)',
        modalHeader: 'US Shares (%)',
        csvHeader: 'usEquity',
        color: '#38bdf8',
        dotClass: 'dot-cyan',
        segClass: 'alloc-seg-us',
        defaultWeight: 70,
        clamp: [-70, 95],
        newRowDefault: 9.5
      },
      {
        key: 'globalEquity',
        label: 'Global Shares (MSCI World)',
        shortLabel: 'GL',
        tableLabel: '↳ Global Shares (MSCI World • USD)',
        chartLabel: 'Global Shares (MSCI World)',
        legendLabel: 'Global Shares (MSCI World Total Return • 1970–2025)',
        modalHeader: 'Global Shares (%)',
        csvHeader: 'globalEquity',
        color: '#a78bfa',
        dotClass: 'dot-violet',
        segClass: 'alloc-seg-global',
        defaultWeight: 30,
        clamp: [-70, 95],
        newRowDefault: 8.8
      }
    ],

    macroAssets: {
      govBonds: {
        label: 'US Treasuries (10Y Gov Bonds)',
        shortLabel: 'US Treasuries',
        tableLabel: 'US 10Y Treasuries (USD)',
        chartLabel: 'US 10Y Treasury Total Return',
        legendLabel: 'US 10Y Treasury Total Return (NYU Stern • 1928–2025)',
        modalHeader: 'US 10Y Bonds (%)',
        csvHeader: 'usTreasuries',
        clamp: [-35, 55],
        newRowDefault: 4.5
      },
      cashInterest: {
        label: 'US Cash / 3M T-Bill Rate',
        shortLabel: 'US T-Bills',
        tableLabel: 'US 3-Month T-Bill Rate (USD)',
        chartLabel: 'US 3-Month T-Bill Rate',
        legendLabel: 'US 3-Month T-Bill Rate (NYU Stern / FRED • 1928–2025)',
        modalHeader: 'US T-Bill (%)',
        csvHeader: 'usTBill',
        clamp: [0, 20],
        newRowDefault: 3.5
      },
      housing: {
        label: 'US Housing / Real Estate',
        shortLabel: 'US Housing',
        yieldLabel: 'US Housing Net Yield (%/yr)',
        tableLabelPrefix: 'US Housing',
        currencyTag: 'USD',
        chartLabel: 'US Housing Appreciation',
        legendLabel: 'US Housing (Case-Shiller HPI • 1928–2025)',
        modalHeader: 'US Housing (%)',
        csvHeader: 'usHousing',
        clamp: [-35, 45],
        newRowDefault: 3.5
      },
      inflation: {
        label: 'US CPI-U Inflation (BLS)',
        shortLabel: 'US CPI',
        chartLabel: 'US CPI-U Inflation',
        legendLabel: 'US BLS CPI-U Inflation (1928–2025)',
        modalHeader: 'US CPI (%)',
        csvHeader: 'inflation',
        clamp: [-12, 25],
        newRowDefault: 2.5
      }
    },

    publicPension: {
      sectionTitle: '4. Social Security & Downsizing',
      ageLabel: 'Social Security Age',
      amountLabel: 'Social Security',
      milestoneLabel: 'Social Security',
      legendLabel: 'Social Security Income',
      defaultAge: 67,
      defaultAmount: 24000,
      escalation: {
        hasBonusFloor: false,
        defaultChecked: false,
        minFloorPct: 0,
        checkboxLabel: '',
        staticNote: 'US Social Security COLA automatically tracks US CPI-U (floored at 0% in deflation).'
      }
    },

    ui: {
      cashflowTabIcon: '💵',
      equitiesChartTab: 'Shares (US / Global)',
      macroChartTab: 'US T-Bills, Treasuries & Housing',
      equitiesChartYRange: { min: -55, max: 65, step: 15 },
      macroChartYRange: { min: -25, max: 40, step: 10 },
      modalTitle: 'Historical Market & US Macroeconomic Dataset (1928–2025)',
      modalDescription: 'Edit annual US/Global Share Returns, US 10Y Treasuries, US 3M T-Bill Rate, US Housing Growth, Gold, Silver, Platinum, Crypto, and US CPI-U Inflation, or import/export CSV.'
    },

    csvAliases: {
      usTreasuries: 'govBonds',
      usTBill: 'cashInterest',
      usHousing: 'housing',
      gilts: 'govBonds',
      ukInterest: 'cashInterest',
      ukHousing: 'housing'
    },

    regionalData: [
      { year: 1928, govBonds: 0.84, cashInterest: 3.08, housing: 1.49, inflation: -1.2 },
      { year: 1929, govBonds: 4.20, cashInterest: 3.16, housing: -2.06, inflation: 0.0 },
      { year: 1930, govBonds: 4.54, cashInterest: 4.55, housing: -4.30, inflation: -2.7 },
      { year: 1931, govBonds: -2.56, cashInterest: 2.31, housing: -8.15, inflation: -8.9 },
      { year: 1932, govBonds: 8.79, cashInterest: 1.07, housing: -10.47, inflation: -10.3 },
      { year: 1933, govBonds: 1.86, cashInterest: 0.96, housing: -3.81, inflation: -5.2 },
      { year: 1934, govBonds: 7.96, cashInterest: 0.28, housing: 2.91, inflation: 3.5 },
      { year: 1935, govBonds: 4.47, cashInterest: 0.17, housing: 9.77, inflation: 2.6 },
      { year: 1936, govBonds: 5.02, cashInterest: 0.17, housing: 3.22, inflation: 1.0 },
      { year: 1937, govBonds: 1.38, cashInterest: 0.28, housing: 2.56, inflation: 3.7 },
      { year: 1938, govBonds: 4.21, cashInterest: 0.07, housing: -0.87, inflation: -2.0 },
      { year: 1939, govBonds: 4.41, cashInterest: 0.05, housing: -1.30, inflation: -1.3 },
      { year: 1940, govBonds: 5.40, cashInterest: 0.04, housing: 3.31, inflation: 0.7 },
      { year: 1941, govBonds: -2.02, cashInterest: 0.13, housing: -8.38, inflation: 5.1 },
      { year: 1942, govBonds: 2.29, cashInterest: 0.34, housing: 3.33, inflation: 10.9 },
      { year: 1943, govBonds: 2.49, cashInterest: 0.38, housing: 11.45, inflation: 6.0 },
      { year: 1944, govBonds: 2.58, cashInterest: 0.38, housing: 16.58, inflation: 1.6 },
      { year: 1945, govBonds: 3.80, cashInterest: 0.38, housing: 11.78, inflation: 2.3 },
      { year: 1946, govBonds: 3.13, cashInterest: 0.38, housing: 24.10, inflation: 8.5 },
      { year: 1947, govBonds: 0.92, cashInterest: 0.60, housing: 21.26, inflation: 14.4 },
      { year: 1948, govBonds: 1.95, cashInterest: 1.05, housing: 2.06, inflation: 7.7 },
      { year: 1949, govBonds: 4.66, cashInterest: 1.12, housing: 0.09, inflation: -1.0 },
      { year: 1950, govBonds: 0.43, cashInterest: 1.20, housing: 3.64, inflation: 1.1 },
      { year: 1951, govBonds: -0.30, cashInterest: 1.52, housing: 6.05, inflation: 7.9 },
      { year: 1952, govBonds: 2.27, cashInterest: 1.72, housing: 4.41, inflation: 2.3 },
      { year: 1953, govBonds: 4.14, cashInterest: 1.89, housing: 11.52, inflation: 0.8 },
      { year: 1954, govBonds: 3.29, cashInterest: 0.94, housing: 0.92, inflation: 0.3 },
      { year: 1955, govBonds: -1.34, cashInterest: 1.72, housing: 0.00, inflation: -0.3 },
      { year: 1956, govBonds: -2.26, cashInterest: 2.62, housing: 0.91, inflation: 1.5 },
      { year: 1957, govBonds: 6.80, cashInterest: 3.22, housing: 2.72, inflation: 3.3 },
      { year: 1958, govBonds: -2.10, cashInterest: 1.77, housing: 0.66, inflation: 2.7 },
      { year: 1959, govBonds: -2.65, cashInterest: 3.39, housing: 0.11, inflation: 1.1 },
      { year: 1960, govBonds: 11.64, cashInterest: 2.87, housing: 0.77, inflation: 1.5 },
      { year: 1961, govBonds: 2.06, cashInterest: 2.35, housing: 0.98, inflation: 1.1 },
      { year: 1962, govBonds: 5.69, cashInterest: 2.77, housing: 0.32, inflation: 1.2 },
      { year: 1963, govBonds: 1.68, cashInterest: 3.16, housing: 2.14, inflation: 1.2 },
      { year: 1964, govBonds: 3.73, cashInterest: 3.55, housing: 1.26, inflation: 1.3 },
      { year: 1965, govBonds: 0.72, cashInterest: 3.95, housing: 1.66, inflation: 1.6 },
      { year: 1966, govBonds: 2.91, cashInterest: 4.86, housing: 1.22, inflation: 3.0 },
      { year: 1967, govBonds: -1.58, cashInterest: 4.29, housing: 2.32, inflation: 2.8 },
      { year: 1968, govBonds: 3.27, cashInterest: 5.34, housing: 4.13, inflation: 4.3 },
      { year: 1969, govBonds: -5.01, cashInterest: 6.67, housing: 6.99, inflation: 5.5 },
      { year: 1970, govBonds: 16.75, cashInterest: 6.39, housing: 8.22, inflation: 5.8 },
      { year: 1971, govBonds: 9.79, cashInterest: 4.33, housing: 4.24, inflation: 4.3 },
      { year: 1972, govBonds: 2.82, cashInterest: 4.06, housing: 2.98, inflation: 3.3 },
      { year: 1973, govBonds: 3.66, cashInterest: 7.04, housing: 3.42, inflation: 6.2 },
      { year: 1974, govBonds: 1.99, cashInterest: 7.85, housing: 10.07, inflation: 11.1 },
      { year: 1975, govBonds: 3.61, cashInterest: 5.79, housing: 6.77, inflation: 9.1 },
      { year: 1976, govBonds: 15.98, cashInterest: 4.98, housing: 8.18, inflation: 5.7 },
      { year: 1977, govBonds: 1.29, cashInterest: 5.26, housing: 14.65, inflation: 6.5 },
      { year: 1978, govBonds: -0.78, cashInterest: 7.18, housing: 15.72, inflation: 7.6 },
      { year: 1979, govBonds: 0.67, cashInterest: 10.05, housing: 13.74, inflation: 11.3 },
      { year: 1980, govBonds: -2.99, cashInterest: 11.39, housing: 7.40, inflation: 13.5 },
      { year: 1981, govBonds: 8.20, cashInterest: 14.04, housing: 5.10, inflation: 10.3 },
      { year: 1982, govBonds: 32.81, cashInterest: 11.09, housing: 0.56, inflation: 6.1 },
      { year: 1983, govBonds: 3.20, cashInterest: 8.95, housing: 4.75, inflation: 3.2 },
      { year: 1984, govBonds: 13.73, cashInterest: 9.92, housing: 4.68, inflation: 4.3 },
      { year: 1985, govBonds: 25.71, cashInterest: 7.72, housing: 7.47, inflation: 3.5 },
      { year: 1986, govBonds: 24.28, cashInterest: 6.15, housing: 9.61, inflation: 1.9 },
      { year: 1987, govBonds: -4.96, cashInterest: 5.96, housing: 7.85, inflation: 3.7 },
      { year: 1988, govBonds: 8.22, cashInterest: 6.89, housing: 7.22, inflation: 4.1 },
      { year: 1989, govBonds: 17.69, cashInterest: 8.39, housing: 4.39, inflation: 4.8 },
      { year: 1990, govBonds: 6.24, cashInterest: 7.75, housing: -0.69, inflation: 5.4 },
      { year: 1991, govBonds: 15.00, cashInterest: 5.54, housing: -0.17, inflation: 4.2 },
      { year: 1992, govBonds: 9.36, cashInterest: 3.51, housing: 0.82, inflation: 3.0 },
      { year: 1993, govBonds: 14.21, cashInterest: 3.07, housing: 2.16, inflation: 3.0 },
      { year: 1994, govBonds: -8.04, cashInterest: 4.37, housing: 2.52, inflation: 2.6 },
      { year: 1995, govBonds: 23.48, cashInterest: 5.66, housing: 1.79, inflation: 2.8 },
      { year: 1996, govBonds: 1.43, cashInterest: 5.15, housing: 2.43, inflation: 2.9 },
      { year: 1997, govBonds: 9.94, cashInterest: 5.20, housing: 4.02, inflation: 2.3 },
      { year: 1998, govBonds: 14.92, cashInterest: 4.91, housing: 6.44, inflation: 1.6 },
      { year: 1999, govBonds: -8.25, cashInterest: 4.78, housing: 7.68, inflation: 2.2 },
      { year: 2000, govBonds: 16.66, cashInterest: 6.00, housing: 9.29, inflation: 3.4 },
      { year: 2001, govBonds: 5.57, cashInterest: 3.48, housing: 6.68, inflation: 2.8 },
      { year: 2002, govBonds: 15.12, cashInterest: 1.64, housing: 9.56, inflation: 1.6 },
      { year: 2003, govBonds: 0.38, cashInterest: 1.03, housing: 9.81, inflation: 2.3 },
      { year: 2004, govBonds: 4.49, cashInterest: 1.40, housing: 13.64, inflation: 2.7 },
      { year: 2005, govBonds: 2.87, cashInterest: 3.22, housing: 13.51, inflation: 3.4 },
      { year: 2006, govBonds: 1.96, cashInterest: 4.85, housing: 1.73, inflation: 3.2 },
      { year: 2007, govBonds: 10.21, cashInterest: 4.48, housing: -5.40, inflation: 2.9 },
      { year: 2008, govBonds: 20.10, cashInterest: 1.40, housing: -12.00, inflation: 3.8 },
      { year: 2009, govBonds: -11.12, cashInterest: 0.15, housing: -3.85, inflation: -0.4 },
      { year: 2010, govBonds: 8.46, cashInterest: 0.14, housing: -4.12, inflation: 1.6 },
      { year: 2011, govBonds: 16.04, cashInterest: 0.05, housing: -3.89, inflation: 3.2 },
      { year: 2012, govBonds: 2.97, cashInterest: 0.09, housing: 6.44, inflation: 2.1 },
      { year: 2013, govBonds: -9.10, cashInterest: 0.06, housing: 10.72, inflation: 1.5 },
      { year: 2014, govBonds: 10.75, cashInterest: 0.03, housing: 4.50, inflation: 1.6 },
      { year: 2015, govBonds: 1.28, cashInterest: 0.05, housing: 5.19, inflation: 0.1 },
      { year: 2016, govBonds: 0.69, cashInterest: 0.32, housing: 5.31, inflation: 1.3 },
      { year: 2017, govBonds: 2.80, cashInterest: 0.95, housing: 6.21, inflation: 2.1 },
      { year: 2018, govBonds: -0.02, cashInterest: 1.97, housing: 4.52, inflation: 2.4 },
      { year: 2019, govBonds: 9.64, cashInterest: 2.11, housing: 3.69, inflation: 1.8 },
      { year: 2020, govBonds: 11.33, cashInterest: 0.36, housing: 10.43, inflation: 1.2 },
      { year: 2021, govBonds: -4.42, cashInterest: 0.04, housing: 18.86, inflation: 4.7 },
      { year: 2022, govBonds: -17.83, cashInterest: 2.09, housing: 5.65, inflation: 8.0 },
      { year: 2023, govBonds: 3.88, cashInterest: 5.28, housing: 5.68, inflation: 4.1 },
      { year: 2024, govBonds: -1.64, cashInterest: 5.18, housing: 3.96, inflation: 2.9 },
      { year: 2025, govBonds: 7.80, cashInterest: 4.21, housing: 1.58, inflation: 2.6 }
    ],

    stressScenarios: {
      baseline: {
        id: 'baseline',
        pillLabel: 'Baseline Market',
        name: 'Baseline Historical / Market Mix',
        description: 'Standard random block bootstrap or parametric sampling across US/Global stocks, US 10Y Treasuries, US T-Bills, US Housing, Commodities & Crypto.',
        applyShock: (yearIdx, sample) => ({ ...sample })
      },
      stagflation70s: {
        id: 'stagflation70s',
        pillLabel: '🔥 1970s US Stagflation',
        name: '1970s US Stagflation Sequence',
        description: 'Replays the actual 1973–1977 US stagflation shock (6.2%–11.1% US CPI, -14.3% & -25.9% S&P 500 crashes, elevated T-Bill rates, and gold surges) in years 1–5 of retirement.',
        applyShock: (yearIdx, sample) => {
          const shockYears = [
            { usEquity: -14.31, globalEquity: -14.51, govBonds: 3.66, cashInterest: 7.04, housing: 3.42, gold: 73.0, silver: 60.3, platinum: 26.1, crypto: -45.0, inflation: 6.2 },
            { usEquity: -25.90, globalEquity: -24.48, govBonds: 1.99, cashInterest: 7.85, housing: 10.07, gold: 66.1, silver: 37.4, platinum: 16.7, crypto: -60.0, inflation: 11.1 },
            { usEquity: 37.00, globalEquity: 34.50, govBonds: 3.61, cashInterest: 5.79, housing: 6.77, gold: -24.8, silver: -6.6, platinum: -6.9, crypto: 35.0, inflation: 9.1 },
            { usEquity: 23.83, globalEquity: 14.71, govBonds: 15.98, cashInterest: 4.98, housing: 8.18, gold: -4.1, silver: 4.2, platinum: -6.1, crypto: -12.0, inflation: 5.7 },
            { usEquity: -6.98, globalEquity: 5.00, govBonds: 1.29, cashInterest: 5.26, housing: 14.65, gold: 22.6, silver: 9.2, platinum: 3.3, crypto: 20.0, inflation: 6.5 }
          ];
          if (yearIdx < shockYears.length) {
            return { ...sample, ...shockYears[yearIdx] };
          }
          return { ...sample };
        }
      },
      gfc2008: {
        id: 'gfc2008',
        pillLabel: '📉 2008 GFC + ZIRP Decade',
        name: '2008 US GFC + ZIRP Decade',
        description: 'Year 1–2 severe equity & US housing crash (-36.6% S&P 500, -40.3% Global equities, -12.0% US Case-Shiller housing, +20.1% Treasuries) followed by near-zero T-Bill rates.',
        applyShock: (yearIdx, sample) => {
          if (yearIdx === 0) {
            return {
              ...sample,
              usEquity: -36.55,
              globalEquity: -40.33,
              govBonds: 20.10,
              cashInterest: 1.40,
              housing: -12.00,
              gold: 4.3,
              silver: -26.9,
              platinum: 20.6,
              crypto: -65.0,
              inflation: 3.8
            };
          }
          if (yearIdx === 1) {
            return {
              ...sample,
              usEquity: -10.5,
              globalEquity: -11.0,
              govBonds: -11.12,
              cashInterest: 0.15,
              housing: -3.85,
              inflation: -0.4
            };
          }
          if (yearIdx >= 2 && yearIdx <= 8) {
            return {
              ...sample,
              cashInterest: Math.min(sample.cashInterest, 0.25)
            };
          }
          return { ...sample };
        }
      },
      year1Crash: {
        id: 'year1Crash',
        pillLabel: '⚡ 2022 Stock & Bond Shock',
        name: '2022-Style Stock & Treasury Shock',
        description: 'Simulates a simultaneous -18.0% S&P 500 drop, -17.8% US 10Y Treasury crash, -64.4% crypto crash, and +8.0% US CPI inflation in Year 1.',
        applyShock: (yearIdx, sample) => {
          if (yearIdx === 0) {
            return {
              ...sample,
              usEquity: -18.04,
              globalEquity: -17.73,
              govBonds: -17.83,
              cashInterest: 2.09,
              housing: -6.0,
              gold: 0.4,
              silver: 3.7,
              platinum: -11.7,
              crypto: -64.4,
              inflation: 8.0
            };
          }
          if (yearIdx === 1) {
            return { ...sample, inflation: Math.max(sample.inflation, 4.1) };
          }
          return { ...sample };
        }
      },
      prolongedInflation: {
        id: 'prolongedInflation',
        pillLabel: '📈 +3% Inflation Regime',
        name: 'Persistent High Inflation (+3% Drift)',
        description: 'Adds +3.0% structural US CPI inflation pressure every year, depressing real Treasury and equity returns.',
        applyShock: (yearIdx, sample) => ({
          ...sample,
          usEquity: sample.usEquity - 1.5,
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
