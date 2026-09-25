package com.hedgelab.marketexplorer.dto.market;

import java.math.BigDecimal;

public record MarketMetricsResponse(
        BigDecimal lastPrice,
        BigDecimal dailyReturn,
        BigDecimal cumulativeReturn,
        BigDecimal volatility,
        BigDecimal annualizedVolatility,
        BigDecimal periodHigh,
        BigDecimal periodLow,
        BigDecimal averageVolume
) {}