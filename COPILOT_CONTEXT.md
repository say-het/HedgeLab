# HedgeLab — Copilot Project Context

> **Purpose:** This file is the primary context document for GitHub Copilot / coding agents working on the HedgeLab project. Read this before changing code.

## 1. Project identity

**Project:** HedgeLab

**Current mini-project:** Market Explorer

**Root folder on Windows:**

```text
E:\HedgeLab
```

**Current backend project:**

```text
E:\HedgeLab\market-explorer
```

**Current frontend:**

```text
E:\HedgeLab\market-explorer\frontend
```

HedgeLab is a long-term personal learning and engineering project combining:

- software engineering
- backend engineering
- financial markets
- quantitative finance
- data engineering
- statistics
- algorithmic/quantitative research
- portfolio/risk concepts
- eventually backtesting and trading infrastructure

The goal is not to build a simple stock-price website. The goal is to progressively build a miniature research/trading platform while learning every major financial concept by implementing it.

## 2. Core philosophy

Use this loop for important financial functionality:

```text
Learn the concept
    ↓
Understand why it exists
    ↓
Understand/derive the mathematics
    ↓
Implement it from scratch
    ↓
Compare against a trusted reference/library
    ↓
Test on real historical data
    ↓
Try to break it
    ↓
Investigate discrepancies
    ↓
Document the result
    ↓
Integrate it into HedgeLab
```

Do not turn HedgeLab into a collection of copied indicator functions. The user wants to understand the finance and the engineering behind every major component.

## 3. User working style / engineering preferences

- Give exact steps and exact file names.
- Avoid randomly changing configurations that are already working.
- When fixing an issue, identify the root cause first.
- Prefer modern Java/Spring Boot patterns.
- User already knows MERN, so Spring explanations should emphasize Spring-specific concepts rather than generic REST/backend basics.
- Keep architecture clean and extensible.
- Prefer small, understandable components over premature abstractions.
- Do not hide finance mathematics behind libraries before the user understands the math.
- When there is uncertainty about whether a feature is implemented, check the code and state explicitly what is verified vs proposed.

## 4. Golden rules for future Copilot changes

### Never break known working infrastructure unnecessarily

The current PostgreSQL Docker mapping is intentionally:

```text
Host:      localhost:5433
Container: 5432
```

Do **not** casually change `5433` back to `5432`.

Current Spring datasource:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5433/market_explorer
spring.datasource.username=postgres
spring.datasource.password=postgres
```

### Do not assume all discussed code is already verified

The conversation contains code that was proposed but may not have been executed yet. The current state document explicitly separates:

- verified/working
- implemented but not yet verified
- planned

### Finance correctness comes before feature count

Do not add indicators or strategies simply to make the UI look sophisticated. Every metric needs a definition, formula, edge-case policy, test cases, and an explanation of what it does and does not mean.

### Avoid prediction language

Indicators should be treated as measurements/transforms of historical data, not as guaranteed predictors or buy/sell oracles.

## 5. Current technology stack

### Backend

- Java 17
- Spring Boot 4.1.1
- Spring Web MVC
- Spring Data JPA
- Hibernate 7.4.5.Final
- Maven
- Lombok
- Jakarta Validation
- Jackson
- PostgreSQL JDBC driver

### Database

- PostgreSQL 18.6
- Docker
- Docker Compose

### Frontend

- React
- TypeScript
- Vite
- Axios
- Recharts
- Lightweight Charts for candlesticks

### Future analytics

- Python is reserved for later analytics/research work where it provides clear value.
- Do not force Python into market-data ingestion merely because quantitative projects commonly use Python.

## 6. Current Docker database setup

`E:\HedgeLab\docker-compose.yml`

```yaml
services:
  postgres:
    image: postgres:18
    container_name: market-explorer-postgres
    environment:
      POSTGRES_DB: market_explorer
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5433:5432"
    volumes:
      - postgres_data:/var/lib/postgresql

volumes:
  postgres_data:
```

## 7. Current Spring configuration

`application.properties`

```properties
spring.application.name=market-explorer

spring.datasource.url=jdbc:postgresql://localhost:5433/market_explorer
spring.datasource.username=postgres
spring.datasource.password=postgres

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.open-in-view=false
```

## 8. Current high-level architecture

```text
                    MARKET EXPLORER

React + TypeScript + Vite
           │
           │ HTTP / JSON
           ▼
Spring Boot REST Controllers
           │
           ▼
DTO layer
           │
           ▼
Service layer
     ┌─────┴───────────────┐
     │                     │
     ▼                     ▼
Repository layer     Market Data Provider
     │                     │
     ▼                     ▼
PostgreSQL            Yahoo Finance
```

The intended market-data abstraction is:

```text
MarketDataProvider
        ↑
YahooMarketDataProvider
```

This abstraction exists so Yahoo does not become permanently embedded into the rest of the application.

## 9. Current domain model

### Company

Fields:

```text
id
symbol
name
exchange
sector
```

Symbol is unique.

### StockPrice

Fields:

```text
id
company
open
high
low
close
volume
timestamp
```

A unique constraint prevents duplicate candles for the same company and timestamp:

```text
(company_id, timestamp)
```

An index supports historical queries:

```text
(company_id, timestamp)
```

## 10. Current API concepts

### Company search

```http
GET /api/companies/search?q=TCS
```

The endpoint uses Yahoo's search endpoint to discover companies/symbols.

### Companies

```http
GET /api/companies
POST /api/companies
```

### Historical market data

```http
POST /api/market-data/{symbol}/historical?from=...&to=...
GET  /api/market-data/{symbol}/history?from=...&to=...&page=0&size=1000
```

### Metrics (planned/implemented in discussion, verify before assuming active)

```http
GET /api/market-data/{symbol}/metrics?from=...&to=...
```

## 11. Yahoo market-data behavior

Yahoo Finance chart data is consumed through:

```text
https://query1.finance.yahoo.com/v8/finance/chart/{ticker}
```

Indian symbols are normalized to `.NS` unless they already end in `.NS` or `.BO`.

Example:

```text
TCS → TCS.NS
RELIANCE → RELIANCE.NS
```

Yahoo company search uses:

```text
/v1/finance/search
```

Important: Yahoo's endpoints used here are unofficial/public web endpoints rather than a guaranteed institutional market-data feed. Treat them as suitable for personal learning/research, not as a production market-data contract.

## 12. Known networking issue and fix

Java's HTTP client originally encountered:

```text
java.io.EOFException: EOF reached while reading
```

from the HTTP/2 connection while calling Yahoo.

The working approach was to force HTTP/1.1 and send a browser-like `User-Agent`.

Do not remove that workaround unless a replacement is deliberately tested.

## 13. Frontend behavior

The current UI is intended to support:

```text
Search company
    ↓
Select symbol
    ↓
Load historical data
    ↓
Line / candlestick chart
    ↓
Volume
    ↓
Indicators
    ↓
Metrics
```

The original bug was that searching a symbol such as TCS found the company through Yahoo, but selecting it only queried the local database. Since only previously ingested symbols existed locally, the result could be empty.

The intended fix is auto-ingestion:

```text
Select symbol
    ↓
Check local Company
    ↓
Create Company from Yahoo search if missing
    ↓
Check historical data
    ↓
Fetch missing history from Yahoo
    ↓
Persist OHLCV
    ↓
Return data
```

## 14. Quantitative concepts already introduced

- OHLCV
- daily return
- cumulative return
- standard deviation
- annualized volatility
- SMA
- EMA
- RSI
- MACD
- MACD signal line
- MACD histogram
- RSI divergence
- MACD crossover

The user specifically asked for the mathematics and intuition behind RSI and MACD before continuing implementation.

## 15. RSI definition

Standard RSI uses 14 periods.

```text
Gain = positive price change
Loss = magnitude of negative price change
```

Then use Wilder-style smoothing:

```text
AvgGain_t = (AvgGain_(t-1) * (n-1) + Gain_t) / n
AvgLoss_t = (AvgLoss_(t-1) * (n-1) + Loss_t) / n
```

Then:

```text
RS = AvgGain / AvgLoss
RSI = 100 - 100 / (1 + RS)
```

RSI is bounded between 0 and 100.

Common reference levels:

```text
70 → commonly called overbought
30 → commonly called oversold
```

These are not automatic buy/sell commands.

## 16. MACD definition

Standard settings:

```text
fast EMA  = 12
slow EMA  = 26
signal    = 9
```

Core formula:

```text
MACD = EMA12 - EMA26
Signal = EMA9(MACD)
Histogram = MACD - Signal
```

The signal line is an EMA of the MACD line. It is not another moving average directly calculated from price.

## 17. Immediate technical direction

The current major development sequence is:

```text
Market Explorer
   ↓
Reliable data ingestion
   ↓
Historical charts
   ↓
Metrics
   ↓
Indicator engine
   ↓
Signals
   ↓
Strategy engine
   ↓
Backtester
   ↓
Risk engine
   ↓
Portfolio engine
   ↓
Research platform
```

Before adding a large number of UI features, keep the domain logic reusable for backtesting.

## 18. Long-term HedgeLab modules

Planned mini-projects/modules:

1. `market-explorer`
2. `company-detective`
3. `valuator`
4. `bondsmith`
5. `portfolio`
6. `strategy-lab`
7. `backtester`
8. `options-lab`
9. `risk-lab`
10. `mini-exchange`
11. `bank-lab`
12. `hedgelab-platform`

Do not build all of them at once. Market Explorer is the current foundation.

## 19. What a future coding agent should do first

When asked to continue HedgeLab:

1. Read this file.
2. Read `docs/01_CURRENT_STATE.md`.
3. Read `docs/04_ROADMAP.md`.
4. Inspect the actual code before assuming a discussed change was applied.
5. Continue from the first unfinished item in `docs/07_BACKLOG.md`.
6. Preserve working database/network configuration.
7. Run or provide exact tests after meaningful changes.
8. Update the documentation after a milestone.

## 20. Definition of done for a feature

A substantial feature is not complete merely because code compiles.

A feature is complete when:

- the domain meaning is documented
- the formula/logic is documented where relevant
- implementation exists
- happy path works
- edge cases are addressed
- API contract is clear
- frontend integration works when applicable
- tests exist at the appropriate layer
- data correctness has been checked
- documentation is updated

