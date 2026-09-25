# HedgeLab — Project Overview

## 1. Vision

HedgeLab is a long-term personal laboratory for learning finance, quantitative research, and production-quality software engineering by building the systems rather than merely reading about them.

The project should eventually resemble a miniature research/trading stack with:

- market data collection
- company/fundamental research
- valuation tools
- portfolio management
- technical and quantitative indicators
- strategy definitions
- backtesting
- risk analysis
- options analytics
- fixed-income analytics
- simulated exchange/order infrastructure
- banking/financial-system simulations
- a unified research platform

The user wants to become capable of moving comfortably between software engineering and finance/quantitative concepts. The project therefore has two equally important goals:

1. **Engineering depth:** Java, Spring Boot, PostgreSQL, React, TypeScript, distributed/system design, testing, APIs, data modelling, performance.
2. **Finance depth:** markets, accounting, valuation, bonds, derivatives, portfolios, statistics, risk, quantitative strategy research.

## 2. The project philosophy

HedgeLab should not be built as a giant tutorial dump. Each feature should answer:

> What financial problem does this solve?

Then:

> What mathematics or rules define it?

Then:

> How do we implement that cleanly?

Then:

> How do we know the implementation is correct?

This makes HedgeLab a learning laboratory rather than a generic CRUD application.

## 3. Current stage

The active mini-project is **Market Explorer**.

Market Explorer is the foundational market-data component. It should eventually support:

- company search
- symbol discovery
- historical OHLCV ingestion
- persistent market data
- price charts
- candlestick charts
- volume charts
- performance metrics
- technical indicators
- indicator panels
- eventually signal generation
- eventually strategy/backtest integration

## 4. Target user journey

```text
Search a company
       ↓
Select a listing/symbol
       ↓
Fetch/store historical market data
       ↓
View OHLCV
       ↓
Study price behavior
       ↓
View returns/volatility
       ↓
Apply indicators
       ↓
Investigate signals
       ↓
Build a strategy
       ↓
Backtest it
       ↓
Measure performance and risk
```

## 5. Long-term project map

### A. Market Explorer

Purpose: market-data foundation and market visualization.

Core capabilities:

- company search
- symbol normalization
- historical price ingestion
- OHLCV storage
- line charts
- candlesticks
- volume
- corporate-event handling later
- market metrics
- technical indicators

### B. Company Detective

Purpose: understand companies as businesses.

Planned capabilities:

- company profile
- sector/industry
- financial statements
- revenue history
- EBITDA
- EBIT
- net income
- free cash flow
- margins
- growth rates
- balance-sheet structure
- debt
- cash
- shares outstanding
- management/ownership information where reliable data is available

### C. Valuator

Purpose: learn valuation properly.

Methods:

- DCF
- FCFF
- FCFE
- Gordon Growth
- terminal value
- multiples
- P/E
- EV/EBITDA
- EV/EBIT
- P/B
- PEG
- comparable-company analysis
- sensitivity tables
- scenario analysis

### D. Bondsmith

Purpose: fixed-income laboratory.

Topics:

- bond pricing
- coupon vs yield
- YTM
- current yield
- duration
- modified duration
- convexity
- yield curve
- spot rates
- forward rates
- bootstrapping
- credit spreads
- interest-rate risk

### E. Portfolio

Purpose: portfolio construction and analysis.

Topics:

- positions
- weights
- cost basis
- realized/unrealized P&L
- portfolio return
- benchmark comparison
- covariance
- correlation
- diversification
- beta
- tracking error
- Sharpe
- Sortino
- Calmar
- drawdown

### F. Strategy Lab

Purpose: define strategies in a reusable way.

Examples:

- moving-average crossover
- momentum
- mean reversion
- RSI-based research
- MACD-based research
- breakout
- volatility filter
- factor strategies
- multi-signal strategies

### G. Backtester

Purpose: execute historical simulations correctly.

Required concepts:

- event loop
- order creation
- fills
- cash accounting
- positions
- transaction costs
- slippage
- market hours
- corporate actions
- look-ahead bias
- survivorship bias
- data leakage
- warm-up periods
- performance attribution

### H. Options Lab

Purpose: learn derivatives quantitatively.

Topics:

- calls/puts
- intrinsic/time value
- payoff diagrams
- put-call parity
- Black-Scholes
- implied volatility
- Greeks
- volatility smile
- volatility surface
- binomial tree
- American vs European exercise

### I. Risk Lab

Purpose: understand portfolio and market risk.

Topics:

- volatility
- beta
- VaR
- expected shortfall
- stress tests
- scenario analysis
- drawdown
- factor exposure
- concentration
- liquidity risk
- correlation breakdown

### J. Mini Exchange

Purpose: understand market infrastructure.

Potential components:

- order book
- bids/asks
- limit orders
- market orders
- matching engine
- price-time priority
- trades
- order state
- cancellations
- simulated participants
- market data feed

### K. Bank Lab

Purpose: understand banking systems and financial balance sheets.

Potential topics:

- deposits
- loans
- amortization
- interest income
- net interest margin
- reserves
- capital ratios
- liquidity
- credit risk

### L. HedgeLab Platform

The eventual unified system:

```text
                    HedgeLab Platform
                           │
       ┌───────────────────┼───────────────────┐
       ▼                   ▼                   ▼
 Market Data          Company Data        Macro Data
       │                   │                   │
       └───────────────────┼───────────────────┘
                           ▼
                    Research Engine
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
       Valuation       Indicators       Portfolio
          │                │                │
          └────────────────┼────────────────┘
                           ▼
                     Strategy Engine
                           │
                           ▼
                       Backtester
                           │
             ┌─────────────┼─────────────┐
             ▼             ▼             ▼
           Return        Risk         Attribution
                           │
                           ▼
                     Research UI
```

## 6. Non-goals for the current stage

Do not jump to:

- live trading
- broker execution
- real-money portfolio management
- complex ML prediction
- high-frequency infrastructure
- microservices for the sake of microservices
- premature cloud deployment

The first goal is a correct local research stack.

## 7. Success criteria for HedgeLab

The project should eventually let the user answer questions like:

- What happened to this company's stock?
- How volatile was it?
- What were the historical returns?
- What do the financial statements say?
- What is a reasonable valuation range?
- How would this portfolio have behaved?
- How does a strategy perform after realistic costs?
- What risks explain its returns?
- What happens under adverse scenarios?
- Can every result be reproduced from stored data and code?

