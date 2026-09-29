package com.hedgelab.marketexplorer.dto.strategy;

import java.math.BigDecimal;
import java.time.Instant;

public record TradeRecord(
        Instant entryTimestamp,
        BigDecimal entryPrice,
        Instant exitTimestamp,
        BigDecimal exitPrice,
        BigDecimal returnPercentage
) {
}
