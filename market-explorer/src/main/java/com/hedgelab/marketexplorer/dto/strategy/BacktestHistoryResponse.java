package com.hedgelab.marketexplorer.dto.strategy;

import java.math.BigDecimal;
import java.time.Instant;

public record BacktestHistoryResponse(
        Long id,
        String symbol,
        String strategy,
        String parameters,
        Instant startTime,
        Instant endTime,
        BigDecimal strategyReturn,
        BigDecimal buyAndHoldReturn,
        BigDecimal annualizedReturn,
        BigDecimal annualizedVolatility,
        BigDecimal sharpeRatio,
        BigDecimal sortinoRatio,
        BigDecimal maxDrawdown,
        Integer tradeCount,
        Integer winningTrades,
        Integer losingTrades,
        BigDecimal winRate,
        BigDecimal profitFactor,
        BigDecimal turnover,
        BigDecimal exposure,
        Instant createdAt
) {
}
