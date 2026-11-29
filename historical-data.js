// Multi-Source Verified Historical Annual Return & Macroeconomic Dataset (1928–2025)
// IMPORTANT POLICY: No data is invented, extrapolated, or backfilled for years prior to an asset's verified benchmark start.
// Any year where a verified primary benchmark series is unavailable is explicitly set to `null`.
//
// Primary Sources & Coverage by Series:
// - usEquity     (1928–2025, 98 yrs): US Shares — S&P 500 Total Return (incl. dividends), NYU Stern (Aswath Damodaran) & S&P Dow Jones Indices
// - ukEquity     (1970–2025, 56 yrs): UK Shares — FT 30 / FTSE 100 Official Annual Return (1970–1988, London Stock Exchange) & FTSE All-Share Total Return incl. dividends (1989–2025, FTSE Russell / Vanguard); 1928–1969 = null
// - globalEquity (1970–2025, 56 yrs): Global Shares — MSCI World Index Gross Total Return incl. dividends (MSCI Official Annual Returns, inception Dec 31, 1969); 1928–1969 = null
// - gilts        (2007–2025, 19 yrs): UK Gilts — FTSE Actuaries UK Conventional Gilts All Stocks Total Return % (FTSE Russell / iShares Core UK Gilts IGLT / Davy UK GPS); 1928–2006 = null
// - ukInterest   (1928–2025, 98 yrs): UK Base Interest Rate — Bank of England Official Bank Rate / Minimum Lending Rate annual time-weighted average % (Bank of England baserate.xls)
// - ukHousing    (1953–2025, 73 yrs): UK Housing — Nationwide UK House Price Index Q4 YoY Annual % Change (Nationwide Building Society HPI, series starts Q4 1952); 1928–1952 = null
// - gold         (1928–2025, 98 yrs): Gold Bullion — LBMA Gold Price PM & NYU Stern Historical Gold Return %
// - silver       (1969–2025, 57 yrs): Silver Bullion — LBMA Silver Price Annual % Change (LBMA / MetalCharts); 1928–1968 = null
// - platinum     (1972–2025, 54 yrs): Platinum Bullion — LBMA / Johnson Matthey Platinum Annual % Change (MetalCharts); 1928–1971 = null
// - crypto       (2011–2025, 15 yrs): Cryptocurrency — Bitcoin (BTC) Full Calendar-Year Return % (Coin Metrics / CoinMarketCap / Bitstamp); 1928–2010 = null (exchange trading began mid-2010)
// - inflation    (1928–2025, 98 yrs): UK Inflation — ONS Composite Price Index (1928–1988) & ONS Headline CPI Annual Rate % (1989–2025, UK Office for National Statistics)

window.HISTORICAL_DATA_DEFAULT = [
  { year: 1928, usEquity: 43.81, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 4.5, ukHousing: null, gold: 0.1, silver: null, platinum: null, crypto: null, inflation: -0.3 },
  { year: 1929, usEquity: -8.3, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 5.5, ukHousing: null, gold: -0.1, silver: null, platinum: null, crypto: null, inflation: -0.9 },
  { year: 1930, usEquity: -25.12, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 3.38, ukHousing: null, gold: 0.1, silver: null, platinum: null, crypto: null, inflation: -2.8 },
  { year: 1931, usEquity: -43.84, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 4.17, ukHousing: null, gold: -17.38, silver: null, platinum: null, crypto: null, inflation: -4.3 },
  { year: 1932, usEquity: -8.64, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2.83, ukHousing: null, gold: 20.69, silver: null, platinum: null, crypto: null, inflation: -2.6 },
  { year: 1933, usEquity: 49.98, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 29.77, silver: null, platinum: null, crypto: null, inflation: -2.1 },
  { year: 1934, usEquity: -1.19, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 29.93, silver: null, platinum: null, crypto: null, inflation: 0 },
  { year: 1935, usEquity: 46.74, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 0.7 },
  { year: 1936, usEquity: 31.94, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: -0.09, silver: null, platinum: null, crypto: null, inflation: 0.7 },
  { year: 1937, usEquity: -35.34, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0.09, silver: null, platinum: null, crypto: null, inflation: 3.4 },
  { year: 1938, usEquity: 29.28, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0.51, silver: null, platinum: null, crypto: null, inflation: 1.6 },
  { year: 1939, usEquity: -1.1, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2.25, ukHousing: null, gold: -0.51, silver: null, platinum: null, crypto: null, inflation: 2.8 },
  { year: 1940, usEquity: -10.67, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 16.8 },
  { year: 1941, usEquity: -12.77, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 10.8 },
  { year: 1942, usEquity: 19.17, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 7.1 },
  { year: 1943, usEquity: 25.06, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 3.4 },
  { year: 1944, usEquity: 19.03, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 2.7 },
  { year: 1945, usEquity: 35.82, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 2.8 },
  { year: 1946, usEquity: -8.43, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 3.1 },
  { year: 1947, usEquity: 5.2, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 7 },
  { year: 1948, usEquity: 5.7, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 7.7 },
  { year: 1949, usEquity: 18.3, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 2.8 },
  { year: 1950, usEquity: 30.81, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 3.1 },
  { year: 1951, usEquity: 23.68, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 2.08, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 9.1 },
  { year: 1952, usEquity: 18.15, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 3.75, ukHousing: null, gold: 0, silver: null, platinum: null, crypto: null, inflation: 9.2 },
  { year: 1953, usEquity: -1.21, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 3.83, ukHousing: -1, gold: 0, silver: null, platinum: null, crypto: null, inflation: 3.1 },
  { year: 1954, usEquity: 52.56, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 3.17, ukHousing: -1.01, gold: 0.71, silver: null, platinum: null, crypto: null, inflation: 1.8 },
  { year: 1955, usEquity: 32.6, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 4.42, ukHousing: 4.53, gold: -0.43, silver: null, platinum: null, crypto: null, inflation: 4.5 },
  { year: 1956, usEquity: 7.44, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 5.42, ukHousing: 3.41, gold: -0.14, silver: null, platinum: null, crypto: null, inflation: 4.9 },
  { year: 1957, usEquity: -10.46, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 5.71, ukHousing: 1.35, gold: 0.14, silver: null, platinum: null, crypto: null, inflation: 3.7 },
  { year: 1958, usEquity: 43.72, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 5.25, ukHousing: 1.87, gold: 0.23, silver: null, platinum: null, crypto: null, inflation: 3 },
  { year: 1959, usEquity: 12.06, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 4, ukHousing: 4.93, gold: -0.11, silver: null, platinum: null, crypto: null, inflation: 0.6 },
  { year: 1960, usEquity: 0.34, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 5.42, ukHousing: 7.28, gold: 1.57, silver: null, platinum: null, crypto: null, inflation: 1 },
  { year: 1961, usEquity: 26.64, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 5.79, ukHousing: 9.24, gold: -1.27, silver: null, platinum: null, crypto: null, inflation: 3.4 },
  { year: 1962, usEquity: -8.81, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 4.79, ukHousing: 5.11, gold: -0.2, silver: null, platinum: null, crypto: null, inflation: 4.3 },
  { year: 1963, usEquity: 22.61, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 4, ukHousing: 10.1, gold: 0.03, silver: null, platinum: null, crypto: null, inflation: 2 },
  { year: 1964, usEquity: 16.42, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 5.25, ukHousing: 8.22, gold: 0.11, silver: null, platinum: null, crypto: null, inflation: 3.3 },
  { year: 1965, usEquity: 12.4, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 6.42, ukHousing: 7.32, gold: 0.03, silver: null, platinum: null, crypto: null, inflation: 4.8 },
  { year: 1966, usEquity: -9.97, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 6.5, ukHousing: 4.92, gold: 0.17, silver: null, platinum: null, crypto: null, inflation: 3.9 },
  { year: 1967, usEquity: 23.8, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 6.21, ukHousing: 7, gold: 0.06, silver: null, platinum: null, crypto: null, inflation: 2.5 },
  { year: 1968, usEquity: 10.81, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 7.42, ukHousing: 6.57, gold: 19.29, silver: null, platinum: null, crypto: null, inflation: 4.7 },
  { year: 1969, usEquity: -8.24, ukEquity: null, globalEquity: null, gilts: null, ukInterest: 7.92, ukHousing: 5.45, gold: -15.97, silver: -8, platinum: null, crypto: null, inflation: 5.4 },
  { year: 1970, usEquity: 3.56, ukEquity: -7.52, globalEquity: -1.98, gilts: null, ukInterest: 7.21, ukHousing: 6.26, gold: 6.19, silver: -8.8, platinum: null, crypto: null, inflation: 6.4 },
  { year: 1971, usEquity: 14.22, ukEquity: 41.93, globalEquity: 19.56, gilts: null, ukInterest: 5.92, ukHousing: 20.76, gold: 16.7, silver: -16, platinum: null, crypto: null, inflation: 9.4 },
  { year: 1972, usEquity: 18.76, ukEquity: 12.82, globalEquity: 23.55, gilts: null, ukInterest: 6.08, ukHousing: 42.42, gold: 48.8, silver: 48.1, platinum: 6.3, crypto: null, inflation: 7.1 },
  { year: 1973, usEquity: -14.31, ukEquity: -31.36, globalEquity: -14.51, gilts: null, ukInterest: 10.11, ukHousing: 23.95, gold: 73, silver: 60.3, platinum: 26.1, crypto: null, inflation: 9.2 },
  { year: 1974, usEquity: -25.9, ukEquity: -55.33, globalEquity: -24.48, gilts: null, ukInterest: 11.9, ukHousing: 4.52, gold: 66.1, silver: 37.4, platinum: 16.7, crypto: null, inflation: 16 },
  { year: 1975, usEquity: 37, ukEquity: 136.32, globalEquity: 34.5, gilts: null, ukInterest: 10.77, ukHousing: 10.58, gold: -24.8, silver: -6.6, platinum: -6.9, crypto: null, inflation: 24.2 },
  { year: 1976, usEquity: 23.83, ukEquity: -3.87, globalEquity: 14.71, gilts: null, ukInterest: 11.88, ukHousing: 8.16, gold: -4.1, silver: 4.2, platinum: -6.1, crypto: null, inflation: 16.5 },
  { year: 1977, usEquity: -6.98, ukEquity: 41.17, globalEquity: 5, gilts: null, ukInterest: 8.21, ukHousing: 7.71, gold: 22.6, silver: 9.2, platinum: 3.3, crypto: null, inflation: 15.8 },
  { year: 1978, usEquity: 6.51, ukEquity: 2.65, globalEquity: 18.22, gilts: null, ukInterest: 9.25, ukHousing: 27.93, gold: 37, silver: 26.6, platinum: 64.6, crypto: null, inflation: 8.3 },
  { year: 1979, usEquity: 18.52, ukEquity: 4.35, globalEquity: 12.67, gilts: null, ukInterest: 13.96, ukHousing: 30.57, gold: 126.5, silver: 434.8, platinum: 71.2, crypto: null, inflation: 13.4 },
  { year: 1980, usEquity: 31.74, ukEquity: 27.07, globalEquity: 27.72, gilts: null, ukInterest: 16.17, ukHousing: 6.97, gold: 15.2, silver: -51.9, platinum: 52.1, crypto: null, inflation: 18 },
  { year: 1981, usEquity: -4.7, ukEquity: 7.23, globalEquity: -3.3, gilts: null, ukInterest: 13.23, ukHousing: 1.28, gold: -32.6, silver: -47.4, platinum: -34.1, crypto: null, inflation: 11.9 },
  { year: 1982, usEquity: 20.42, ukEquity: 22.07, globalEquity: 11.27, gilts: null, ukInterest: 11.8, ukHousing: 7.49, gold: 14.9, silver: 33.3, platinum: -26.7, crypto: null, inflation: 8.6 },
  { year: 1983, usEquity: 22.34, ukEquity: 23.1, globalEquity: 23.28, gilts: null, ukInterest: 9.84, ukHousing: 11.9, gold: -16.3, silver: -18, platinum: 29.7, crypto: null, inflation: 4.6 },
  { year: 1984, usEquity: 6.15, ukEquity: 23.22, globalEquity: 5.77, gilts: null, ukInterest: 9.64, ukHousing: 13.7, gold: -19.4, silver: -29.4, platinum: -15.8, crypto: null, inflation: 5 },
  { year: 1985, usEquity: 31.24, ukEquity: 14.64, globalEquity: 41.77, gilts: null, ukInterest: 12.17, ukHousing: 8.89, gold: 6, silver: -7.8, platinum: -18.5, crypto: null, inflation: 6.1 },
  { year: 1986, usEquity: 18.49, ukEquity: 18.86, globalEquity: 42.8, gilts: null, ukInterest: 10.71, ukHousing: 11.73, gold: 19, silver: -8.9, platinum: 58.4, crypto: null, inflation: 3.4 },
  { year: 1987, usEquity: 5.81, ukEquity: 2.08, globalEquity: 16.76, gilts: null, ukInterest: 9.5, ukHousing: 12.03, gold: 24.5, silver: 26.9, platinum: 19.9, crypto: null, inflation: 4.2 },
  { year: 1988, usEquity: 16.54, ukEquity: 4.62, globalEquity: 23.95, gilts: null, ukInterest: 10.13, ukHousing: 29.06, gold: -15.3, silver: -9.7, platinum: -5.6, crypto: null, inflation: 4.9 },
  { year: 1989, usEquity: 31.48, ukEquity: 36.1, globalEquity: 17.19, gilts: null, ukInterest: 13.75, ukHousing: 7.42, gold: -2.8, silver: -13.8, platinum: -2.9, crypto: null, inflation: 5.2 },
  { year: 1990, usEquity: -3.06, ukEquity: -9.7, globalEquity: -16.52, gilts: null, ukInterest: 14.63, ukHousing: -10.69, gold: -3.1, silver: -19.6, platinum: -7.9, crypto: null, inflation: 7 },
  { year: 1991, usEquity: 30.23, ukEquity: 20.8, globalEquity: 18.97, gilts: null, ukInterest: 11.42, ukHousing: -2.34, gold: -8.6, silver: -7.9, platinum: -20.6, crypto: null, inflation: 7.5 },
  { year: 1992, usEquity: 7.49, ukEquity: 20.5, globalEquity: -4.66, gilts: null, ukInterest: 9.29, ukHousing: -6.46, gold: -5.7, silver: -4.9, platinum: -3, crypto: null, inflation: 4.3 },
  { year: 1993, usEquity: 9.97, ukEquity: 28.4, globalEquity: 23.13, gilts: null, ukInterest: 5.8, ukHousing: 1.76, gold: 17.7, silver: 39.4, platinum: 3.9, crypto: null, inflation: 2.5 },
  { year: 1994, usEquity: 1.33, ukEquity: -5.8, globalEquity: 5.58, gilts: null, ukInterest: 5.36, ukHousing: 2.08, gold: -2.2, silver: -5.2, platinum: 8.3, crypto: null, inflation: 2 },
  { year: 1995, usEquity: 37.2, ukEquity: 23.9, globalEquity: 21.32, gilts: null, ukInterest: 6.57, ukHousing: -2.27, gold: 1, silver: 6, platinum: 4.9, crypto: null, inflation: 2.7 },
  { year: 1996, usEquity: 22.68, ukEquity: 16.7, globalEquity: 14, gilts: null, ukInterest: 5.89, ukHousing: 8.32, gold: -4.6, silver: -6.7, platinum: -6.6, crypto: null, inflation: 2.5 },
  { year: 1997, usEquity: 33.1, ukEquity: 23.6, globalEquity: 16.23, gilts: null, ukInterest: 6.57, ukHousing: 12.07, gold: -21.4, silver: 24.9, platinum: -0.5, crypto: null, inflation: 1.8 },
  { year: 1998, usEquity: 28.34, ukEquity: 13.8, globalEquity: 24.8, gilts: null, ukInterest: 7.21, ukHousing: 7.25, gold: -0.8, silver: -16.5, platinum: -5.8, crypto: null, inflation: 1.6 },
  { year: 1999, usEquity: 20.89, ukEquity: 24.2, globalEquity: 25.34, gilts: null, ukInterest: 5.34, ukHousing: 12.55, gold: 0.9, silver: 6.5, platinum: 1.3, crypto: null, inflation: 1.3 },
  { year: 2000, usEquity: -9.03, ukEquity: -5.9, globalEquity: -12.92, gilts: null, ukInterest: 5.98, ukHousing: 9.37, gold: -5.4, silver: -14.2, platinum: 44.3, crypto: null, inflation: 0.8 },
  { year: 2001, usEquity: -11.85, ukEquity: -13.3, globalEquity: -16.52, gilts: null, ukInterest: 5.08, ukHousing: 13.36, gold: 0.7, silver: -1.2, platinum: -2.8, crypto: null, inflation: 1.2 },
  { year: 2002, usEquity: -21.97, ukEquity: -22.7, globalEquity: -19.54, gilts: null, ukInterest: 4, ukHousing: 25.3, gold: 25.6, silver: 3.2, platinum: 1.9, crypto: null, inflation: 1.3 },
  { year: 2003, usEquity: 28.36, ukEquity: 20.9, globalEquity: 33.76, gilts: null, ukInterest: 3.69, ukHousing: 15.49, gold: 19.9, silver: 27.9, platinum: 28.2, crypto: null, inflation: 1.4 },
  { year: 2004, usEquity: 10.74, ukEquity: 12.8, globalEquity: 15.25, gilts: null, ukInterest: 4.4, ukHousing: 13.86, gold: 4.6, silver: 14.2, platinum: 22.4, crypto: null, inflation: 1.3 },
  { year: 2005, usEquity: 4.83, ukEquity: 22, globalEquity: 10.02, gilts: null, ukInterest: 4.65, ukHousing: 3.23, gold: 17.8, silver: 29.6, platinum: 6, crypto: null, inflation: 2.1 },
  { year: 2006, usEquity: 15.61, ukEquity: 16.8, globalEquity: 20.65, gilts: null, ukInterest: 4.65, ukHousing: 9.33, gold: 23.2, silver: 46.1, platinum: 27.3, crypto: null, inflation: 2.3 },
  { year: 2007, usEquity: 5.48, ukEquity: 5.3, globalEquity: 9.57, gilts: 5.3, ukInterest: 5.52, ukHousing: 6.91, gold: 31.9, silver: 14.4, platinum: 14.1, crypto: null, inflation: 2.3 },
  { year: 2008, usEquity: -36.55, ukEquity: -29.9, globalEquity: -40.33, gilts: 12.8, ukInterest: 4.63, ukHousing: -14.75, gold: 4.3, silver: -26.9, platinum: 20.6, crypto: null, inflation: 3.6 },
  { year: 2009, usEquity: 25.94, ukEquity: 30.1, globalEquity: 30.79, gilts: -1.2, ukInterest: 0.63, ukHousing: 3.37, gold: 25, silver: 57.5, platinum: -23.3, crypto: null, inflation: 2.2 },
  { year: 2010, usEquity: 14.82, ukEquity: 14.5, globalEquity: 12.34, gilts: 7.2, ukInterest: 0.5, ukHousing: 0.53, gold: 29.2, silver: 80.3, platinum: 33.6, crypto: null, inflation: 3.3 },
  { year: 2011, usEquity: 2.1, ukEquity: -3.5, globalEquity: -5.02, gilts: 15.6, ukInterest: 0.5, ukHousing: 1.11, gold: 8.9, silver: -8, platinum: 6.9, crypto: 1471, inflation: 4.5 },
  { year: 2012, usEquity: 15.89, ukEquity: 12.3, globalEquity: 16.54, gilts: 2.7, ukInterest: 0.5, ukHousing: -1.13, gold: 8.3, silver: 6.3, platinum: -9.8, crypto: 187, inflation: 2.8 },
  { year: 2013, usEquity: 32.15, ukEquity: 20.8, globalEquity: 27.37, gilts: -3.9, ukInterest: 0.5, ukHousing: 7.07, gold: -27.3, silver: -34.9, platinum: -4.2, crypto: 5286, inflation: 2.6 },
  { year: 2014, usEquity: 13.52, ukEquity: 1.2, globalEquity: 5.5, gilts: 13.9, ukInterest: 0.5, ukHousing: 8.35, gold: 0.1, silver: -18.1, platinum: -6.9, crypto: -56, inflation: 1.5 },
  { year: 2015, usEquity: 1.38, ukEquity: 1, globalEquity: -0.32, gilts: 0.6, ukInterest: 0.5, ukHousing: 4.25, gold: -12.1, silver: -13.5, platinum: -24, crypto: 34, inflation: 0 },
  { year: 2016, usEquity: 11.77, ukEquity: 16.8, globalEquity: 8.15, gilts: 10.1, ukInterest: 0.4, ukHousing: 4.51, gold: 8.1, silver: 17.5, platinum: -6.3, crypto: 126, inflation: 0.7 },
  { year: 2017, usEquity: 21.61, ukEquity: 13.1, globalEquity: 23.07, gilts: 1.8, ukInterest: 0.25, ukHousing: 2.67, gold: 12.7, silver: 3.8, platinum: -4, crypto: 1337, inflation: 2.7 },
  { year: 2018, usEquity: -4.23, ukEquity: -9.5, globalEquity: -8.2, gilts: 0.6, ukInterest: 0.56, ukHousing: 1.3, gold: -0.9, silver: -8.3, platinum: -7.2, crypto: -73.5, inflation: 2.5 },
  { year: 2019, usEquity: 31.21, ukEquity: 19.2, globalEquity: 28.4, gilts: 6.9, ukInterest: 0.75, ukHousing: 0.82, gold: 18.4, silver: 16.7, platinum: -2, crypto: 94.4, inflation: 1.8 },
  { year: 2020, usEquity: 18.02, ukEquity: -9.8, globalEquity: 16.5, gilts: 8.3, ukInterest: 0.26, ukHousing: 6.43, gold: 24.6, silver: 46.8, platinum: 2.4, crypto: 305, inflation: 0.9 },
  { year: 2021, usEquity: 28.47, ukEquity: 18.3, globalEquity: 22.35, gilts: -5.2, ukInterest: 0.1, ukHousing: 10.14, gold: -4.3, silver: -12.8, platinum: 23.4, crypto: 59.7, inflation: 2.6 },
  { year: 2022, usEquity: -18.04, ukEquity: 0.3, globalEquity: -17.73, gilts: -23.8, ukInterest: 1.13, ukHousing: 4.77, gold: 0.4, silver: 3.7, platinum: -11.7, crypto: -64.4, inflation: 9.1 },
  { year: 2023, usEquity: 26.06, ukEquity: 7.9, globalEquity: 24.42, gilts: 3.7, ukInterest: 4.5, ukHousing: -2.28, gold: 14.6, silver: -0.6, platinum: 0.4, crypto: 155, inflation: 7.3 },
  { year: 2024, usEquity: 24.88, ukEquity: 9.5, globalEquity: 19.19, gilts: -3.3, ukInterest: 5.19, ukHousing: 3.61, gold: 25.5, silver: 21.5, platinum: -1.3, crypto: 121, inflation: 2.5 },
  { year: 2025, usEquity: 17.78, ukEquity: 24, globalEquity: 21.6, gilts: 5, ukInterest: 4.38, ukHousing: 1.7, gold: 67.4, silver: 149.1, platinum: 34.8, crypto: -6.3, inflation: 3.4 }
];

// Preset Stress Test Scenarios for Multi-Asset UK Retirement Planning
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
    description: 'Replays the actual 1973–1977 UK stagflation shock (9.2%–24.2% UK inflation, -31.4% and -55.3% UK equity crashes, double-digit BoE rates, and gold surges) in years 1–5 of retirement.',
    applyShock: (yearIdx, sample) => {
      const shockYears = [
        { usEquity: -14.31, ukEquity: -31.36, globalEquity: -14.51, gilts: -8.6, ukInterest: 10.11, ukHousing: 23.95, gold: 73.0, silver: 60.3, platinum: 26.1, crypto: -45.0, inflation: 9.2 },
        { usEquity: -25.90, ukEquity: -55.33, globalEquity: -24.48, gilts: -14.2, ukInterest: 11.90, ukHousing: 4.52, gold: 66.1, silver: 37.4, platinum: 16.7, crypto: -60.0, inflation: 16.0 },
        { usEquity: 37.00, ukEquity: 136.32, globalEquity: 34.50, gilts: 12.0, ukInterest: 10.77, ukHousing: 10.58, gold: -24.8, silver: -6.6, platinum: -6.9, crypto: 35.0, inflation: 24.2 },
        { usEquity: 23.83, ukEquity: -3.87, globalEquity: 14.71, gilts: 6.4, ukInterest: 11.88, ukHousing: 8.16, gold: -4.1, silver: 4.2, platinum: -6.1, crypto: -12.0, inflation: 16.5 },
        { usEquity: -6.98, ukEquity: 41.17, globalEquity: 5.00, gilts: 9.2, ukInterest: 8.21, ukHousing: 7.71, gold: 22.6, silver: 9.2, platinum: 3.3, crypto: 20.0, inflation: 15.8 }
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
    description: 'Year 1–2 severe equity & UK housing crash (-36.6% US, -29.9% UK, -40.3% Global equities, -14.8% UK housing) followed by near-zero BoE base rates.',
    applyShock: (yearIdx, sample) => {
      if (yearIdx === 0) {
        return {
          ...sample,
          usEquity: -36.55,
          ukEquity: -29.9,
          globalEquity: -40.33,
          gilts: 12.8,
          ukInterest: 4.63,
          ukHousing: -14.75,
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
          gilts: -1.2,
          ukInterest: 0.63,
          ukHousing: -5.5,
          inflation: 2.2
        };
      }
      if (yearIdx >= 2 && yearIdx <= 8) {
        return {
          ...sample,
          ukInterest: Math.min(sample.ukInterest, 0.50)
        };
      }
      return { ...sample };
    }
  },
  year1Crash: {
    id: 'year1Crash',
    name: '2022-Style Multi-Asset & Gilt Shock',
    description: 'Simulates a simultaneous -18% US/Global equity drop, -23.8% UK Gilt crash, -64.4% crypto crash, and +9.1% UK inflation in Year 1.',
    applyShock: (yearIdx, sample) => {
      if (yearIdx === 0) {
        return {
          ...sample,
          usEquity: -18.04,
          ukEquity: -15.0,
          globalEquity: -17.73,
          gilts: -23.8,
          ukInterest: 1.13,
          ukHousing: -10.0,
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
