package com.hedgelab.marketexplorer.dto.market;

import java.math.BigDecimal;
import java.time.Instant;

public record MarketCandle(
        Instant timestamp,
        BigDecimal open,
        BigDecimal high,
        BigDecimal low,
        BigDecimal close,
        Long volume
) {
}