# HedgeLab — Active Backlog

This is the working checklist for the next sessions.

## P0 — Must verify before adding more features

### Market Explorer correctness

- [ ] Verify latest `MarketDataIngestionService` compiles.
- [ ] Verify selecting a new company such as TCS automatically fetches historical data.
- [ ] Verify company row is created when missing.
- [ ] Verify OHLCV rows are persisted.
- [ ] Verify a second request does not create duplicates.
- [ ] Verify graph displays the newly ingested symbol.
- [ ] Verify requested date range actually affects returned data.
- [ ] Verify an empty/invalid symbol gives a meaningful error.
- [x] Preserve exchange-specific and international Yahoo symbols during selection.
- [x] Add exchange-aware selected listing context to the Market Explorer header.
- [x] Distinguish Yahoo provider failures from unknown symbols.
- [x] Validate market-data symbols and date ranges before provider calls.
- [x] Normalize symbols consistently across ingestion and persistence workflows.
- [x] Make symbol normalization locale-safe and prefer exact Yahoo listings.

## P1 — Fix API contract

- [x] Verify `StockPricePageResponse` implementation.
- [x] Remove/resolve `PageImpl` serialization warning.
- [x] Keep frontend `StockPricePage` type aligned with backend response.
- [x] Add a consistent error response model.
- [x] Add proper HTTP status codes for not-found cases.
- [x] Surface structured API errors in the frontend.
- [x] Extract reusable metric and indicator toolbar components.
- [x] Extract reusable line chart workspace component.
- [x] Extract reusable command palette component.
- [x] Make frontend API base URL environment-configurable.

## P1 — Chart completion

- [ ] Verify line chart.
- [ ] Verify candlestick chart.
- [x] Implement volume chart panel.
- [ ] Verify volume chart.
- [ ] Verify chart resize.
- [ ] Verify date ordering.
- [ ] Verify timestamps are converted correctly.
- [x] Add chart legend/labels.
- [x] Add selected-period display.
- [x] Add 1M/3M/6M/1Y/5Y/custom controls.
- [x] Separate price overlays from lower indicator studies.

## P1 — Product shell

- [x] Add scalable HedgeLab module navigation
- [x] Add command palette entry point (Ctrl/Cmd+K)
- [x] Keep planned modules honest and visibly distinct from implemented features
- [ ] Verify shell and responsive behavior in browser
- [ ] Extract shared chart and workspace components from the Market Explorer screen

## P1 — Metrics

- [x] Verify metrics service.
- [x] Add metrics endpoint.
- [x] Add frontend `getMetrics()` API.
- [x] Add metrics cards.
- [x] Format returns as percentages.
- [x] Format price and volume correctly.

### Status note

The market metric flow is implemented in both backend and frontend and the frontend compiles cleanly. This is an IMPLEMENTED milestone that still needs live browser verification against the running app before it is marked fully VERIFIED end-to-end.

Metrics:

```text
last price
last daily return
period return
period high
period low
average volume
daily volatility
annualized volatility
```

## P1 — Indicator engine

Create a reusable indicator package/module.

### SMA

- [ ] SMA 20
- [ ] SMA 50
- [ ] SMA 200
- [ ] unit tests

### EMA

- [ ] EMA 12
- [ ] EMA 20
- [ ] EMA 26
- [ ] unit tests

### RSI

- [ ] implement Wilder RSI
- [ ] hand-calculated fixture
- [ ] unit tests
- [ ] dedicated frontend panel
- [ ] 30/70 reference guides

### MACD

- [ ] EMA12
- [ ] EMA26
- [ ] MACD line
- [ ] Signal EMA9
- [ ] Histogram
- [ ] unit tests
- [ ] dedicated frontend panel

## P2 — Additional indicators

- [x] Bollinger Bands
- [x] ATR
- [x] Stochastic oscillator
- [x] ROC
- [x] OBV
- [x] volume SMA
- [x] rolling volatility
- [ ] rolling volatility

## P2 — Signals

- [x] Add observation-only SMA20/SMA50 crossover detector
- [x] Add signal observation panel
- [x] Define reusable backend signal domain
- [x] Add read-only SMA crossover signal API
- [x] Connect frontend signal panel to backend signal API
- [x] Display recent crossover observation history
- [ ] Add signal event persistence/API

Build a signal domain distinct from orders.

Potential signal types:

```text
SMA_CROSSOVER
EMA_CROSSOVER
RSI_OVERBOUGHT
RSI_OVERSOLD
RSI_DIVERGENCE
MACD_CROSSOVER
MACD_ZERO_CROSS
BOLLINGER_TOUCH
BREAKOUT
VOLATILITY_BREAKOUT
```

## P2 — Strategy Lab

First strategy:

```text
SMA20 / SMA50 crossover
```

Define:

- long entry
- exit
- no-position behavior
- execution timing
- position sizing
- costs

Then compare with buy-and-hold.

## P2 — Backtester

- [ ] historical event loop
- [ ] strategy callback
- [ ] order model
- [ ] fill model
- [ ] portfolio state
- [ ] cash ledger
- [ ] position ledger
- [ ] trade ledger
- [ ] fees
- [ ] slippage
- [ ] end-of-run summary

## P2 — Backtest analytics

- [ ] cumulative return
- [ ] CAGR
- [ ] volatility
- [ ] Sharpe
- [ ] Sortino
- [ ] max drawdown
- [ ] win rate
- [ ] profit factor
- [ ] turnover
- [ ] exposure
- [ ] benchmark comparison

## P3 — Data quality

- [ ] data validation layer
- [ ] OHLC sanity checks
- [ ] null checks
- [ ] duplicate detection
- [ ] missing-session analysis
- [ ] corporate actions
- [ ] split/dividend adjustment model

## P3 — Company Detective

- [ ] company profile
- [ ] fundamentals
- [ ] income statement
- [ ] balance sheet
- [ ] cash flow
- [ ] margins
- [ ] growth
- [ ] debt
- [ ] FCF

## P3 — Valuator

- [ ] DCF
- [ ] WACC
- [ ] terminal value
- [ ] FCFF
- [ ] FCFE
- [ ] multiples
- [ ] sensitivity analysis
- [ ] scenario analysis

## P3 — Portfolio

- [ ] portfolio model
- [ ] positions
- [ ] transactions
- [ ] P&L
- [ ] returns
- [ ] benchmark
- [ ] covariance
- [ ] correlation
- [ ] optimization research

## P3 — Risk Lab

- [ ] beta
- [ ] factor exposure
- [ ] VaR
- [ ] expected shortfall
- [ ] stress testing
- [ ] drawdown analysis
- [ ] concentration
- [ ] liquidity

## P4 — Bondsmith

- [ ] bond pricing
- [ ] YTM
- [ ] duration
- [ ] modified duration
- [ ] convexity
- [ ] yield curve
- [ ] bootstrapping

## P4 — Options Lab

- [ ] payoff engine
- [ ] Black-Scholes
- [ ] Greeks
- [ ] implied volatility
- [ ] volatility surface
- [ ] binomial tree

## P4 — Mini Exchange

- [ ] order model
- [ ] order book
- [ ] matching engine
- [ ] trade engine
- [ ] market-data feed
- [ ] simulated participants

## P4 — Bank Lab

- [ ] loans
- [ ] amortization
- [ ] deposits
- [ ] interest accrual
- [ ] credit risk
- [ ] liquidity
- [ ] capital

## P5 — Platform engineering

- [ ] integration tests
- [ ] Testcontainers
- [ ] OpenAPI
- [ ] database migrations
- [ ] observability
- [ ] caching
- [ ] scheduled ingestion
- [ ] async jobs
- [ ] CI/CD
- [ ] reproducible research runs
- [ ] experiment registry

## Definition of done for each backlog item

An item should not be marked complete until:

```text
code exists
AND
compile/test passes
AND
behavior is verified
AND
financial meaning is documented
AND
relevant documentation is updated
```

