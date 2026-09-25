# HedgeLab — Architecture and Engineering Design

## 1. Current Market Explorer architecture

```text
                         React + TypeScript
                                │
                                │ Axios / JSON
                                ▼
                    Spring Boot REST API
                                │
             ┌──────────────────┴──────────────────┐
             ▼                                     ▼
        CompanyController                    MarketDataController
             │                                     │
             ▼                                     ▼
       CompanyService                    MarketDataIngestionService
             │                         ┌───────────┴───────────┐
             ▼                         ▼                       ▼
   CompanyRepository            StockPriceRepository     MarketDataProvider
             │                         │                       │
             │                         │                       ▼
             │                         │             YahooMarketDataProvider
             └───────────────┬─────────┘                       │
                             ▼                                 ▼
                         PostgreSQL                       Yahoo Finance
```

## 2. Layer responsibilities

### Controller

Responsibilities:

- HTTP mapping
- path/query/body parameters
- validation boundary
- converting service output to HTTP response
- no finance calculations
- no database access

Bad:

```java
controller -> repository
```

Good:

```text
controller -> service -> repository/provider
```

### DTO

DTOs define external data contracts.

Do not expose JPA entities directly from REST endpoints unless there is a deliberate reason.

Why:

- avoids accidental persistence coupling
- prevents lazy-loading serialization surprises
- keeps API stable when entities evolve
- makes public response shape explicit

### Service

Responsibilities:

- domain workflows
- validation beyond simple bean validation
- coordination of repositories/providers
- financial calculations where appropriate
- transaction boundaries

### Repository

Responsibilities:

- persistence queries
- database-specific retrieval patterns
- no external HTTP calls
- no user-interface logic

### Provider

The market-data provider abstraction is important.

```java
public interface MarketDataProvider {
    List<MarketCandle> getHistoricalPrices(...);
}
```

This lets future providers be introduced without rewriting the service layer.

Potential future providers:

```text
Yahoo
Stooq
Alpha Vantage
Polygon
Twelve Data
Broker APIs
Paid institutional feeds
```

Only introduce a provider when its reliability/licensing/access characteristics make sense.

## 3. Data flow — historical prices

```text
Frontend
  │
  │ GET /api/market-data/TCS/history
  ▼
Controller
  │
  ▼
MarketDataIngestionService
  │
  ├── check Company
  │
  ├── check stored historical candles
  │
  ├── fetch missing data through MarketDataProvider
  │
  ├── deduplicate
  │
  └── return page
  ▼
Controller
  │
  ▼
JSON
  │
  ▼
React chart
```

## 4. Data model

### Company

```text
Company
-------
id           BIGINT PK
symbol       VARCHAR(20) UNIQUE NOT NULL
name         VARCHAR(150) NOT NULL
exchange     VARCHAR(20)
sector       VARCHAR(100)
```

### StockPrice

```text
StockPrice
----------
id           BIGINT PK
company_id   BIGINT FK NOT NULL
open         NUMERIC(19,6)
high         NUMERIC(19,6)
low          NUMERIC(19,6)
close        NUMERIC(19,6)
volume       BIGINT
timestamp    TIMESTAMP/instant
```

Constraint:

```text
UNIQUE(company_id, timestamp)
```

Index:

```text
(company_id, timestamp)
```

## 5. Why timestamp is part of uniqueness

Daily data should contain one candle per company per trading timestamp.

Without uniqueness, repeated ingestion could create:

```text
TCS 2026-01-10
TCS 2026-01-10
TCS 2026-01-10
...
```

That would corrupt calculations.

The database therefore acts as a second line of defense even though the application checks for duplicates.

## 6. Idempotent ingestion

Desired property:

```text
ingest(same symbol, same date range)
```

should not duplicate existing candles.

Currently this is handled using:

```text
existsByCompanyIdAndTimestamp
```

plus the database unique constraint.

Future optimization: replace one-query-per-candle duplicate checks with batch/upsert strategies when data volume becomes significant.

## 7. Transaction boundaries

Historical ingestion is transactional.

Reason:

If a bulk ingestion operation fails halfway through, transaction behavior should be deliberate rather than accidental.

As scale increases, consider batching and chunked transactions for very large ranges.

## 8. API design principles

Use resource-oriented endpoints:

```text
/api/companies
/api/companies/search
/api/market-data/{symbol}/history
/api/market-data/{symbol}/metrics
```

Avoid putting business calculations directly into URL handlers.

## 9. Stable pagination response

Do not rely on serializing framework internals such as `PageImpl` as the permanent public API contract.

Preferred response:

```json
{
  "content": [],
  "page": 0,
  "size": 1000,
  "totalElements": 250,
  "totalPages": 1
}
```

This is explicit and stable.

## 10. Frontend architecture direction

Current small app:

```text
App.tsx
api.ts
indicators.ts
```

As the UI grows, split into:

```text
src/
├── api/
│   ├── companies.ts
│   ├── marketData.ts
│   └── metrics.ts
│
├── components/
│   ├── CompanySearch.tsx
│   ├── DateRangeSelector.tsx
│   ├── PriceChart.tsx
│   ├── CandlestickChart.tsx
│   ├── VolumeChart.tsx
│   ├── MetricsCards.tsx
│   ├── RsiPanel.tsx
│   └── MacdPanel.tsx
│
├── indicators/
│   ├── sma.ts
│   ├── ema.ts
│   ├── rsi.ts
│   └── macd.ts
│
├── pages/
│   └── MarketExplorer.tsx
│
├── types/
│   └── market.ts
│
└── App.tsx
```

Do not perform this refactor prematurely. Split components when the existing file becomes difficult to reason about.

## 11. Indicator engine direction

Long-term indicator architecture:

```text
HistoricalPrice[]
       │
       ▼
IndicatorEngine
       │
       ├── SMA
       ├── EMA
       ├── RSI
       ├── MACD
       ├── ATR
       ├── Bollinger Bands
       └── future indicators
       │
       ▼
IndicatorSeries
```

The backtester should consume indicator outputs through a clean interface rather than importing React/frontend code.

## 12. Strategy architecture direction

The first abstraction should eventually resemble:

```text
Strategy
  ├── initialize()
  ├── onBar(...)
  ├── onSignal(...)
  └── finalize()
```

But do not lock this interface until the first backtest is understood.

The backtester needs:

- bars
- current position
- cash
- orders
- fills
- transaction costs
- slippage
- portfolio value

## 13. Backtest architecture

```text
Historical Data
     ↓
Chronological Event Loop
     ↓
Strategy
     ↓
Signal
     ↓
Order
     ↓
Execution Simulator
     ↓
Portfolio State
     ↓
Performance Engine
     ↓
Risk Engine
```

## 14. Avoiding look-ahead bias

Critical rule:

A strategy must only use information available at the time the decision is made.

Bad example:

```text
Use today's closing price to calculate a signal
and assume the position was purchased at today's close
without modeling when that close became known.
```

Backtesting must explicitly define signal timing and execution timing.

## 15. Future database direction

Eventually the system will need separate domains for:

```text
market data
fundamental data
corporate actions
portfolio
orders
trades
strategies
backtests
risk metrics
```

Do not add all these tables to Market Explorer now.

Build incrementally.

