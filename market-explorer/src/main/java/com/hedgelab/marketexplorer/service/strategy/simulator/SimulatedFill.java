package com.hedgelab.marketexplorer.service.strategy.simulator;

import java.math.BigDecimal;
import java.time.Instant;

public record SimulatedFill(
    Order order,
    BigDecimal fillPrice,
    BigDecimal quantity,
    BigDecimal transactionCost,
    Instant fillTimestamp
) {
}
