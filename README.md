# <img src="logo.svg" alt="Can I Retire Logo" width="38" align="center" /> Can I Retire (`can-i-retire`)

> ⚠️ **Important Financial Disclaimer — Illustrative Purposes Only**
>
> This application and its Monte Carlo stress projections are provided **strictly for illustrative and educational modelling purposes only**. Nothing in this repository or web app constitutes financial, investment, tax, legal, or retirement planning advice.
>
> **Real-life financial and retirement decisions should always be made with the help of a qualified, regulated, and licensed financial advisor—not some guy off the internet.**
>
> Historical returns (equities, interest rates, property prices, and inflation) and stochastic simulations do not guarantee future performance. The authors and contributors accept no liability whatsoever for any financial loss, action, or life decision taken in reliance on these projections.

An interactive **Retirement Longevity & Monte Carlo Stress Forecaster** web application. It simulates pension pot sustainability across thousands of macroeconomic trajectories using 98 years of historical data (1928–2025) for equities, interest rates / bond yields, residential property prices, CPI inflation, and State Pension escalation rules.

## Features

- **Monte Carlo Simulation Engine**:
  - **Historical Block Bootstrap** (preserves multi-year inflation and sequence-of-returns clustering)
  - **Correlated Parametric Monte Carlo** (Cholesky decomposition across Equities, Interest Rates, Property Growth, and CPI Inflation)
  - **IID Historical Sampling**
- **Stress Scenario Overlays**:
  - *Baseline Market Mix*
  - *1970s Stagflation Sequence*
  - *2008 Global Financial Crisis + Low-Rate Decade*
  - *Immediate Year-1 Crash (-35% Equities, -20% Property)*
  - *Persistent High Inflation (+3% Drift)*
- **Comprehensive Retirement Modelling**:
  - Pre-retirement contributions & post-retirement inflation-adjusted drawdowns
  - Later-life spending step-down ("retirement smile")
  - State Pension age & Triple-Lock escalation toggle
  - Property allocation, rental yield, and downsizing equity release
  - Automatic 90%-confidence **Safe Annual Spend / Safe Withdrawal Rate (SWR)** calculation
- **Interactive High-DPI Charting Suite**:
  1. **Monte Carlo Wealth Fan Chart** (5th–95th, 10th–90th, and 25th–75th percentile bands + sample spaghetti trajectories)
  2. **Solvency Survival Curve & Depletion Age Histogram**
  3. **Annual Cashflow & Income Breakdown** (Median vs. 10th Percentile Stress trajectory)
  4. **Historical Cohort Backtest (1928–2025)** & Macroeconomic Series Explorer
- **Historical Data Manager**:
  - Inspect and edit annual historical returns in-browser or import custom CSV datasets (`year,equity,interest,property,inflation`).

## Quick Start

Open `index.html` directly in any modern browser, or serve locally:

```bash
npx serve .
```
