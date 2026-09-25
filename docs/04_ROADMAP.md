# HedgeLab — Complete Development Roadmap

## 1. Roadmap philosophy

Build from foundations toward research infrastructure.

```text
Data
 ↓
Understanding
 ↓
Metrics
 ↓
Indicators
 ↓
Signals
 ↓
Strategies
 ↓
Backtesting
 ↓
Risk
 ↓
Portfolio
 ↓
Valuation / Fundamentals / Derivatives
 ↓
Unified Platform
```

## 2. Phase 0 — Infrastructure foundation

### Goals

- Java 17
- Spring Boot
- Maven
- PostgreSQL
- Docker
- React + TypeScript + Vite
- Git/GitHub
- local development workflow

### Status

Mostly complete.

### Exit criteria

- backend starts
- DB connects
- frontend starts
- frontend can call backend
- data survives restarts

## 3. Phase 1 — Market Explorer foundation

### A. Company data

- [x] Company entity
- [x] Company repository
- [x] Company request DTO
- [x] Company response DTO
- [x] validation
- [x] duplicate symbol protection
- [x] company search abstraction
- [ ] reliable company metadata enrichment
- [ ] exchange/listing selection UI

### B. Market data

- [x] StockPrice entity
- [x] OHLCV storage
- [x] timestamp
- [x] duplicate protection
- [x] historical provider interface
- [x] Yahoo chart provider
- [x] Yahoo HTTP/1.1 workaround
- [ ] robust error handling for provider failures
- [ ] request throttling/caching
- [ ] corporate actions model

### C. Historical ingestion

- [x] ingestion service concept
- [x] historical endpoint
- [x] database persistence
- [ ] verify auto-ingest of newly selected companies
- [ ] partial-range missing-data detection
- [ ] efficient batch insert/upsert
- [ ] provider retry policy

## 4. Phase 2 — Market Explorer UI

- [x] search input
- [x] company result selection
- [x] date filters
- [x] line chart
- [x] Recharts
- [x] Lightweight Charts installed
- [ ] verify candlestick chart
- [ ] verify volume chart
- [ ] polished range controls
- [ ] loading state
- [ ] empty state
- [ ] provider-error state
- [ ] company summary header
- [ ] performance cards

## 5. Phase 3 — Metrics

Implement and explain:

- [ ] last price
- [ ] daily return
- [ ] cumulative return
- [ ] period high
- [ ] period low
- [ ] average volume
- [ ] daily volatility
- [ ] annualized volatility
- [ ] rolling volatility
- [ ] rolling return

UI:

```text
Last
Daily Return
Period Return
Volatility
52W High
52W Low
Avg Volume
```

## 6. Phase 4 — Technical indicator engine

### Trend

- [ ] SMA
- [ ] EMA
- [ ] WMA
- [ ] price relative to moving average

### Momentum

- [ ] RSI
- [ ] MACD
- [ ] Stochastic oscillator
- [ ] ROC

### Volatility

- [ ] Bollinger Bands
- [ ] ATR
- [ ] rolling volatility

### Volume

- [ ] volume SMA
- [ ] OBV
- [ ] volume-price relationships

### Architecture

Move calculations into backend/shared quantitative logic instead of leaving important business calculations only in React.

## 7. Phase 5 — Signal engine

Design signal events separately from strategies.

Examples:

```text
SMA crossover
EMA crossover
RSI threshold event
RSI divergence candidate
MACD crossover
MACD zero-line cross
Bollinger band touch
volatility breakout
```

Signal structure should eventually describe:

```text
symbol
timestamp
signal type
direction
indicator values
metadata
```

Do not immediately equate a signal with an order.

## 8. Phase 6 — First strategy

Implement one very simple strategy first.

Recommended first research strategy:

```text
20-day SMA crosses 50-day SMA
```

Define precisely:

- entry rule
- exit rule
- position size
- signal timing
- execution timing
- fees
- slippage
- no-trade behavior

Then test it.

## 9. Phase 7 — Backtester

### Required engine pieces

- historical feed
- chronological loop
- strategy callback
- order model
- fill simulator
- cash ledger
- position ledger
- portfolio valuation
- trade ledger
- transaction cost model
- slippage model

### Required safeguards

- no look-ahead bias
- no future leakage
- realistic execution
- explicit warm-up period
- clear treatment of missing bars
- reproducible runs

## 10. Phase 8 — Performance analytics

Implement:

- total return
- CAGR
- annualized volatility
- Sharpe ratio
- Sortino ratio
- maximum drawdown
- average trade
- win rate
- profit factor
- turnover
- exposure
- benchmark return
- alpha/beta where appropriate

## 11. Phase 9 — Risk Lab

Implement:

- historical volatility
- beta
- covariance
- correlation matrix
- VaR
- expected shortfall
- stress testing
- scenario analysis
- concentration risk
- liquidity proxies
- factor exposures

## 12. Phase 10 — Portfolio engine

Objects:

```text
Portfolio
Position
Transaction
Trade
CashLedger
Benchmark
```

Functions:

- allocate capital
- calculate holdings
- calculate weights
- calculate P&L
- calculate portfolio return
- compare benchmark
- rebalance
- risk attribution

## 13. Phase 11 — Company Detective

Add fundamental data.

Financial statements:

- income statement
- balance sheet
- cash-flow statement

Derived metrics:

- revenue growth
- gross margin
- EBITDA margin
- EBIT margin
- net margin
- ROE
- ROIC
- debt/equity
- interest coverage
- free cash flow

## 14. Phase 12 — Valuator

Implement:

### DCF

- revenue forecast
- margin assumptions
- tax
- reinvestment
- WACC
- terminal growth
- terminal value
- enterprise value
- equity value
- per-share value

### Multiples

- P/E
- EV/EBITDA
- EV/EBIT
- P/S
- P/B
- PEG

### Research features

- scenarios
- sensitivity analysis
- bull/base/bear cases
- implied assumptions

## 15. Phase 13 — Bondsmith

Implement:

- bond cash flows
- price
- YTM
- duration
- modified duration
- convexity
- yield curve
- spot curve
- forward curve
- credit spread

## 16. Phase 14 — Options Lab

Implement:

- payoff diagrams
- call/put pricing
- put-call parity
- Black-Scholes
- Greeks
- implied volatility
- volatility smile
- volatility surface
- binomial tree
- American option exercise

## 17. Phase 15 — Mini Exchange

Implement a simulated exchange:

```text
Order
OrderBook
MatchingEngine
Trade
Participant
MarketDataFeed
```

Order types:

- market
- limit
- cancel

Matching rule:

```text
price-time priority
```

## 18. Phase 16 — Bank Lab

Explore:

- deposits
- loans
- amortization
- interest accrual
- credit risk
- liquidity
- reserves
- capital
- net interest margin

## 19. Phase 17 — HedgeLab Platform

Unify all major domains with a common research UI and API.

Potential top-level areas:

```text
Dashboard
Markets
Companies
Valuation
Portfolio
Strategies
Backtests
Risk
Bonds
Options
Exchange
Research Notes
```

## 20. Engineering maturity roadmap

Eventually add:

- integration tests
- Testcontainers for PostgreSQL
- API documentation/OpenAPI
- structured logging
- metrics/observability
- caching
- asynchronous jobs for large ingestion
- scheduled data refresh
- database migrations
- containerized deployment
- CI/CD
- performance tests
- reproducible research runs
- experiment metadata
- data-version tracking

Do these after the domain behavior is correct.

