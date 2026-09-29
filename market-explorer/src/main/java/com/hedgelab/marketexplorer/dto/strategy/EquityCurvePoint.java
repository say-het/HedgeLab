package com.hedgelab.marketexplorer.dto.strategy;

import java.math.BigDecimal;
import java.time.Instant;

public record EquityCurvePoint(
        Instant timestamp,
        BigDecimal equity
) {
}
