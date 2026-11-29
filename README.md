# <img src="logo.svg" alt="Can I Retire Logo" width="38" align="center" /> Can I Retire (`can-i-retire`)

> ⚠️ **Important Financial Disclaimer — Illustrative Purposes Only**
>
> This application and its Monte Carlo stress projections are provided **strictly for illustrative and educational modelling purposes only**. Nothing in this repository or web app constitutes financial, investment, tax, legal, or retirement planning advice.
>
> **Real-life financial and retirement decisions should always be made with the help of a qualified, regulated, and licensed financial advisor—not some guy off the internet.**
>
> Historical returns (equities, interest rates, property prices, and inflation) and stochastic simulations do not guarantee future performance. The authors and contributors accept no liability whatsoever for any financial loss, action, or life decision taken in reliance on these projections.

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

1. **Summary Statistics & Pairwise Correlations (`computeStats`)**: Arithmetic mean, **Geometric CAGR** (annualized compound growth rate accounting for volatility drag), standard deviation, min/max, and pairwise correlations (both arithmetic and log-return `ln(1 + r/100)`) are calculated strictly over each series' verified non-`null` years and overlapping year pairs.
2. **Historical Cohort Backtests (`runHistoricalCohorts` & `computeAnnualPortfolioReturn`)**:
   - **No Circular Wrap-Around (`2025 → 1928`)**: Historical cohort survival rates and worst/median/best rankings are evaluated strictly across **complete, non-wrapped historical cohorts** whose full retirement horizon fits within `1928–2025` (e.g., `1928–1989` for a 37-year horizon). Partial modern cohorts (such as the `2000 Dot-Com Peak`, which has 26 years of verified data through `2025`) are simulated only over their actual elapsed years (`2000–2025`) and plotted up to `2025` without splicing into `1928`.
   - **Pre-Benchmark Year Weight Redistribution**: When replaying a historical cohort year prior to an asset's benchmark start (for example, before 2011 for Crypto, before 2007 for Gilts, before 1970 for UK/Global Shares, or before 1953 for UK Housing), the unavailable series is never given a fabricated return—instead, sub-weights within Equities or Commodities normalize across available series in that year, and any unavailable top-level asset class weight is proportionally redistributed across the active asset classes with verified data in that year.
3. **Future Retirement Monte Carlo Simulations (`generateMacroPath`)**:
   - **Synchronized Block Bootstrap (No `2025 → 1928` Wrap)**: Contiguous 3-year blocks are sampled strictly within `0 .. N - blockSize`. When a sampled pre-1972 or pre-2011 block contains `null` values for newer benchmarks, all missing series in that year draw from a **single synchronized fallback block** (`post1972Rows` or `modernRows`) so cross-asset correlations are preserved.

## Features

- **Flexible Portfolio, Tax & Sub-Allocation Controls**:
  - **Top-Level Asset Class Mix (100%)**: Stocks, UK Gilts, UK Cash / Base Interest, UK Housing / Property, Precious Metal Commodities, and Crypto
  - **Investment Region Breakdown (% of Stocks)**: US Shares %, UK Shares %, and Global Shares % (with live effective portfolio weight calculation)
  - **Commodities Breakdown (% of Metals)**: Gold %, Silver %, and Platinum % (with live effective portfolio weight calculation)
  - **UK Pot Withdrawal Tax Rate (`0%–45%`)**: Models effective UK income tax on pension pot drawdowns (e.g., `15%` after taking the 25% Pension Commencement Lump Sum tax-free at 20% basic rate), grossing up required withdrawals (`gross = net / (1 - taxRate)`) and tracking annual tax paid on the Cashflow chart.
- **Monte Carlo Simulation Engine**:
  - **Historical Block Bootstrap** (preserves multi-year inflation and sequence-of-returns clustering across all 11 series)
  - **Log-Normal Correlated Parametric Monte Carlo** (11×11 Cholesky decomposition in log-return space `ln(1 + r/100)` across all asset classes and inflation, naturally capturing volatility drag $\mu - \frac{1}{2}\sigma^2$)
  - **IID Historical Sampling**
- **Stress Scenario Overlays**:
  - *Baseline Market Mix*
  - *1970s UK Stagflation Sequence (actual 1973–1977 UK stagflation shock)*
  - *2008 Global Financial Crisis + Low-Rate Decade*
  - *2022-Style Multi-Asset & UK Gilt Shock*
  - *Persistent High Inflation (+3% Drift)*
- **Interactive High-DPI Charting Suite**:
  1. **Monte Carlo Wealth Fan Chart** (5th–95th, 10th–90th, and 25th–75th interpolated percentile bands + sample trajectories)
  2. **Solvency Survival Curve & Depletion Age Histogram**
  3. **Annual Cashflow & Income Breakdown** (Median vs. 10th Percentile Stress trajectory, including State Pension, Property Yield, Net Pot Drawdown, Tax on Pot Drawdown, and Unmet Shortfall)
  4. **Historical Backtest & Multi-Asset Series Explorer (1928–2025)** with views for Cohort Trajectories, Regional Shares (US/UK/Global), UK Macro (Interest, Gilts, Housing & CPI), and Commodities & Crypto (Gold, Silver, Platinum, Crypto)
- **Historical Data Manager**:
  - Inspect and edit all 11 annual historical series in-browser or import/export custom CSV datasets (`year,usEquity,ukEquity,globalEquity,gilts,ukInterest,ukHousing,gold,silver,platinum,crypto,inflation`).

## Quick Start

Open `index.html` directly in any modern browser, or serve locally:

```bash
npx serve .
```
