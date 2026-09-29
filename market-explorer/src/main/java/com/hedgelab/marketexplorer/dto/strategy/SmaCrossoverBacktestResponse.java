package com.hedgelab.marketexplorer.dto.strategy;

import java.math.BigDecimal;
import java.time.Instant;

import java.util.List;

public record SmaCrossoverBacktestResponse(
        String symbol,
        String strategy,
        Instant from,
        Instant to,
        int dataPoints,
        BigDecimal strategyReturn, // Total return
        BigDecimal buyAndHoldReturn,
        BigDecimal annualizedReturn, // CAGR
        BigDecimal annualizedVolatility,
        BigDecimal sharpeRatio,
        BigDecimal sortinoRatio,
        BigDecimal maxDrawdown,
        int tradeCount,
        int winningTrades,
        int losingTrades,
        BigDecimal winRate,
        BigDecimal profitFactor,
        BigDecimal turnover,
        BigDecimal exposure,
        BigDecimal transactionCostRate,
        List<EquityPoint> equityCurve,
        List<StrategyTrade> tradeLedger
) {
}
