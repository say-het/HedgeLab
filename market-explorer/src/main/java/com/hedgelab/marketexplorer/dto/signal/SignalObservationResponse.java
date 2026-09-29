package com.hedgelab.marketexplorer.dto.signal;

import java.math.BigDecimal;
import java.time.Instant;

public record SignalObservationResponse(
        String symbol,
        SignalType type,
        SignalDirection direction,
        Instant timestamp,
        BigDecimal price,
        BigDecimal fastValue,
        BigDecimal slowValue
) {
}
