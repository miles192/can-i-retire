# <img src="logo.svg" alt="Can I Retire Logo" width="38" align="center" /> Can I Retire (`can-i-retire`)

> ⚠️ **Important Financial Disclaimer — Illustrative Purposes Only**
>
> This application and its Monte Carlo stress projections are provided **strictly for illustrative and educational modelling purposes only**. Nothing in this repository or web app constitutes financial, investment, tax, legal, or retirement planning advice.
>
> **Real-life financial and retirement decisions should always be made with the help of a qualified, regulated, and licensed financial advisor—not some guy off the internet.**
>
> Historical returns (equities, interest rates, property prices, and inflation) and stochastic simulations do not guarantee future performance. The authors and contributors accept no liability whatsoever for any financial loss, action, or life decision taken in reliance on these projections.

An interactive **Retirement Longevity & Multi-Asset Monte Carlo Stress Forecaster** web application with an **extensible Historical Dataset Plugin Framework**. Users can switch between regional macroeconomic datasets—currently **United Kingdom (UK, default)** and **United States (US)**—simulating pension pot sustainability across thousands of macroeconomic trajectories using multi-source verified historical data (1928–2025) across regional/global equities, government bonds, cash interest rates, housing prices, precious metal commodities (**Gold, Silver, Platinum**), **Cryptocurrency (Bitcoin)**, regional CPI inflation, and public pension / Social Security rules.

## Extensible Historical Dataset Plugin Framework

Historical datasets are modular plugins registered with `window.HistoricalDatasetRegistry` (`datasets/registry.js`), layered over shared global asset series (`datasets/shared-global-data.js`):

- `datasets/registry.js` — Plugin registry (`register`, `get`, `getAll`, `getDefault`, `getData`, `getColumns`)
- `datasets/shared-global-data.js` — Shared global annual series (1928–2025): S&P 500 (`usEquity`), MSCI World (`globalEquity`), Gold, Silver, Platinum, and Bitcoin (`crypto`)
- `datasets/uk.js` — **United Kingdom (UK)** plugin *(default)*: BoE Bank Rate, UK ONS CPI, Nationwide UK HPI, UK Gilts, FTSE All-Share (`usEquity` + `ukEquity` + `globalEquity` stock mix), UK State Pension Triple-Lock, GBP (`£`), and UK stress scenarios
- `datasets/us.js` — **United States (US)** plugin: US 3-Month T-Bill Rate, US BLS CPI-U, Case-Shiller US HPI, US 10-Year Treasuries (`usEquity` + `globalEquity` stock mix), US Social Security CPI-COLA, USD (`$`), and US stress scenarios

### Adding a New Regional Dataset Plugin

To add another country or region (e.g., Europe, Australia, Canada, Japan):
1. Create `datasets/<id>.js` and call `window.HistoricalDatasetRegistry.register({ id, name, shortName, flag, currency, equityMarkets, macroAssets, publicPension, ui, regionalData, stressScenarios })`.
2. Add `<script src="datasets/<id>.js"></script>` in `index.html` after `datasets/shared-global-data.js`.
3. The header dataset switcher, equity region sliders, currency symbols, stress presets, charts, calibration table, and CSV Data Manager automatically adapt to the new plugin.

## Historical Data Sources & Validation Policy

Because retirement longevity planning is a life-critical financial decision, **no historical return data is invented, extrapolated, or backfilled** for years prior to an asset's verified benchmark inception. Any year where a verified primary benchmark series is unavailable is explicitly set to `null` (and empty `""` in exported CSVs).

### Shared Global Series (All Plugins)

| Series Key | Asset Series | Verified Coverage | Valid Years | Primary Sources & License |
| :--- | :--- | :---: | :---: | :--- |
| `usEquity` | **US Shares** (Broad Large-Cap Total Return incl. Dividends) | `1928–2025` | 98 | Historical US Large-Cap Total Return compilation |
| `globalEquity` | **Global Shares** (Developed Markets Gross Total Return incl. Dividends) | `1970–2025` (`1928–1969: null`) | 56 | Historical Global Developed Markets Total Return |
| `gold` | **Gold Bullion** (Dec-to-Dec Annual % Change) | `1961–2025` (`1928–1960: null`) | 65 | World Bank Commodity Price Data ("The Pink Sheet", **CC BY 4.0**) |
| `silver` | **Silver Bullion** (Dec-to-Dec Annual % Change) | `1961–2025` (`1928–1960: null`) | 65 | World Bank Commodity Price Data ("The Pink Sheet", **CC BY 4.0**) |
| `platinum` | **Platinum Bullion** (Dec-to-Dec Annual % Change) | `1961–2025` (`1928–1960: null`) | 65 | World Bank Commodity Price Data ("The Pink Sheet", **CC BY 4.0**) |
| `crypto` | **Cryptocurrency** (Spot Bitcoin Full Calendar-Year Return %) | `2011–2025` (`1928–2010: null`) | 15 | Public spot Bitcoin calendar-year market returns |

### United Kingdom (`uk`, Default) Regional Series

| Series Key | Asset / Macro Series | Verified Coverage | Valid Years | Primary Sources & License |
| :--- | :--- | :---: | :---: | :--- |
| `ukEquity` | **UK Shares** (Broad-Market Annual Total Return) | `1970–2025` (`1928–1969: null`) | 56 | Historical UK Broad-Market Equity Total Return |
| `govBonds` (`gilts`) | **UK 10-Year Gilts** (Synthetic 10Y Constant-Maturity Total Return %) | `1985–2025` (`1928–1984: null`) | 41 | Derived from Bank of England 10-Year Nominal Par Yield (`IUAMNPY`, **UK OGL v3.0**) |
| `cashInterest` (`ukInterest`) | **UK Base Interest Rate** (Bank of England Official Bank Rate Annual Average %) | `1928–2025` | 98 | Bank of England (`baserate.xls` / `IUMABEDR`, **UK OGL v3.0**) |
| `housing` (`ukHousing`) | **UK Housing** (HM Land Registry UK House Price Index Dec-to-Dec YoY %) | `1969–2025` (`1928–1968: null`) | 57 | HM Land Registry UK House Price Index (**UK OGL v3.0**) |
| `inflation` | **UK Inflation** (ONS Composite Price Index `1928–1988` & ONS Headline CPI `1989–2025`) | `1928–2025` | 98 | UK Office for National Statistics (**UK OGL v3.0**) |

### United States (`us`) Regional Series

| Series Key | Asset / Macro Series | Verified Coverage | Valid Years | Primary Sources & License |
| :--- | :--- | :---: | :---: | :--- |
| `govBonds` (`usTreasuries`) | **US 10-Year Treasury Bonds** (Constant-Maturity Annual Total Return %) | `1928–2025` | 98 | Federal Reserve / U.S. Treasury (**US Public Domain**) |
| `cashInterest` (`usTBill`) | **US 3-Month Treasury Bill** (Annual Average Rate %) | `1928–2025` | 98 | Federal Reserve / U.S. Treasury (**US Public Domain**) |
| `housing` (`usHousing`) | **US Housing** (FHFA U.S. House Price Index All-Transactions Q4 YoY %) | `1976–2025` (`1928–1975: null`) | 50 | Federal Housing Finance Agency (**US Public Domain**) |
| `inflation` | **US Inflation** (BLS CPI-U All Urban Consumers Annual Average % Change) | `1928–2025` | 98 | U.S. Bureau of Labor Statistics (**US Public Domain**) |

> **Reproducible Refresh**: Run `python3 scripts/update-open-gov-data.py` to re-fetch and recompute UK Housing (HM Land Registry), UK 10Y Gilts (Bank of England), US Housing (FHFA), and Gold/Silver/Platinum (World Bank Pink Sheet) directly from official government/IGO endpoints.

### How Missing (`null`) Pre-Benchmark Years Are Handled

1. **Summary Statistics & Pairwise Correlations (`computeStats`)**: Arithmetic mean, **Geometric CAGR** (annualized compound growth rate accounting for volatility drag), standard deviation, min/max, and pairwise correlations (both arithmetic and log-return `ln(1 + r/100)`) are calculated strictly over each series' verified non-`null` years and overlapping year pairs.
2. **Historical Cohort Backtests (`runHistoricalCohorts` & `computeAnnualPortfolioReturn`)**:
   - **No Circular Wrap-Around (`2025 → 1928`)**: Historical cohort survival rates and worst/median/best rankings are evaluated strictly across **complete, non-wrapped historical cohorts** whose full retirement horizon fits within `1928–2025` (e.g., `1928–1989` for a 37-year horizon). Partial modern cohorts (such as the `2000 Dot-Com Peak`, which has 26 years of verified data through `2025`) are simulated only over their actual elapsed years (`2000–2025`) and plotted up to `2025` without splicing into `1928`.
   - **Pre-Benchmark Year Weight Redistribution**: When replaying a historical cohort year prior to an asset's benchmark start (for example, before 2011 for Crypto, before 2007 for UK Gilts, before 1970 for UK/Global Shares, or before 1953 for UK Housing), the unavailable series is never given a fabricated return—instead, sub-weights within Equities or Commodities normalize across available series in that year, and any unavailable top-level asset class weight is proportionally redistributed across the active asset classes with verified data in that year.
3. **Future Retirement Monte Carlo Simulations (`generateMacroPath`)**:
   - **Synchronized Block Bootstrap (No `2025 → 1928` Wrap)**: Contiguous 3-year blocks are sampled strictly within `0 .. N - blockSize`. When a sampled pre-1972 or pre-2011 block contains `null` values for newer benchmarks, all missing series in that year draw from a **single synchronized fallback block** (`post1972Rows` or `modernRows`) so cross-asset correlations are preserved.

## Features

- **Selectable Regional Historical Datasets (Extensible Plugin Architecture)**:
  - Switch seamlessly between **UK (Default, `£`)** and **US (`$`)** historical macroeconomic datasets from the top navigation bar.
  - **UK Stock Mix**: Configurable blend of **US Shares (S&P 500)**, **UK Shares (FTSE All-Share)**, and **Global Shares (MSCI World)** alongside UK Gilts, BoE Base Rate, Nationwide UK Housing, UK ONS Inflation, and UK State Pension Triple-Lock.
  - **US Stock Mix**: Configurable blend of **US Shares (S&P 500)** and **Global Shares (MSCI World)** alongside US 10-Year Treasuries, US 3-Month T-Bills, Case-Shiller US Housing, US BLS CPI-U Inflation, and US Social Security CPI-COLA.
- **Flexible Portfolio & Sub-Allocation Controls**:
  - **Top-Level Asset Class Mix (100%)**: Stocks, Government Bonds (UK Gilts / US Treasuries), Cash / Base Interest (BoE Rate / US T-Bills), Housing / Property, Precious Metal Commodities, and Crypto
  - **Investment Region Breakdown (% of Stocks)**: Dynamically rendered from the active dataset plugin with live effective portfolio weight calculation
  - **Commodities Breakdown (% of Metals)**: Gold %, Silver %, and Platinum % (with live effective portfolio weight calculation)
- **Monte Carlo Simulation Engine**:
  - **Historical Block Bootstrap** (preserves multi-year inflation and sequence-of-returns clustering across all active series)
  - **Log-Normal Correlated Parametric Monte Carlo** (Cholesky decomposition in log-return space `ln(1 + r/100)` across all active asset classes and inflation, naturally capturing volatility drag $\mu - \frac{1}{2}\sigma^2$)
  - **IID Historical Sampling**
- **Region-Aware Stress Scenario Overlays**:
  - *Baseline Market Mix*
  - *1970s Stagflation Sequence (actual 1973–1977 UK or US stagflation shock)*
  - *2008 Global Financial Crisis + Low-Rate / ZIRP Decade*
  - *2022-Style Multi-Asset & Bond Shock (UK Gilt / US Treasury shock)*
  - *Persistent High Inflation (+3% Drift)*
- **Interactive High-DPI Charting Suite**:
  1. **Monte Carlo Wealth Fan Chart** (5th–95th, 10th–90th, and 25th–75th interpolated percentile bands + sample trajectories)
  2. **Solvency Survival Curve & Depletion Age Histogram**
  3. **Annual Cashflow & Income Breakdown** (Median vs. 10th Percentile Stress trajectory)
  4. **Historical Backtest & Multi-Asset Series Explorer (1928–2025)** with views for Cohort Trajectories, Regional Shares, Regional Macro (Interest, Bonds, Housing & CPI), and Commodities & Crypto
- **Historical Data Manager**:
  - Inspect and edit all active annual historical series in-browser or import/export custom CSV datasets for the selected region.
- **Installable Offline PWA & Mobile Experience**:
  - Works 100% offline via a precaching Service Worker (`sw.js`) and Web App Manifest (`manifest.webmanifest`) with PNG & maskable icons.
  - Mobile-friendly single-pane switcher (**Forecast & Charts** vs **Edit Parameters**), touch-interactive chart tooltips, safe-area inset support, automatic on-device `localStorage` persistence (with *Reset Saved Defaults*), and a dedicated [Privacy Policy](privacy.html).

## Quick Start & Sharing with Non-Developers

### Local Development
Open `index.html` directly in any modern browser, or serve locally (required to test Service Worker offline caching):

```bash
npx serve .
```

### Share Publicly via GitHub Pages (Free)
1. In your GitHub repository, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
3. Share the resulting HTTPS URL (e.g., `https://miles192.github.io/can-i-retire/`). Visitors on iOS, Android, Windows, or macOS can use it immediately in their browser or tap **Add to Home Screen / Install App** to install it as an offline standalone app.

## Data Attribution & Non-Affiliation Notice

- **UK Public Sector Information (UK OGL v3.0)**: Contains public sector information from the Office for National Statistics (ONS CPI), Bank of England (Official Bank Rate & 10-Year Nominal Par Gilt Yield `IUAMNPY`), and HM Land Registry (UK House Price Index), licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- **US Public-Domain Data**: US inflation (BLS CPI-U), US Treasury rates (Federal Reserve / U.S. Treasury), and US Housing (FHFA House Price Index) are US federal government public-domain works. *This product uses FHFA data but is neither endorsed nor certified by FHFA.*
- **Precious Metals (CC BY 4.0)**: Historical Gold, Silver, and Platinum annual returns (1961–2025) are derived from World Bank Commodity Price Data ("The Pink Sheet"), licensed under [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). This is an adaptation of an original work by The World Bank; views and results are solely those of this application and are not endorsed by The World Bank.
- **Non-Affiliation**: *Can I Retire* is an independent project and is not affiliated with, sponsored by, or endorsed by any government agency, statistical body, index provider, or financial institution.


