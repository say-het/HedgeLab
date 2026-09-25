# HedgeLab — Development Rules and Copilot Guardrails

## 1. General rule

**Preserve working behavior first. Improve architecture second.**

Do not rewrite functioning infrastructure just because another configuration looks cleaner.

## 2. Before editing

Always inspect:

```text
current file
imports
existing method signatures
existing API contracts
actual package names
actual dependency versions
```

Never rely only on an old conversation snippet when the current repository is available.

## 3. Do not guess completion

Use these labels in development notes:

```text
VERIFIED
IMPLEMENTED — NEEDS VERIFICATION
PLANNED
DEFERRED
BLOCKED
```

## 4. Backend rules

### Controllers

- thin
- HTTP-focused
- no business calculations
- no repository access

### Services

- business workflows
- transactions
- finance/domain logic

### Repositories

- persistence only

### DTOs

- explicit external contracts

### Entities

- persistence model only

### Providers

- external data-source logic only

## 5. Java style

Prefer:

- constructor injection
- records for immutable DTOs
- `BigDecimal` for monetary/price calculations where precision matters
- `Instant` for timestamps
- meaningful names
- small methods
- Lombok when it reduces boilerplate without hiding important behavior

Avoid:

- field injection
- static global state
- unnecessary generic abstractions
- putting provider calls into controllers

## 6. Finance calculation rules

Every important calculation should have:

1. definition
2. formula
3. unit/scale
4. edge-case behavior
5. at least one known example/test
6. comparison against a reference where practical

## 7. Precision rules

For monetary calculations:

- avoid `double` when exact monetary precision matters
- use `BigDecimal`
- define rounding behavior explicitly

For statistical/indicator calculations:

- `double` may be appropriate internally
- document numerical conventions
- ensure output precision is intentional

## 8. Indicator rules

Every indicator implementation should document:

```text
Name
Purpose
Inputs
Parameters
Initialization/warm-up behavior
Formula
Edge cases
Output interpretation
```

Example:

```text
RSI
Period: 14
Warm-up: first 14 change observations
Smoothing: Wilder
Range: 0–100
```

## 9. Testing philosophy

### Unit tests

Use for:

- formulas
- indicator calculations
- return calculations
- risk calculations
- strategy rules

### Integration tests

Use for:

- repository/database behavior
- REST endpoints
- ingestion workflow

### End-to-end tests

Use selectively for:

- search → select company → load chart
- backtest creation → results

## 10. Test against hand calculations

For financial indicators, maintain at least one small manually calculated dataset.

Example:

```text
prices = [100, 102, 101, 105, ...]
```

Then verify the program's RSI/EMA/MACD output against the hand-derived values.

This prevents silently implementing the wrong formula.

## 11. Backtesting rules

Never publish a strategy result without documenting:

- data period
- asset universe
- price source
- adjusted/unadjusted series
- signal timing
- execution assumption
- transaction costs
- slippage
- position sizing
- benchmark
- warm-up period

## 12. Bias controls

Watch for:

### Look-ahead bias

Using future information at decision time.

### Survivorship bias

Testing only companies that survived into the present.

### Selection bias

Choosing a strategy because it worked after trying many alternatives without accounting for the search process.

### Data leakage

Allowing future observations to influence model/parameter selection.

## 13. API compatibility

When changing response structures:

- update backend DTO
- update frontend TypeScript types
- update API functions
- update consumers
- test an actual request

Do not change one side only.

## 14. Database rules

- keep uniqueness constraints at the DB level
- keep indexes aligned with real queries
- avoid storing duplicated derived values unless justified
- use migrations once the schema becomes stable
- do not destroy local data to fix ordinary application bugs

## 15. Performance rules

Start simple.

Optimize after measuring.

Known future optimization candidates:

```text
batch inserts
upserts
caching
pagination
query indexing
async ingestion
provider request throttling
```

Do not optimize by introducing complexity before a bottleneck exists.

## 16. UI rules

The UI should communicate finance clearly.

Prefer:

- readable charts
- clear units
- explicit date ranges
- visible loading states
- visible empty states
- explainable metrics
- compact controls

Do not overload one chart with unrelated indicators.

RSI and MACD should have dedicated panels because they have different scales from price.

## 17. Security/config rules

Current local DB credentials are development-only.

Future deployment must use environment variables/secrets.

Never commit:

- production passwords
- API keys
- broker credentials
- private tokens
- personal financial data

## 18. Documentation rules

After a meaningful milestone, update:

```text
COPILOT_CONTEXT.md
 docs/01_CURRENT_STATE.md
 docs/07_BACKLOG.md
```

If architecture changes materially, update:

```text
docs/02_ARCHITECTURE.md
```

If a new finance concept is introduced, update:

```text
docs/03_FINANCE_CONCEPTS.md
```

## 19. Copilot continuation instruction

When asked:

> "continue HedgeLab"

do this:

```text
Read COPILOT_CONTEXT.md
        ↓
Read CURRENT_STATE
        ↓
Read ROADMAP
        ↓
Read BACKLOG
        ↓
Inspect actual repository
        ↓
Identify first unfinished milestone
        ↓
Implement it
        ↓
Test it
        ↓
Update docs
```

## 20. Do not over-engineer early

The user wants a serious project, but seriousness does not mean building 30 services on day one.

Current architecture can remain a modular monolith.

Split into modules/services only when domain boundaries or operational needs justify it.

