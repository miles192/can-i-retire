// Historical Macroeconomic & Market Dataset (1928 - 2025)
// Annual percentages:
// - equity: Global/US/UK blended real-world equity total return (%)
// - interest: Central bank base rate / 10Y sovereign bond yield (%)
// - property: Residential property annual price appreciation (%)
// - inflation: Consumer Price Index (CPI) annual inflation (%)

window.HISTORICAL_DATA_DEFAULT = [
  { year: 1928, equity: 37.8, interest: 4.1, property: 1.2, inflation: -1.2 },
  { year: 1929, equity: -8.4, interest: 4.8, property: -2.1, inflation: 0.6 },
  { year: 1930, equity: -24.9, interest: 3.3, property: -6.4, inflation: -6.4 },
  { year: 1931, equity: -43.3, interest: 3.6, property: -11.2, inflation: -9.3 },
  { year: 1932, equity: -8.2, interest: 3.7, property: -10.5, inflation: -10.3 },
  { year: 1933, equity: 53.9, interest: 3.3, property: -3.8, inflation: 0.8 },
  { year: 1934, equity: -1.4, interest: 3.1, property: 2.4, inflation: 1.5 },
  { year: 1935, equity: 47.6, interest: 2.8, property: 4.1, inflation: 3.0 },
  { year: 1936, equity: 33.9, interest: 2.7, property: 5.0, inflation: 1.4 },
  { year: 1937, equity: -35.0, interest: 2.7, property: 3.2, inflation: 2.9 },
  { year: 1938, equity: 31.1, interest: 2.6, property: 1.1, inflation: -2.8 },
  { year: 1939, equity: -0.4, interest: 2.4, property: 1.8, inflation: 0.0 },
  { year: 1940, equity: -9.8, interest: 2.2, property: 3.5, inflation: 0.7 },
  { year: 1941, equity: -11.6, interest: 2.0, property: 6.2, inflation: 9.9 },
  { year: 1942, equity: 20.3, interest: 2.5, property: 7.8, inflation: 9.0 },
  { year: 1943, equity: 25.9, interest: 2.5, property: 8.4, inflation: 3.0 },
  { year: 1944, equity: 19.7, interest: 2.5, property: 9.1, inflation: 2.3 },
  { year: 1945, equity: 36.4, interest: 2.4, property: 11.5, inflation: 2.2 },
  { year: 1946, equity: -8.1, interest: 2.2, property: 14.2, inflation: 18.1 },
  { year: 1947, equity: 5.7, interest: 2.3, property: 10.8, inflation: 8.8 },
  { year: 1948, equity: 5.5, interest: 2.4, property: 4.3, inflation: 3.0 },
  { year: 1949, equity: 18.8, interest: 2.3, property: 2.1, inflation: -2.1 },
  { year: 1950, equity: 31.7, interest: 2.3, property: 5.6, inflation: 5.9 },
  { year: 1951, equity: 24.0, interest: 2.6, property: 7.2, inflation: 6.0 },
  { year: 1952, equity: 18.4, interest: 2.7, property: 3.8, inflation: 0.8 },
  { year: 1953, equity: -1.0, interest: 2.9, property: 2.9, inflation: 0.7 },
  { year: 1954, equity: 52.6, interest: 2.6, property: 4.2, inflation: -0.7 },
  { year: 1955, equity: 31.6, interest: 2.9, property: 5.4, inflation: 0.4 },
  { year: 1956, equity: 6.6, interest: 3.2, property: 4.8, inflation: 3.0 },
  { year: 1957, equity: -10.8, interest: 3.6, property: 3.1, inflation: 2.9 },
  { year: 1958, equity: 43.4, interest: 3.4, property: 2.7, inflation: 1.8 },
  { year: 1959, equity: 12.0, interest: 4.1, property: 4.5, inflation: 1.7 },
  { year: 1960, equity: 0.5, interest: 4.1, property: 5.8, inflation: 1.4 },
  { year: 1961, equity: 26.9, interest: 3.9, property: 6.4, inflation: 0.7 },
  { year: 1962, equity: -8.7, interest: 4.0, property: 5.1, inflation: 1.3 },
  { year: 1963, equity: 22.8, interest: 4.0, property: 6.8, inflation: 1.6 },
  { year: 1964, equity: 16.5, interest: 4.2, property: 7.9, inflation: 1.0 },
  { year: 1965, equity: 12.5, interest: 4.3, property: 6.2, inflation: 1.9 },
  { year: 1966, equity: -10.1, interest: 4.9, property: 4.9, inflation: 3.5 },
  { year: 1967, equity: 24.0, interest: 5.1, property: 6.5, inflation: 3.0 },
  { year: 1968, equity: 11.1, interest: 5.6, property: 8.2, inflation: 4.7 },
  { year: 1969, equity: -8.5, interest: 6.7, property: 7.4, inflation: 6.2 },
  { year: 1970, equity: 4.0, interest: 7.4, property: 6.9, inflation: 5.6 },
  { year: 1971, equity: 14.3, interest: 6.2, property: 12.4, inflation: 3.3 },
  { year: 1972, equity: 19.0, interest: 6.2, property: 24.8, inflation: 3.4 },
  { year: 1973, equity: -14.7, interest: 6.8, property: 18.2, inflation: 8.7 },
  { year: 1974, equity: -26.5, interest: 7.6, property: 3.5, inflation: 12.3 },
  { year: 1975, equity: 37.2, interest: 8.0, property: 8.1, inflation: 6.9 },
  { year: 1976, equity: 23.8, interest: 7.6, property: 9.4, inflation: 4.9 },
  { year: 1977, equity: -7.2, interest: 7.4, property: 8.8, inflation: 6.7 },
  { year: 1978, equity: 6.6, interest: 8.4, property: 19.5, inflation: 9.0 },
  { year: 1979, equity: 18.4, interest: 9.4, property: 23.1, inflation: 13.3 },
  { year: 1980, equity: 32.4, interest: 11.5, property: 14.2, inflation: 12.5 },
  { year: 1981, equity: -4.9, interest: 13.9, property: 4.6, inflation: 8.9 },
  { year: 1982, equity: 21.4, interest: 13.0, property: 3.2, inflation: 3.8 },
  { year: 1983, equity: 22.5, interest: 11.1, property: 10.4, inflation: 3.8 },
  { year: 1984, equity: 6.3, interest: 12.4, property: 8.9, inflation: 3.9 },
  { year: 1985, equity: 32.2, interest: 10.6, property: 9.2, inflation: 3.8 },
  { year: 1986, equity: 18.5, interest: 7.7, property: 13.8, inflation: 1.1 },
  { year: 1987, equity: 5.2, interest: 8.4, property: 16.4, inflation: 4.4 },
  { year: 1988, equity: 16.8, interest: 8.8, property: 22.6, inflation: 4.4 },
  { year: 1989, equity: 31.5, interest: 8.5, property: 11.2, inflation: 4.6 },
  { year: 1990, equity: -3.2, interest: 8.6, property: -2.4, inflation: 6.1 },
  { year: 1991, equity: 30.6, interest: 7.9, property: -1.8, inflation: 3.1 },
  { year: 1992, equity: 7.7, interest: 7.0, property: -3.5, inflation: 2.9 },
  { year: 1993, equity: 10.0, interest: 5.9, property: 1.2, inflation: 2.7 },
  { year: 1994, equity: 1.3, interest: 7.1, property: 2.8, inflation: 2.7 },
  { year: 1995, equity: 37.4, interest: 6.6, property: 1.9, inflation: 2.5 },
  { year: 1996, equity: 23.1, interest: 6.4, property: 6.5, inflation: 3.3 },
  { year: 1997, equity: 33.4, interest: 6.4, property: 9.8, inflation: 1.7 },
  { year: 1998, equity: 28.6, interest: 5.3, property: 10.4, inflation: 1.6 },
  { year: 1999, equity: 21.0, interest: 5.6, property: 12.6, inflation: 2.7 },
  { year: 2000, equity: -9.1, interest: 6.0, property: 13.1, inflation: 3.4 },
  { year: 2001, equity: -11.9, interest: 5.0, property: 10.2, inflation: 1.6 },
  { year: 2002, equity: -22.1, interest: 4.6, property: 18.5, inflation: 2.4 },
  { year: 2003, equity: 28.7, interest: 4.0, property: 14.2, inflation: 1.9 },
  { year: 2004, equity: 10.9, interest: 4.3, property: 11.8, inflation: 3.3 },
  { year: 2005, equity: 4.9, interest: 4.3, property: 6.4, inflation: 3.4 },
  { year: 2006, equity: 15.8, interest: 4.8, property: 8.1, inflation: 2.5 },
  { year: 2007, equity: 5.5, interest: 4.6, property: 6.9, inflation: 4.1 },
  { year: 2008, equity: -37.0, interest: 3.7, property: -14.8, inflation: 0.1 },
  { year: 2009, equity: 26.5, interest: 3.3, property: -2.1, inflation: 2.7 },
  { year: 2010, equity: 15.1, interest: 3.2, property: 5.4, inflation: 1.5 },
  { year: 2011, equity: 2.1, interest: 2.8, property: -1.2, inflation: 3.0 },
  { year: 2012, equity: 16.0, interest: 1.8, property: 2.9, inflation: 1.7 },
  { year: 2013, equity: 32.4, interest: 2.4, property: 6.8, inflation: 1.5 },
  { year: 2014, equity: 13.7, interest: 2.5, property: 8.5, inflation: 0.8 },
  { year: 2015, equity: 1.4, interest: 2.1, property: 6.2, inflation: 0.7 },
  { year: 2016, equity: 12.0, interest: 1.8, property: 5.8, inflation: 2.1 },
  { year: 2017, equity: 21.8, interest: 2.3, property: 4.9, inflation: 2.1 },
  { year: 2018, equity: -4.4, interest: 2.9, property: 3.1, inflation: 1.9 },
  { year: 2019, equity: 31.5, interest: 2.1, property: 2.4, inflation: 2.3 },
  { year: 2020, equity: 18.4, interest: 0.9, property: 7.6, inflation: 1.4 },
  { year: 2021, equity: 28.7, interest: 1.5, property: 10.8, inflation: 7.0 },
  { year: 2022, equity: -18.1, interest: 3.0, property: 4.2, inflation: 6.5 },
  { year: 2023, equity: 26.3, interest: 4.0, property: -1.4, inflation: 3.4 },
  { year: 2024, equity: 24.2, interest: 4.3, property: 3.8, inflation: 2.9 },
  { year: 2025, equity: 11.5, interest: 4.1, property: 3.5, inflation: 2.6 }
];

window.STRESS_SCENARIOS = {
  baseline: {
    id: 'baseline',
    name: 'Baseline Historical / Market Mix',
    description: 'Standard random block bootstrap or parametric sampling with no artificial early-retirement shock.',
    applyShock: (yearIdx, sample) => ({ ...sample })
  },
  stagflation70s: {
    id: 'stagflation70s',
    name: '1970s Stagflation Sequence',
    description: 'Forces high inflation (9%–13%) and negative real equity returns in the first 5 years of retirement.',
    applyShock: (yearIdx, sample) => {
      const shockYears = [
        { equity: -14.7, interest: 6.8, property: 4.2, inflation: 8.7 },
        { equity: -26.5, interest: 7.6, property: -2.5, inflation: 12.3 },
        { equity: 12.2, interest: 8.0, property: 3.1, inflation: 11.2 },
        { equity: -7.2, interest: 8.4, property: 4.0, inflation: 9.5 },
        { equity: 6.6, interest: 9.4, property: 6.5, inflation: 11.8 }
      ];
      if (yearIdx < shockYears.length) {
        return {
          equity: shockYears[yearIdx].equity + (sample.equity * 0.15),
          interest: shockYears[yearIdx].interest,
          property: shockYears[yearIdx].property,
          inflation: shockYears[yearIdx].inflation
        };
      }
      return { ...sample };
    }
  },
  gfc2008: {
    id: 'gfc2008',
    name: '2008 GFC + Low Rate Decade',
    description: 'Year 1–2 severe equity & property crash (-37% equity, -15% property) followed by compressed interest yields.',
    applyShock: (yearIdx, sample) => {
      if (yearIdx === 0) {
        return { equity: -37.0, interest: 2.0, property: -14.8, inflation: 3.2 };
      }
      if (yearIdx === 1) {
        return { equity: -12.5, interest: 1.2, property: -6.5, inflation: 2.4 };
      }
      if (yearIdx >= 2 && yearIdx <= 8) {
        return {
          ...sample,
          interest: Math.min(sample.interest, 1.8)
        };
      }
      return { ...sample };
    }
  },
  year1Crash: {
    id: 'year1Crash',
    name: 'Immediate Market & Property Crash',
    description: 'Simulates a sudden -35% equity drop, -20% property drop, and +6.5% inflation spike in Year 1 of retirement.',
    applyShock: (yearIdx, sample) => {
      if (yearIdx === 0) {
        return { equity: -35.0, interest: 3.2, property: -20.0, inflation: 6.5 };
      }
      if (yearIdx === 1) {
        return { ...sample, inflation: Math.max(sample.inflation, 5.0) };
      }
      return { ...sample };
    }
  },
  prolongedInflation: {
    id: 'prolongedInflation',
    name: 'Persistent High Inflation (+3% Drift)',
    description: 'Adds +3.0% structural inflation pressure every year and reduces real bond/cash returns.',
    applyShock: (yearIdx, sample) => ({
      equity: sample.equity - 1.5,
      interest: sample.interest + 1.2,
      property: sample.property + 1.0,
      inflation: sample.inflation + 3.0
    })
  }
};
