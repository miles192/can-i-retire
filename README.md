# Can We Retire? (`can-we-retire`)

An interactive **Retirement Longevity & Multi-Asset Monte Carlo Stress Forecaster** web application. It simulates pension pot sustainability across thousands of macroeconomic trajectories using 98 years of historical data (1928–2025) across **US, UK & Global Shares**, **UK Gilts**, **UK Base Interest Rates**, **UK Housing Prices**, **Precious Metal Commodities (Gold, Silver, Platinum)**, **Cryptocurrency**, **UK CPI Inflation**, and **UK State Pension Triple-Lock** escalation rules.

## Features

- **Multi-Asset & Regional Historical Dataset (1928–2025)**:
  - **Regional Equities**: US Shares (S&P 500), UK Shares (FTSE All-Share), and Global Shares (MSCI World)
  - **UK Fixed Income & Macro**: UK Gilts (Government Bonds total return), UK Bank of England Base Interest Rate, UK Residential Housing Appreciation, and UK CPI Inflation
  - **Precious Metal Commodities**: Gold, Silver, and Platinum annual historical returns
  - **Digital Assets**: Cryptocurrency / Bitcoin historical return series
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
  - *1970s UK Stagflation Sequence*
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
