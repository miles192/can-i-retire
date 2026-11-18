// Historical Macroeconomic & Multi-Asset Market Dataset (1928 - 2025)
// Annual percentages (%):
// - usEquity:     US Equities (S&P 500 total return %)
// - ukEquity:     UK Equities (FTSE All-Share / UK equity total return %)
// - globalEquity: Global Equities (MSCI World / Global developed total return %)
// - gilts:        UK Government Bonds / 10Y-15Y Gilts total return (%)
// - ukInterest:   UK Bank of England Base Rate / Short-Term Cash Rate (%)
// - ukHousing:    UK Residential House Price Annual Appreciation (%)
// - gold:         Gold Bullion Annual Price Return (%)
// - silver:       Silver Bullion Annual Price Return (%)
// - platinum:     Platinum Annual Price Return (%)
// - crypto:       Cryptocurrency / Bitcoin Annual Return (%). Null for 1928-2009 (prior to Bitcoin exchange trading in 2010).
// - inflation:    UK Consumer Price Index (CPI / RPI historical series) Annual Inflation (%)

window.HISTORICAL_DATA_DEFAULT = [
  { year: 1928, usEquity: 43.8, ukEquity: 18.2, globalEquity: 31.4, gilts: 5.2, ukInterest: 4.5, ukHousing: 1.0, gold: 0.0, silver: 1.8, platinum: -4.2, crypto: null, inflation: -0.6 },
  { year: 1929, usEquity: -8.4, ukEquity: -6.5, globalEquity: -7.8, gilts: 1.4, ukInterest: 5.5, ukHousing: -1.5, gold: 0.0, silver: -8.9, platinum: -11.5, crypto: null, inflation: -1.2 },
  { year: 1930, usEquity: -24.9, ukEquity: -12.4, globalEquity: -19.2, gilts: 9.8, ukInterest: 3.0, ukHousing: -2.2, gold: 0.0, silver: -28.4, platinum: -31.0, crypto: null, inflation: -2.8 },
  { year: 1931, usEquity: -43.3, ukEquity: -18.6, globalEquity: -32.0, gilts: -3.5, ukInterest: 6.0, ukHousing: -4.1, gold: 18.5, silver: -24.0, platinum: -19.5, crypto: null, inflation: -4.3 },
  { year: 1932, usEquity: -8.2, ukEquity: 29.4, globalEquity: 8.5, gilts: 26.8, ukInterest: 2.0, ukHousing: -3.0, gold: 2.4, silver: -3.2, platinum: -6.8, crypto: null, inflation: -2.5 },
  { year: 1933, usEquity: 53.9, ukEquity: 26.1, globalEquity: 41.2, gilts: 5.9, ukInterest: 2.0, ukHousing: 1.8, gold: 26.2, silver: 55.4, platinum: 32.0, crypto: null, inflation: -2.1 },
  { year: 1934, usEquity: -1.4, ukEquity: 21.8, globalEquity: 9.4, gilts: 14.2, ukInterest: 2.0, ukHousing: 3.2, gold: 34.8, silver: 36.1, platinum: 12.4, crypto: null, inflation: 0.7 },
  { year: 1935, usEquity: 47.6, ukEquity: 14.2, globalEquity: 32.5, gilts: 0.8, ukInterest: 2.0, ukHousing: 4.0, gold: 0.5, silver: 34.0, platinum: 5.2, crypto: null, inflation: 0.7 },
  { year: 1936, usEquity: 33.9, ukEquity: 19.5, globalEquity: 27.4, gilts: 1.9, ukInterest: 2.0, ukHousing: 4.5, gold: -0.8, silver: -30.2, platinum: 28.6, crypto: null, inflation: 2.7 },
  { year: 1937, usEquity: -35.0, ukEquity: -13.2, globalEquity: -25.1, gilts: -2.1, ukInterest: 2.0, ukHousing: 2.8, gold: 0.2, silver: -0.6, platinum: -14.0, crypto: null, inflation: 4.9 },
  { year: 1938, usEquity: 31.1, ukEquity: -9.4, globalEquity: 12.8, gilts: -1.5, ukInterest: 2.0, ukHousing: 1.4, gold: 5.1, silver: -3.4, platinum: -16.2, crypto: null, inflation: 1.3 },
  { year: 1939, usEquity: -0.4, ukEquity: 2.1, globalEquity: 0.6, gilts: -1.8, ukInterest: 2.0, ukHousing: 0.5, gold: 13.4, silver: -9.8, platinum: 11.0, crypto: null, inflation: 2.8 },
  { year: 1940, usEquity: -9.8, ukEquity: -7.5, globalEquity: -8.9, gilts: 9.4, ukInterest: 2.0, ukHousing: 2.0, gold: 0.0, silver: -11.0, platinum: -4.5, crypto: null, inflation: 16.8 },
  { year: 1941, usEquity: -11.6, ukEquity: 18.4, globalEquity: 1.2, gilts: 6.1, ukInterest: 2.0, ukHousing: 5.5, gold: 0.0, silver: 0.9, platinum: 0.0, crypto: null, inflation: 10.8 },
  { year: 1942, usEquity: 20.3, ukEquity: 19.2, globalEquity: 19.8, gilts: 3.4, ukInterest: 2.0, ukHousing: 7.4, gold: 0.0, silver: 9.4, platinum: 0.0, crypto: null, inflation: 7.1 },
  { year: 1943, usEquity: 25.9, ukEquity: 15.6, globalEquity: 21.4, gilts: 1.8, ukInterest: 2.0, ukHousing: 8.8, gold: 0.0, silver: 16.7, platinum: 0.0, crypto: null, inflation: 3.4 },
  { year: 1944, usEquity: 19.7, ukEquity: 13.8, globalEquity: 17.1, gilts: 3.2, ukInterest: 2.0, ukHousing: 10.2, gold: 0.0, silver: 0.0, platinum: 0.0, crypto: null, inflation: 2.7 },
  { year: 1945, usEquity: 36.4, ukEquity: 9.4, globalEquity: 24.8, gilts: 6.8, ukInterest: 2.0, ukHousing: 12.6, gold: 2.5, silver: 15.8, platinum: 0.0, crypto: null, inflation: 2.8 },
  { year: 1946, usEquity: -8.1, ukEquity: 16.8, globalEquity: 2.4, gilts: 9.2, ukInterest: 2.0, ukHousing: 15.4, gold: 0.0, silver: 54.4, platinum: 62.0, crypto: null, inflation: 3.1 },
  { year: 1947, usEquity: 5.7, ukEquity: -2.8, globalEquity: 2.1, gilts: -9.5, ukInterest: 2.0, ukHousing: 14.1, gold: 0.0, silver: -10.4, platinum: 4.5, crypto: null, inflation: 7.0 },
  { year: 1948, usEquity: 5.5, ukEquity: -3.2, globalEquity: 1.8, gilts: 4.8, ukInterest: 2.0, ukHousing: 8.5, gold: 0.0, silver: 3.5, platinum: 31.2, crypto: null, inflation: 7.7 },
  { year: 1949, usEquity: 18.8, ukEquity: -6.4, globalEquity: 8.2, gilts: -5.4, ukInterest: 2.0, ukHousing: 1.9, gold: 30.5, silver: -3.2, platinum: -18.4, crypto: null, inflation: 2.8 },
  { year: 1950, usEquity: 31.7, ukEquity: 12.5, globalEquity: 23.6, gilts: 2.4, ukInterest: 2.0, ukHousing: 3.8, gold: 0.0, silver: 2.9, platinum: 19.5, crypto: null, inflation: 3.1 },
  { year: 1951, usEquity: 24.0, ukEquity: 8.4, globalEquity: 17.5, gilts: -8.2, ukInterest: 2.5, ukHousing: 5.2, gold: 0.0, silver: 20.6, platinum: 11.4, crypto: null, inflation: 9.1 },
  { year: 1952, usEquity: 18.4, ukEquity: -2.1, globalEquity: 9.8, gilts: 0.4, ukInterest: 4.0, ukHousing: -0.8, gold: 0.0, silver: -4.9, platinum: 0.0, crypto: null, inflation: 9.2 },
  { year: 1953, usEquity: -1.0, ukEquity: 22.4, globalEquity: 8.6, gilts: 9.6, ukInterest: 3.5, ukHousing: -1.2, gold: 0.0, silver: 0.3, platinum: 1.2, crypto: null, inflation: 3.1 },
  { year: 1954, usEquity: 52.6, ukEquity: 44.2, globalEquity: 49.1, gilts: 6.2, ukInterest: 3.0, ukHousing: 1.5, gold: 0.0, silver: 0.0, platinum: -8.5, crypto: null, inflation: 1.8 },
  { year: 1955, usEquity: 31.6, ukEquity: 11.8, globalEquity: 23.4, gilts: -9.4, ukInterest: 4.5, ukHousing: 3.6, gold: 0.0, silver: 4.5, platinum: 12.0, crypto: null, inflation: 4.5 },
  { year: 1956, usEquity: 6.6, ukEquity: -7.2, globalEquity: 1.1, gilts: -3.8, ukInterest: 5.5, ukHousing: 4.2, gold: 0.0, silver: 1.9, platinum: 14.8, crypto: null, inflation: 4.9 },
  { year: 1957, usEquity: -10.8, ukEquity: -3.4, globalEquity: -7.8, gilts: -2.9, ukInterest: 7.0, ukHousing: 2.1, gold: 0.0, silver: 0.0, platinum: -19.2, crypto: null, inflation: 3.7 },
  { year: 1958, usEquity: 43.4, ukEquity: 45.6, globalEquity: 44.3, gilts: 14.1, ukInterest: 4.0, ukHousing: 2.4, gold: 0.0, silver: -1.3, platinum: -24.5, crypto: null, inflation: 3.0 },
  { year: 1959, usEquity: 12.0, ukEquity: 51.2, globalEquity: 27.6, gilts: 1.2, ukInterest: 4.0, ukHousing: 3.8, gold: 0.0, silver: 2.6, platinum: 18.4, crypto: null, inflation: 0.6 },
  { year: 1960, usEquity: 0.5, ukEquity: 1.8, globalEquity: 1.0, gilts: -4.5, ukInterest: 5.0, ukHousing: 6.9, gold: 1.2, silver: 0.0, platinum: 6.8, crypto: null, inflation: 1.0 },
  { year: 1961, usEquity: 26.9, ukEquity: 5.4, globalEquity: 18.2, gilts: -3.2, ukInterest: 6.0, ukHousing: 9.2, gold: 0.4, silver: 1.2, platinum: 0.0, crypto: null, inflation: 3.4 },
  { year: 1962, usEquity: -8.7, ukEquity: 1.2, globalEquity: -4.8, gilts: 16.8, ukInterest: 4.5, ukHousing: 6.5, gold: -0.5, silver: 17.4, platinum: 0.0, crypto: null, inflation: 4.3 },
  { year: 1963, usEquity: 22.8, ukEquity: 19.8, globalEquity: 21.6, gilts: 2.9, ukInterest: 4.0, ukHousing: 7.8, gold: 0.0, silver: 17.9, platinum: -2.4, crypto: null, inflation: 2.0 },
  { year: 1964, usEquity: 16.5, ukEquity: -5.6, globalEquity: 7.8, gilts: -2.4, ukInterest: 7.0, ukHousing: 10.4, gold: 0.2, silver: 0.8, platinum: 11.2, crypto: null, inflation: 3.3 },
  { year: 1965, usEquity: 12.5, ukEquity: 11.4, globalEquity: 12.1, gilts: 3.6, ukInterest: 6.0, ukHousing: 7.6, gold: 0.1, silver: 0.0, platinum: 10.8, crypto: null, inflation: 4.8 },
  { year: 1966, usEquity: -10.1, ukEquity: -4.2, globalEquity: -7.7, gilts: 3.1, ukInterest: 7.0, ukHousing: 5.4, gold: 0.2, silver: 0.0, platinum: 2.1, crypto: null, inflation: 3.9 },
  { year: 1967, usEquity: 24.0, ukEquity: 34.8, globalEquity: 28.4, gilts: 1.5, ukInterest: 8.0, ukHousing: 6.8, gold: 14.3, silver: 59.8, platinum: 18.5, crypto: null, inflation: 2.5 },
  { year: 1968, usEquity: 11.1, ukEquity: 46.2, globalEquity: 24.8, gilts: -3.2, ukInterest: 7.0, ukHousing: 8.9, gold: 16.5, silver: 6.2, platinum: 14.2, crypto: null, inflation: 4.7 },
  { year: 1969, usEquity: -8.5, ukEquity: -11.8, globalEquity: -9.8, gilts: -1.4, ukInterest: 8.0, ukHousing: 6.4, gold: -15.9, silver: -16.8, platinum: 8.4, crypto: null, inflation: 5.4 },
  { year: 1970, usEquity: 4.0, ukEquity: -3.6, globalEquity: -1.8, gilts: 6.4, ukInterest: 7.0, ukHousing: 7.2, gold: 6.2, silver: -8.9, platinum: -1.5, crypto: null, inflation: 6.4 },
  { year: 1971, usEquity: 14.3, ukEquity: 46.5, globalEquity: 22.4, gilts: 24.6, ukInterest: 5.0, ukHousing: 14.8, gold: 16.6, silver: -15.2, platinum: -9.2, crypto: null, inflation: 9.4 },
  { year: 1972, usEquity: 19.0, ukEquity: 16.2, globalEquity: 23.8, gilts: -4.8, ukInterest: 9.0, ukHousing: 33.4, gold: 49.0, silver: 47.1, platinum: 18.6, crypto: null, inflation: 7.1 },
  { year: 1973, usEquity: -14.7, ukEquity: -28.4, globalEquity: -15.2, gilts: -8.6, ukInterest: 13.0, ukHousing: 28.6, gold: 73.5, silver: 60.8, platinum: 14.2, crypto: null, inflation: 9.2 },
  { year: 1974, usEquity: -26.5, ukEquity: -50.2, globalEquity: -25.4, gilts: -14.2, ukInterest: 11.5, ukHousing: 4.2, gold: 66.1, silver: 37.2, platinum: 19.5, crypto: null, inflation: 16.0 },
  { year: 1975, usEquity: 37.2, ukEquity: 136.4, globalEquity: 34.8, gilts: 34.5, ukInterest: 11.3, ukHousing: 9.5, gold: -24.8, silver: -6.4, platinum: -14.8, crypto: null, inflation: 24.2 },
  { year: 1976, usEquity: 23.8, ukEquity: 2.8, globalEquity: 14.6, gilts: 12.4, ukInterest: 14.3, ukHousing: 8.6, gold: -4.1, silver: 7.1, platinum: 4.2, crypto: null, inflation: 16.5 },
  { year: 1977, usEquity: -7.2, ukEquity: 48.6, globalEquity: 2.0, gilts: 44.8, ukInterest: 7.0, ukHousing: 7.9, gold: 22.6, silver: 9.5, platinum: 16.4, crypto: null, inflation: 15.8 },
  { year: 1978, usEquity: 6.6, ukEquity: 8.9, globalEquity: 18.2, gilts: -2.1, ukInterest: 12.5, ukHousing: 24.6, gold: 37.0, silver: 26.8, platinum: 88.5, crypto: null, inflation: 8.3 },
  { year: 1979, usEquity: 18.4, ukEquity: 11.4, globalEquity: 12.7, gilts: 4.2, ukInterest: 17.0, ukHousing: 29.2, gold: 126.5, silver: 268.0, platinum: 92.4, crypto: null, inflation: 13.4 },
  { year: 1980, usEquity: 32.4, ukEquity: 35.2, globalEquity: 27.8, gilts: 20.8, ukInterest: 14.0, ukHousing: 15.8, gold: 14.8, silver: -24.5, platinum: -8.6, crypto: null, inflation: 18.0 },
  { year: 1981, usEquity: -4.9, ukEquity: 13.6, globalEquity: -3.4, gilts: 2.1, ukInterest: 14.5, ukHousing: 2.4, gold: -32.6, silver: -49.2, platinum: -34.0, crypto: null, inflation: 11.9 },
  { year: 1982, usEquity: 21.4, ukEquity: 29.2, globalEquity: 11.4, gilts: 51.2, ukInterest: 10.0, ukHousing: 4.8, gold: 14.9, silver: 30.8, platinum: -2.4, crypto: null, inflation: 8.6 },
  { year: 1983, usEquity: 22.5, ukEquity: 29.1, globalEquity: 23.4, gilts: 15.8, ukInterest: 9.0, ukHousing: 12.2, gold: -16.4, silver: -15.6, platinum: 2.8, crypto: null, inflation: 4.6 },
  { year: 1984, usEquity: 6.3, ukEquity: 31.8, globalEquity: 5.8, gilts: 7.4, ukInterest: 9.6, ukHousing: 9.6, gold: -19.2, silver: -29.0, platinum: -25.4, crypto: null, inflation: 5.0 },
  { year: 1985, usEquity: 32.2, ukEquity: 20.4, globalEquity: 41.8, gilts: 11.2, ukInterest: 11.5, ukHousing: 9.1, gold: 6.0, silver: -8.2, platinum: 18.6, crypto: null, inflation: 6.1 },
  { year: 1986, usEquity: 18.5, ukEquity: 27.5, globalEquity: 42.8, gilts: 11.8, ukInterest: 11.0, ukHousing: 14.8, gold: 19.5, silver: -7.8, platinum: 38.4, crypto: null, inflation: 3.4 },
  { year: 1987, usEquity: 5.2, ukEquity: 8.4, globalEquity: 16.8, gilts: 16.2, ukInterest: 8.5, ukHousing: 17.6, gold: 24.5, silver: 24.8, platinum: 5.2, crypto: null, inflation: 4.2 },
  { year: 1988, usEquity: 16.8, ukEquity: 11.6, globalEquity: 24.0, gilts: 6.8, ukInterest: 13.0, ukHousing: 26.4, gold: -15.7, silver: -10.0, platinum: 4.6, crypto: null, inflation: 4.9 },
  { year: 1989, usEquity: 31.5, ukEquity: 36.1, globalEquity: 17.2, gilts: 8.2, ukInterest: 15.0, ukHousing: 10.2, gold: -2.2, silver: -14.1, platinum: -8.2, crypto: null, inflation: 7.8 },
  { year: 1990, usEquity: -3.2, ukEquity: -9.7, globalEquity: -16.5, gilts: 9.6, ukInterest: 14.0, ukHousing: -6.8, gold: -3.1, silver: -19.2, platinum: -15.4, crypto: null, inflation: 9.5 },
  { year: 1991, usEquity: 30.6, ukEquity: 20.8, globalEquity: 19.0, gilts: 18.4, ukInterest: 10.5, ukHousing: -3.2, gold: -8.6, silver: -7.4, platinum: -18.2, crypto: null, inflation: 5.9 },
  { year: 1992, usEquity: 7.7, ukEquity: 20.5, globalEquity: -4.7, gilts: 18.8, ukInterest: 7.0, ukHousing: -4.8, gold: -5.7, silver: -4.8, platinum: 5.8, crypto: null, inflation: 3.7 },
  { year: 1993, usEquity: 10.0, ukEquity: 28.4, globalEquity: 23.1, gilts: 28.6, ukInterest: 5.5, ukHousing: 0.8, gold: 17.4, silver: 38.8, platinum: 9.4, crypto: null, inflation: 1.6 },
  { year: 1994, usEquity: 1.3, ukEquity: -5.8, globalEquity: 5.6, gilts: -11.4, ukInterest: 6.3, ukHousing: 1.6, gold: -2.2, silver: -4.9, platinum: 6.4, crypto: null, inflation: 2.5 },
  { year: 1995, usEquity: 37.4, ukEquity: 23.9, globalEquity: 21.3, gilts: 17.2, ukInterest: 6.5, ukHousing: -0.6, gold: 1.0, silver: 6.2, platinum: -2.4, crypto: null, inflation: 3.4 },
  { year: 1996, usEquity: 23.1, ukEquity: 16.7, globalEquity: 14.0, gilts: 7.4, ukInterest: 6.0, ukHousing: 7.8, gold: -4.6, silver: -7.0, platinum: -9.1, crypto: null, inflation: 2.4 },
  { year: 1997, usEquity: 33.4, ukEquity: 23.6, globalEquity: 16.2, gilts: 16.8, ukInterest: 7.3, ukHousing: 11.4, gold: -21.4, silver: 25.1, platinum: -1.8, crypto: null, inflation: 1.8 },
  { year: 1998, usEquity: 28.6, ukEquity: 13.8, globalEquity: 24.8, gilts: 21.4, ukInterest: 6.3, ukHousing: 9.6, gold: -0.8, silver: -16.8, platinum: -1.2, crypto: null, inflation: 1.6 },
  { year: 1999, usEquity: 21.0, ukEquity: 24.2, globalEquity: 25.3, gilts: -1.2, ukInterest: 5.5, ukHousing: 13.8, gold: 0.9, silver: 7.6, platinum: 22.8, crypto: null, inflation: 1.3 },
  { year: 2000, usEquity: -9.1, ukEquity: -5.9, globalEquity: -12.9, gilts: 9.2, ukInterest: 6.0, ukHousing: 11.2, gold: -5.4, silver: -14.2, platinum: 38.4, crypto: null, inflation: 0.8 },
  { year: 2001, usEquity: -11.9, ukEquity: -13.3, globalEquity: -16.5, gilts: 3.4, ukInterest: 4.0, ukHousing: 12.6, gold: 2.5, silver: -0.6, platinum: -21.8, crypto: null, inflation: 1.2 },
  { year: 2002, usEquity: -22.1, ukEquity: -22.7, globalEquity: -19.5, gilts: 9.8, ukInterest: 4.0, ukHousing: 24.8, gold: 24.8, silver: 4.6, platinum: 25.2, crypto: null, inflation: 1.3 },
  { year: 2003, usEquity: 28.7, ukEquity: 20.9, globalEquity: 33.8, gilts: 2.1, ukInterest: 3.8, ukHousing: 15.6, gold: 19.6, silver: 24.2, platinum: 35.8, crypto: null, inflation: 1.4 },
  { year: 2004, usEquity: 10.9, ukEquity: 12.8, globalEquity: 15.2, gilts: 6.8, ukInterest: 4.8, ukHousing: 12.8, gold: 5.2, silver: 14.4, platinum: 6.1, crypto: null, inflation: 1.3 },
  { year: 2005, usEquity: 4.9, ukEquity: 22.0, globalEquity: 10.0, gilts: 7.9, ukInterest: 4.5, ukHousing: 3.6, gold: 18.2, silver: 29.6, platinum: 12.4, crypto: null, inflation: 2.1 },
  { year: 2006, usEquity: 15.8, ukEquity: 16.8, globalEquity: 20.6, gilts: 0.7, ukInterest: 5.0, ukHousing: 9.8, gold: 23.2, silver: 45.8, platinum: 16.8, crypto: null, inflation: 2.3 },
  { year: 2007, usEquity: 5.5, ukEquity: 5.3, globalEquity: 9.6, gilts: 5.3, ukInterest: 5.5, ukHousing: 6.9, gold: 31.0, silver: 14.8, platinum: 34.6, crypto: null, inflation: 2.3 },
  { year: 2008, usEquity: -37.0, ukEquity: -29.9, globalEquity: -40.3, gilts: 12.8, ukInterest: 2.0, ukHousing: -15.9, gold: 5.8, silver: -23.8, platinum: -38.9, crypto: null, inflation: 3.6 },
  { year: 2009, usEquity: 26.5, ukEquity: 30.1, globalEquity: 30.8, gilts: -1.2, ukInterest: 0.5, ukHousing: 5.9, gold: 24.4, silver: 49.2, platinum: 56.4, crypto: null, inflation: 2.2 },
  // 2010+: Bitcoin / Cryptocurrency active exchange trading era
  { year: 2010, usEquity: 15.1, ukEquity: 14.5, globalEquity: 12.3, gilts: 7.2, ukInterest: 0.5, ukHousing: 0.8, gold: 29.5, silver: 83.2, platinum: 20.8, crypto: 302.0, inflation: 3.3 },
  { year: 2011, usEquity: 2.1, ukEquity: -3.5, globalEquity: -5.0, gilts: 15.6, ukInterest: 0.5, ukHousing: 1.0, gold: 10.1, silver: -9.8, platinum: -21.2, crypto: 185.0, inflation: 4.5 },
  { year: 2012, usEquity: 16.0, ukEquity: 12.3, globalEquity: 16.5, gilts: 2.7, ukInterest: 0.5, ukHousing: -1.0, gold: 7.0, silver: 8.9, platinum: 10.2, crypto: 186.0, inflation: 2.8 },
  { year: 2013, usEquity: 32.4, ukEquity: 20.8, globalEquity: 27.4, gilts: -3.9, ukInterest: 0.5, ukHousing: 8.4, gold: -28.3, silver: -35.8, platinum: -11.0, crypto: 250.0, inflation: 2.6 },
  { year: 2014, usEquity: 13.7, ukEquity: 1.2, globalEquity: 5.5, gilts: 13.9, ukInterest: 0.5, ukHousing: 7.2, gold: -1.5, silver: -19.5, platinum: -11.8, crypto: -57.6, inflation: 1.5 },
  { year: 2015, usEquity: 1.4, ukEquity: 1.0, globalEquity: -0.3, gilts: 0.6, ukInterest: 0.5, ukHousing: 4.5, gold: -10.4, silver: -11.8, platinum: -26.1, crypto: 34.4, inflation: 0.0 },
  { year: 2016, usEquity: 12.0, ukEquity: 16.8, globalEquity: 8.2, gilts: 10.1, ukInterest: 0.25, ukHousing: 4.5, gold: 8.6, silver: 14.9, platinum: 1.2, crypto: 123.8, inflation: 0.7 },
  { year: 2017, usEquity: 21.8, ukEquity: 13.1, globalEquity: 23.1, gilts: 1.8, ukInterest: 0.5, ukHousing: 2.6, gold: 13.1, silver: 6.4, platinum: 3.0, crypto: 220.0, inflation: 2.7 },
  { year: 2018, usEquity: -4.4, ukEquity: -9.5, globalEquity: -8.2, gilts: 0.6, ukInterest: 0.75, ukHousing: 0.5, gold: -1.6, silver: -8.5, platinum: -14.4, crypto: -73.6, inflation: 2.5 },
  { year: 2019, usEquity: 31.5, ukEquity: 19.2, globalEquity: 28.4, gilts: 6.9, ukInterest: 0.75, ukHousing: 1.4, gold: 18.3, silver: 15.2, platinum: 21.5, crypto: 92.2, inflation: 1.8 },
  { year: 2020, usEquity: 18.4, ukEquity: -9.8, globalEquity: 16.5, gilts: 8.3, ukInterest: 0.1, ukHousing: 7.3, gold: 25.1, silver: 47.8, platinum: 10.9, crypto: 303.2, inflation: 0.9 },
  { year: 2021, usEquity: 28.7, ukEquity: 18.3, globalEquity: 22.3, gilts: -5.2, ukInterest: 0.25, ukHousing: 10.4, gold: -3.6, silver: -11.7, platinum: -9.6, crypto: 59.7, inflation: 2.6 },
  { year: 2022, usEquity: -18.1, ukEquity: 0.3, globalEquity: -17.7, gilts: -23.8, ukInterest: 3.5, ukHousing: 2.8, gold: -0.3, silver: 2.8, platinum: 10.9, crypto: -64.3, inflation: 9.1 },
  { year: 2023, usEquity: 26.3, ukEquity: 7.9, globalEquity: 24.4, gilts: 3.7, ukInterest: 5.25, ukHousing: -1.8, gold: 13.1, silver: -0.7, platinum: -7.7, crypto: 155.4, inflation: 7.3 },
  { year: 2024, usEquity: 24.2, ukEquity: 9.5, globalEquity: 18.7, gilts: -3.1, ukInterest: 4.75, ukHousing: 4.7, gold: 27.2, silver: 21.5, platinum: -8.4, crypto: 121.1, inflation: 2.6 },
  { year: 2025, usEquity: 12.4, ukEquity: 8.8, globalEquity: 11.2, gilts: 4.6, ukInterest: 4.25, ukHousing: 3.6, gold: 16.4, silver: 18.2, platinum: 9.5, crypto: 18.5, inflation: 2.8 }
];

window.STRESS_SCENARIOS = {
  baseline: {
    id: 'baseline',
    name: 'Baseline Historical / Market Mix',
    description: 'Standard random block bootstrap or parametric sampling across US/UK/Global stocks, UK Gilts, UK Housing, Commodities & Crypto.',
    applyShock: (yearIdx, sample) => ({ ...sample })
  },
  stagflation70s: {
    id: 'stagflation70s',
    name: '1970s UK Stagflation Sequence',
    description: 'Forces high UK inflation (9%–24%), sharp UK equity & gilt drawdowns, and commodity spikes in years 1–5 of retirement.',
    applyShock: (yearIdx, sample) => {
      const shockYears = [
        { usEquity: -14.7, ukEquity: -28.4, globalEquity: -15.2, gilts: -8.6, ukInterest: 13.0, ukHousing: 12.0, gold: 65.0, silver: 52.0, platinum: 14.2, crypto: -45.0, inflation: 9.2 },
        { usEquity: -26.5, ukEquity: -50.2, globalEquity: -25.4, gilts: -14.2, ukInterest: 11.5, ukHousing: -4.2, gold: 58.0, silver: 34.0, platinum: 18.0, crypto: -60.0, inflation: 16.0 },
        { usEquity: 22.0, ukEquity: 45.0, globalEquity: 24.0, gilts: 12.0, ukInterest: 11.3, ukHousing: 3.5, gold: -18.0, silver: -6.0, platinum: -12.0, crypto: 35.0, inflation: 24.2 },
        { usEquity: -7.2, ukEquity: 2.8, globalEquity: -2.0, gilts: 6.4, ukInterest: 14.3, ukHousing: 4.0, gold: 18.0, silver: 9.5, platinum: 12.0, crypto: -12.0, inflation: 16.5 },
        { usEquity: 6.6, ukEquity: 8.9, globalEquity: 10.2, gilts: -2.1, ukInterest: 12.5, ukHousing: 9.5, gold: 32.0, silver: 24.0, platinum: 35.0, crypto: 20.0, inflation: 13.4 }
      ];
      if (yearIdx < shockYears.length) {
        const s = shockYears[yearIdx];
        return {
          ...sample,
          ...s
        };
      }
      return { ...sample };
    }
  },
  gfc2008: {
    id: 'gfc2008',
    name: '2008 GFC + Low Rate Decade',
    description: 'Year 1–2 severe equity & UK housing crash (-30% to -40% equities, -16% UK housing) followed by near-zero BoE base rates.',
    applyShock: (yearIdx, sample) => {
      if (yearIdx === 0) {
        return {
          ...sample,
          usEquity: -37.0,
          ukEquity: -29.9,
          globalEquity: -40.3,
          gilts: 12.8,
          ukInterest: 2.0,
          ukHousing: -15.9,
          gold: 5.8,
          silver: -23.8,
          platinum: -38.9,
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
          gilts: 3.2,
          ukInterest: 0.5,
          ukHousing: -5.5,
          inflation: 2.2
        };
      }
      if (yearIdx >= 2 && yearIdx <= 8) {
        return {
          ...sample,
          ukInterest: Math.min(sample.ukInterest, 0.75)
        };
      }
      return { ...sample };
    }
  },
  year1Crash: {
    id: 'year1Crash',
    name: '2022-Style Multi-Asset & Gilt Shock',
    description: 'Simulates a simultaneous -30% equity drop, -22% UK Gilt crash, -15% UK housing drop, -64% crypto crash, and +9% inflation in Year 1.',
    applyShock: (yearIdx, sample) => {
      if (yearIdx === 0) {
        return {
          ...sample,
          usEquity: -32.0,
          ukEquity: -24.0,
          globalEquity: -30.0,
          gilts: -22.5,
          ukInterest: 4.5,
          ukHousing: -15.0,
          gold: 4.0,
          silver: -8.0,
          platinum: -12.0,
          crypto: -64.3,
          inflation: 9.0
        };
      }
      if (yearIdx === 1) {
        return { ...sample, inflation: Math.max(sample.inflation, 5.5) };
      }
      return { ...sample };
    }
  },
  prolongedInflation: {
    id: 'prolongedInflation',
    name: 'Persistent High Inflation (+3% Drift)',
    description: 'Adds +3.0% structural UK CPI inflation pressure every year, depressing real gilt and equity returns.',
    applyShock: (yearIdx, sample) => ({
      ...sample,
      usEquity: sample.usEquity - 1.5,
      ukEquity: sample.ukEquity - 1.5,
      globalEquity: sample.globalEquity - 1.5,
      gilts: sample.gilts - 2.0,
      ukInterest: sample.ukInterest + 1.2,
      ukHousing: sample.ukHousing + 1.0,
      gold: sample.gold + 2.0,
      silver: sample.silver + 1.8,
      platinum: sample.platinum + 1.2,
      crypto: sample.crypto !== null && sample.crypto !== undefined ? sample.crypto - 2.5 : null,
      inflation: sample.inflation + 3.0
    })
  }
};
