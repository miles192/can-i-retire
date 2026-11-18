# Can We Retire? (`can-we-retire`)

An interactive **Retirement Longevity & Multi-Asset Monte Carlo Stress Forecaster** web application. It simulates pension pot sustainability across thousands of macroeconomic trajectories using multi-source verified historical data (1928–2025) across **US, UK & Global Shares**, **UK Gilts**, **UK Base Interest Rates**, **UK Housing Prices**, **Precious Metal Commodities (Gold, Silver, Platinum)**, **Cryptocurrency (Bitcoin)**, **UK ONS Inflation**, and **UK State Pension Triple-Lock** escalation rules.

## Historical Data Sources & Validation Policy

Because retirement longevity planning is a life-critical financial decision, **no historical return data is invented, extrapolated, or backfilled** for years prior to an asset's verified benchmark inception. Any year where a verified primary benchmark series is unavailable is explicitly set to `null` (and empty `""` in `sample-historical-data.csv`).

| Series Key | Asset / Macro Series | Verified Coverage | Valid Years | Primary Sources & Cross-Checks |
| :--- | :--- | :---: | :---: | :--- |
| `usEquity` | **US Shares** (S&P 500 Total Return incl. Dividends) | `1928–2025` | 98 | NYU Stern School of Business (Prof. Aswath Damodaran `histretSP.html`), S&P Dow Jones Indices, SimianX |
| `ukEquity` | **UK Shares** (FT 30 `1970–1983`, FTSE 100 `1984–1988`, FTSE All-Share Total Return `1989–2025`) | `1970–2025` (`1928–1969: null`) | 56 | London Stock Exchange (FT 30 / FTSE 100 historical tables), FTSE Russell, Vanguard / Servo Private Wealth, Edale Wealth |
| `globalEquity` | **Global Shares** (MSCI World Index Gross Total Return incl. Dividends) | `1970–2025` (`1928–1969: null`) | 56 | MSCI Official Annual Returns (index inception Dec 31, 1969) |
| `gilts` | **UK Gilts** (FTSE Actuaries UK Conventional Gilts All Stocks Total Return %) | `2007–2025` (`1928–2006: null`) | 19 | FTSE Russell, BlackRock iShares Core UK Gilts UCITS ETF (`IGLT`) factsheet, Davy UK GPS Funds, Edale Wealth |
| `ukInterest` | **UK Base Interest Rate** (Bank of England Official Bank Rate / MLR Annual Average %) | `1928–2025` | 98 | Bank of England (`baserate.xls` official Bank Rate history since 1694), EconomicsHelp, Edale Wealth |
| `ukHousing` | **UK Housing** (Nationwide UK House Price Index Q4 Annual % Change) | `1953–2025` (`1928–1952: null`) | 73 | Nationwide Building Society House Price Index (historical series starts Q4 1952) |
| `gold` | **Gold Bullion** (LBMA Gold Price PM & NYU Stern Historical Gold Return %) | `1928–2025` | 98 | London Bullion Market Association (LBMA), NYU Stern (`histretSP.html`), World Gold Council |
| `silver` | **Silver Bullion** (LBMA / Spot Silver Annual % Change) | `1969–2025` (`1928–1968: null`) | 57 | LBMA Silver Price, MetalCharts (`metalcharts.org`), QuantifiedStrategies |
| `platinum` | **Platinum Bullion** (LBMA / Johnson Matthey Platinum Annual % Change) | `1972–2025` (`1928–1971: null`) | 54 | LBMA Platinum Price, Johnson Matthey, MetalCharts (`metalcharts.org`) |
| `crypto` | **Cryptocurrency** (Bitcoin Full Calendar-Year Return %) | `2011–2025` (`1928–2010: null`) | 15 | Coin Metrics, CoinMarketCap, Bitstamp / Bitfinex (Mt. Gox launched July 2010; 2011 is the first full calendar year) |
| `inflation` | **UK Inflation** (ONS Composite Price Index `1928–1988` & ONS Headline CPI `1989–2025`) | `1928–2025` | 98 | UK Office for National Statistics (ONS Composite Price Index & CPI series `D7G7`) |

### How Missing (`null`) Pre-Benchmark Years Are Handled

1. **Summary Statistics & Pairwise Correlations (`computeStats`)**: Mean, standard deviation, min/max, and pairwise correlations are calculated strictly over each series' verified non-`null` years and overlapping year pairs.
2. **Historical Cohort Backtests (`computeAnnualPortfolioReturn`)**: When replaying a historical cohort year prior to an asset's benchmark start (for example, before 2011 for Crypto, before 2007 for Gilts, before 1970 for UK/Global Shares, or before 1953 for UK Housing), the unavailable series is never given a fabricated return—instead, sub-weights within Equities or Commodities normalize across available series in that year, and any unavailable top-level asset class weight is proportionally redistributed across the active asset classes with verified data in that year.
3. **Future Retirement Monte Carlo Simulations (`generateMacroPath`)**: When Block Bootstrap samples a historical year where a given series is `null`, that series draws from a block of its own verified historical return distribution (`this.validRowsByKey[key]`) so future retirement projections reflect the user's chosen asset allocation without inventing historical years.

## Features

- **Flexible Portfolio & Sub-Allocation Controls**:
  - **Top-Level Asset Class Mix (100%)**: Stocks, UK Gilts, UK Cash / Base Interest, UK Housing / Property, Precious Metal Commodities, and Crypto
  - **Investment Region Breakdown (% of Stocks)**: US Shares %, UK Shares %, and Global Shares % (with live effective portfolio weight calculation)
  - **Commodities Breakdown (% of Metals)**: Gold %, Silver %, and Platinum % (with live effective portfolio weight calculation)
- **Monte Carlo Simulation Engine**:
  - **Historical Block Bootstrap** (preserves multi-year inflation and sequence-of-returns clustering across all 11 series)
  - **Correlated Parametric Monte Carlo** (11×11 Cholesky decomposition across all asset classes and inflation)
  - **IID Historical Sampling**
- **Stress Scenario Overlays**:
  - *Baseline Market Mix*
  - *1970s UK Stagflation Sequence (actual 1973–1977 UK stagflation shock)*
  - *2008 Global Financial Crisis + Low-Rate Decade*
  - *2022-Style Multi-Asset & UK Gilt Shock*
  - *Persistent High Inflation (+3% Drift)*
- **Interactive High-DPI Charting Suite**:
  1. **Monte Carlo Wealth Fan Chart** (5th–95th, 10th–90th, and 25th–75th percentile bands + sample trajectories)
  2. **Solvency Survival Curve & Depletion Age Histogram**
  3. **Annual Cashflow & Income Breakdown** (Median vs. 10th Percentile Stress trajectory)
  4. **Historical Backtest & Multi-Asset Series Explorer (1928–2025)** with views for Cohort Trajectories, Regional Shares (US/UK/Global), UK Macro (Interest, Gilts, Housing & CPI), and Commodities & Crypto (Gold, Silver, Platinum, Crypto)
- **Historical Data Manager**:
  - Inspect and edit all 11 annual historical series in-browser or import/export custom CSV datasets (`year,usEquity,ukEquity,globalEquity,gilts,ukInterest,ukHousing,gold,silver,platinum,crypto,inflation`).

## Quick Start

Open `index.html` directly in any modern browser, or serve locally:

```bash
npx serve .
```
