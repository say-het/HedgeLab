# HedgeLab — API and Data Model Reference

## 1. Base URLs

Development backend:

```text
http://localhost:8080
```

API base:

```text
http://localhost:8080/api
```

Frontend:

```text
http://localhost:5173
```

## 2. Company API

### Get stored companies

```http
GET /api/companies
```

Response concept:

```json
[
  {
    "id": 1,
    "symbol": "RELIANCE",
    "name": "Reliance Industries Limited",
    "exchange": "NSI",
    "sector": "..."
  }
]
```

### Create company

```http
POST /api/companies
Content-Type: application/json
```

Body:

```json
{
  "symbol": "TCS",
  "name": "Tata Consultancy Services Limited",
  "exchange": "NSI",
  "sector": "Information Technology"
}
```

Validation:

- symbol required
- name required
- max field lengths enforced
- duplicate symbol returns 409

### Search company

```http
GET /api/companies/search?q=TCS
```

Response concept:

```json
[
  {
    "symbol": "TCS.NS",
    "name": "Tata Consultancy Services Limited",
    "exchange": "NSI",
    "type": "EQUITY"
  }
]
```

The result is a provider discovery response, not yet necessarily a persisted `Company` row.

## 3. Historical ingestion API

```http
POST /api/market-data/{symbol}/historical
    ?from=2025-01-01T00:00:00Z
    &to=2026-01-01T23:59:59Z
```

Expected response concept:

```json
{
  "symbol": "TCS",
  "saved": 240,
  "from": "2025-01-01T00:00:00Z",
  "to": "2026-01-01T23:59:59Z"
}
```

## 4. History API

```http
GET /api/market-data/{symbol}/history
    ?from=2025-01-01T00:00:00Z
    &to=2026-01-01T23:59:59Z
    &page=0
    &size=1000
```

Response target:

```json
{
  "content": [
    {
      "timestamp": "2025-01-02T00:00:00Z",
      "open": 100.0,
      "high": 105.0,
      "low": 99.0,
      "close": 103.0,
      "volume": 1234567
    }
  ],
  "page": 0,
  "size": 1000,
  "totalElements": 1,
  "totalPages": 1
}
```

Do not expose the JPA entity directly.

## 5. Metrics API

Target:

```http
GET /api/market-data/{symbol}/metrics
    ?from=2025-01-01T00:00:00Z
    &to=2026-01-01T23:59:59Z
```

Target fields:

```json
{
  "lastPrice": 123.45,
  "dailyReturn": 0.0123,
  "cumulativeReturn": 0.1845,
  "volatility": 0.0152,
  "annualizedVolatility": 0.2413,
  "periodHigh": 140.00,
  "periodLow": 100.00,
  "averageVolume": 2456789
}
```

Interpretation:

- `dailyReturn = 0.0123` means 1.23%.
- `annualizedVolatility = 0.2413` means 24.13%.

## 6. Exception behavior

Current custom exception:

```text
CompanyAlreadyExistsException
```

Returns HTTP 409.

Validation failures return HTTP 400.

Recommended future error format:

```json
{
  "timestamp": "...",
  "status": 404,
  "error": "Not Found",
  "code": "COMPANY_NOT_FOUND",
  "message": "...",
  "path": "/api/..."
}
```

Add the machine-readable `code` once the API needs more clients.

## 7. Database tables

### companies

```sql
id
symbol
name
exchange
sector
```

### stock_prices

```sql
id
company_id
open
high
low
close
volume
timestamp
```

### Future tables

Do not create until needed:

```text
corporate_actions
fundamental_snapshots
financial_statements
portfolios
positions
transactions
orders
trades
strategies
backtest_runs
backtest_trades
risk_snapshots
```

## 8. Data normalization rules

### Symbol

Normalize user-provided symbols to uppercase.

Example:

```text
reliance → RELIANCE
Tcs      → TCS
```

When communicating with Yahoo for Indian equities:

```text
TCS → TCS.NS
```

but store the user-facing canonical symbol in the database as:

```text
TCS
```

The provider-specific suffix should remain provider logic rather than leaking everywhere into the domain model.

## 9. Historical time semantics

Use `Instant` in backend APIs and entities where exact time semantics matter.

The frontend date controls represent dates, then build UTC timestamps for the API.

Be deliberate about market timezone and provider timestamps later, especially for intraday data.

## 10. OHLC data rules

For any candle:

```text
high >= max(open, close)
high >= low
low <= min(open, close)
low <= high
volume >= 0
```

Future ingestion validation should reject obviously invalid records unless the provider's semantics justify an exception.

## 11. Data-quality checks to add later

- duplicate timestamps
- missing trading sessions
- null OHLCV
- impossible OHLC relationships
- negative volume
- suspicious zero prices
- timezone inconsistencies
- corporate-action discontinuities
- split-adjusted vs raw series consistency

## 12. Provider boundary

The service should ask for financial candles through:

```text
MarketDataProvider
```

rather than knowing Yahoo URL formats.

This keeps external provider details isolated.

