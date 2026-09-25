# HedgeLab — Current State and Verified Progress

**Snapshot date:** 2026-09-25

This document deliberately distinguishes between **verified working**, **implemented/proposed but not yet verified**, and **future work**.

## 1. Current folder layout

```text
E:\HedgeLab
│
├── docker-compose.yml
│
└── market-explorer
    │
    ├── pom.xml
    │
    ├── src
    │   └── main
    │       ├── java
    │       └── resources
    │
    └── frontend
        ├── package.json
        ├── src
        └── ...
```

Recommended documentation location:

```text
E:\HedgeLab\docs
```

Recommended Copilot context file:

```text
E:\HedgeLab\COPILOT_CONTEXT.md
```

## 2. Verified infrastructure

### PostgreSQL

Working configuration:

```text
Database:  market_explorer
User:      postgres
Password:  postgres
Host port: 5433
DB port:   5432 inside Docker
Image:     postgres:18
```

### Spring Boot

Verified startup log showed:

```text
Database JDBC URL: jdbc:postgresql://localhost:5433/market_explorer
Database version: 18.6
Hibernate initialized
Tomcat started on port 8080
Started MarketExplorerApplication
```

Therefore PostgreSQL + Hibernate + Spring Boot connectivity is working.

## 3. Verified repository querying

Historical data querying produced a Hibernate query joining:

```text
stock_prices
JOIN companies
```

and filtering by:

```text
company symbol
AND timestamp range
```

with pagination.

This confirms the repository query path is operational.

## 4. Metrics service verification

### VERIFIED

The metric calculations currently implemented in `MarketMetricsService` were checked against a known hand-calculated series.

Verified formulas:

- daily return = (P_t - P_(t-1)) / P_(t-1)
- cumulative return = (P_end / P_start) - 1
- daily volatility = sample standard deviation of daily returns
- annualized volatility = daily volatility * sqrt(252)

The service now rejects a dataset smaller than three prices before attempting the sample-volatility calculation, because the sample variance formula requires at least two return observations.

### IMPLEMENTED BUT UNVERIFIED

The following are implemented in code and compile successfully, but still need live verification in the running app flow:

- `/api/market-data/{symbol}/metrics` endpoint behavior
- frontend metric cards wiring
- response shape consistency for dashboard tables
- error handling for missing or invalid symbol ranges

The frontend metrics flow is currently in this state:

- backend service formula: VERIFIED
- backend endpoint contract: IMPLEMENTED — needs runtime verification
- frontend API integration: IMPLEMENTED — needs runtime verification
- dashboard card formatting: IMPLEMENTED — needs runtime verification

### PLANNED

- dedicated metric card layout and formatting
- richer, API-contract cleanup for paging responses
- full UI verification for chart and range controls

## 5. Spring Page serialization warning

Spring emitted:

```text
Serializing PageImpl instances as-is is not supported
```

This was a warning, not a failure.

A stable response DTO was proposed:

```text
StockPricePageResponse
```

containing:

- content
- page
- size
- totalElements
- totalPages

Before modifying more code, inspect the controller to verify whether this DTO has actually replaced `PageImpl`.

## 6. Backend entities and repositories

### Company

File:

```text
src/main/java/com/hedgelab/marketexplorer/model/Company.java
```

Current known fields:

```text
Long id
String symbol
String name
String exchange
String sector
```

### CompanyRepository

Supports:

```text
findBySymbol
existsBySymbol
```

### StockPrice

File:

```text
src/main/java/com/hedgelab/marketexplorer/model/StockPrice.java
```

Current known fields:

```text
Long id
Company company
BigDecimal open
BigDecimal high
BigDecimal low
BigDecimal close
Long volume
Instant timestamp
```

Constraints/indexes:

```text
UNIQUE(company_id, timestamp)
INDEX(company_id, timestamp)
```

### StockPriceRepository

Supports:

```text
existsByCompanyIdAndTimestamp
findByCompanySymbolAndTimestampBetweenOrderByTimestampAsc
```

The history query currently returns a `Page<StockPrice>` at the service layer.

## 6. DTOs

Known DTOs:

```text
CompanyRequest
CompanyResponse
CompanySearchResult
MarketCandle
StockPriceResponse
StockPricePageResponse (proposed; verify)
MarketMetricsResponse (proposed/implemented in discussion; verify)
```

## 7. Market data provider

Interface:

```java
MarketDataProvider
```

Method:

```java
List<MarketCandle> getHistoricalPrices(
    String symbol,
    Instant from,
    Instant to
)
```

Implementation:

```text
YahooMarketDataProvider
```

Historical data source:

```text
/v8/finance/chart/{ticker}
```

Interval currently used:

```text
1d
```

Data persisted:

```text
Open
High
Low
Close
Volume
Timestamp
```

## 8. Yahoo HTTP fix

The Yahoo provider initially failed due to an HTTP/2 EOF issue.

The working fix was:

```java
HttpClient.Version.HTTP_1_1
```

and browser-style request headers, especially:

```text
User-Agent
Accept: application/json
```

Do not remove this workaround without testing Yahoo calls again.

## 9. Company search

Current endpoint:

```http
GET /api/companies/search?q=TCS
```

Implementation:

```text
YahooCompanySearchService
```

Yahoo endpoint:

```text
/v1/finance/search
```

The frontend successfully has the search UI structure for displaying results and selecting a symbol.

## 10. The company-history bug

Original behavior:

```text
Search TCS
   ↓
Yahoo search finds TCS
   ↓
User selects TCS
   ↓
Frontend requests /history
   ↓
Database has no TCS prices
   ↓
Graph receives empty array
```

This is why searching a symbol other than an already loaded company could show no graph.

The proposed/follow-up fix was backend auto-ingestion:

```text
GET /history
   ↓
Check Company
   ↓
Create Company if needed using Yahoo search
   ↓
Query local history
   ↓
If empty, ingest from Yahoo
   ↓
Query local history again
   ↓
Return data
```

The latest proposed implementation puts this behavior in `MarketDataIngestionService`.

**Important:** verify the actual source code before claiming this is working.

## 11. Frontend

Created with Vite React TypeScript.

Commands used:

```powershell
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install axios
npm install recharts
```

Later installed:

```powershell
npm install lightweight-charts
```

Vite development server:

```text
http://localhost:5173
```

Spring Boot:

```text
http://localhost:8080
```

Axios base URL:

```text
http://localhost:8080/api
```

### HedgeLab product shell

**IMPLEMENTED BUT UNVERIFIED IN BROWSER**

The frontend now has a platform-level shell around the Market Explorer vertical slice:

- workflow-oriented module rail for Workspace, Markets, Research, Quant, and Portfolio
- sticky workspace context bar
- Ctrl/Cmd+K command palette for module navigation
- explicit planned-module states instead of fabricated analytics
- responsive rail behavior for smaller screens
- dedicated shell stylesheet separate from the existing Market Explorer presentation

Market Explorer remains the only active module. Its existing search, historical data, metrics, charts, and indicators remain the live product surface. The shell has passed editor diagnostics but still needs browser verification at `http://localhost:5173`.

## 12. Frontend TypeScript lesson

The app encountered a Vite runtime error because an interface was imported as a runtime value:

```text
The requested module '/src/api.ts' does not provide an export named 'StockPrice'
```

Correct approach:

```typescript
import { getHistory } from "./api";
import type { StockPrice } from "./api";
```

This distinction should be preserved for TypeScript types/interfaces.

## 13. Current frontend API contract

`api.ts` contains the market-data request functions.

Known structure:

```typescript
getHistory(
    symbol,
    from,
    to,
    page,
    size
)
```

and:

```typescript
searchCompanies(query)
```

History response shape expected by the UI:

```json
{
  "content": [],
  "totalElements": 0,
  "totalPages": 0,
  "number": 0,
  "size": 1000
}
```

If `StockPricePageResponse` is adopted with different field names, update `api.ts` accordingly.

## 14. Chart status

### Basic line chart

A Recharts line chart showing `close` over `timestamp` has been created.

### Candlestick chart

The project installed:

```text
lightweight-charts
```

A candlestick + volume implementation was supplied after that installation.

**Verify actual runtime behavior before considering it complete.**

## 15. Date ranges

The intended frontend controls are:

```text
1M
3M
6M
1Y
5Y
Custom dates
```

The UI was designed to load the selected period from the backend.

## 16. Market metrics

A metrics service was proposed with:

```text
lastPrice
dailyReturn
cumulativeReturn
volatility
annualizedVolatility
periodHigh
periodLow
averageVolume
```

The implementation concept is:

- get historical closes
- calculate daily returns
- calculate sample standard deviation
- annualize by `sqrt(252)`
- calculate cumulative period return
- calculate high/low
- calculate average volume

**Status: verify actual code before claiming done.**

## 17. Indicator status

### SMA

20, 50, and 200 period SMAs were planned/implemented in frontend discussion.

### EMA

20 period EMA was planned/implemented in frontend discussion.

### RSI

14-period RSI using Wilder-style smoothing was taught and implementation code was supplied.

### MACD

Standard configuration was taught:

```text
EMA 12
EMA 26
Signal EMA 9
```

Formulas:

```text
MACD = EMA12 - EMA26
Signal = EMA9(MACD)
Histogram = MACD - Signal
```

The user explicitly requested a conceptual explanation of RSI and MACD before continuing.

**Status for all indicator code: verify actual files before assuming complete.**

## 18. What should happen next

The immediate work sequence should be:

```text
1. Verify current auto-ingestion
2. Verify chart switching
3. Verify candlestick + volume
4. Verify metrics endpoint/UI
5. Create a proper Indicator Engine
6. Put RSI in its own panel
7. Put MACD in its own panel
8. Write indicator unit tests
9. Create signal abstraction
10. Build first strategy
11. Build backtester
```

