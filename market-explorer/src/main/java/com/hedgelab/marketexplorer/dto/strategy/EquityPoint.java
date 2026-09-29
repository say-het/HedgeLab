package com.hedgelab.marketexplorer.dto.strategy;

import java.math.BigDecimal;
import java.time.Instant;

public record EquityPoint(
        Instant timestamp,
        BigDecimal equity,
        BigDecimal buyAndHoldEquity
) {
}
