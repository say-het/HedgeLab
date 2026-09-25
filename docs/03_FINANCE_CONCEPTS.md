# HedgeLab — Finance and Quantitative Concepts Reference

This document records the concepts that have been taught or are central to upcoming implementation.

## 1. OHLCV

A market candle contains:

```text
Open   = first traded price in the period
High   = highest price in the period
Low    = lowest price in the period
Close  = final traded price in the period
Volume = traded quantity
```

For daily data, one candle generally represents one trading day.

## 2. Simple return

Given previous price `P_(t-1)` and current price `P_t`:

```text
R_t = (P_t - P_(t-1)) / P_(t-1)
```

Equivalent:

```text
R_t = P_t / P_(t-1) - 1
```

Example:

```text
Previous = 100
Current  = 105
Return   = 0.05 = 5%
```

## 3. Cumulative return

For a period:

```text
R_total = P_end / P_start - 1
```

This is different from simply adding returns.

For multiple periods, compound properly:

```text
(1+R1)(1+R2)...(1+Rn)-1
```

## 4. Volatility

A common historical volatility measure is the standard deviation of periodic returns.

Sample standard deviation:

```text
σ = sqrt( Σ(R_i - R_mean)^2 / (n - 1) )
```

## 5. Annualized volatility

For daily returns:

```text
σ_annual = σ_daily * sqrt(252)
```

`252` is a common approximation for trading days in a year.

Document the convention rather than treating 252 as a universal law.

## 6. SMA

Simple moving average over `n` periods:

```text
SMA_t = (P_t + P_(t-1) + ... + P_(t-n+1)) / n
```

Every observation inside the window has equal weight.

## 7. EMA

Exponential moving average:

```text
EMA_t = Price_t * α + EMA_(t-1) * (1 - α)
```

with:

```text
α = 2 / (n + 1)
```

EMA reacts more quickly to new observations than SMA.

## 8. RSI

### Intuition

RSI is a bounded momentum oscillator.

It asks, approximately:

> How strong have recent gains been relative to recent losses?

### Standard settings

```text
Period = 14
```

### Wilder smoothing

```text
AvgGain_t = (AvgGain_(t-1)(n-1) + Gain_t) / n
AvgLoss_t = (AvgLoss_(t-1)(n-1) + Loss_t) / n
```

Then:

```text
RS = AvgGain / AvgLoss
RSI = 100 - 100 / (1 + RS)
```

### Common levels

```text
70 → commonly called overbought
30 → commonly called oversold
```

Important: these are descriptions of indicator level, not guaranteed reversal points.

### Divergence

Bullish divergence example:

```text
Price: lower low
RSI:   higher low
```

Bearish divergence example:

```text
Price: higher high
RSI:   lower high
```

Divergence is a research feature, not a guaranteed signal.

## 9. MACD

### Standard settings

```text
Fast EMA   = 12
Slow EMA   = 26
Signal EMA = 9
```

### MACD line

```text
MACD = EMA12 - EMA26
```

### Signal line

```text
Signal = EMA9(MACD)
```

This is important:

> The signal line is an EMA of the MACD line itself, not a separate price EMA.

### Histogram

```text
Histogram = MACD - Signal
```

### Crossover

When:

```text
MACD crosses above Signal
```

this is commonly called a bullish crossover.

When:

```text
MACD crosses below Signal
```

this is commonly called a bearish crossover.

A crossover is an event that a strategy may choose to use; it is not a guaranteed profitable trade signal.

### Zero line

```text
MACD = 0
```

means:

```text
EMA12 = EMA26
```

Above zero:

```text
EMA12 > EMA26
```

Below zero:

```text
EMA12 < EMA26
```

## 10. RSI vs MACD

| Feature | RSI | MACD |
|---|---|---|
| Main purpose | momentum | trend + momentum behavior |
| Main input | gains/losses from price changes | EMA difference |
| Standard settings | 14 | 12, 26, 9 |
| Range | 0–100 | unbounded |
| Overbought/oversold levels | commonly used | not the standard interpretation |
| Signal line | no | yes |
| Histogram | no | yes |
| Divergence | yes | yes |
| Zero line | no | yes |

## 11. Indicators are transformations, not new information

This is a core HedgeLab principle.

Raw data:

```text
OHLCV
```

Transforms:

```text
OHLCV
  ↓
Returns
  ↓
SMA / EMA
  ↓
RSI / MACD
  ↓
Signals
```

Indicators are mathematical transformations designed to highlight properties of the existing data.

They do not magically create certainty about the future.

## 12. Strategy research principle

Never treat:

```text
RSI < 30
```

or:

```text
MACD crosses Signal
```

as inherently profitable.

A strategy must define:

- entry
- exit
- position sizing
- timing
- transaction cost
- slippage
- risk management
- benchmark

and then be tested historically with safeguards against bias.

## 13. Next quantitative concepts

After RSI/MACD, planned learning order:

1. Bollinger Bands
2. ATR
3. volatility regimes
4. momentum
5. mean reversion
6. beta
7. covariance
8. correlation
9. Sharpe ratio
10. Sortino ratio
11. maximum drawdown
12. Calmar ratio
13. factor exposure
14. portfolio optimization
15. backtest methodology
16. transaction costs/slippage
17. benchmark comparison

