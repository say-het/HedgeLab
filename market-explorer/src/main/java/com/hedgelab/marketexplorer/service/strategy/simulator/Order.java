package com.hedgelab.marketexplorer.service.strategy.simulator;

import java.math.BigDecimal;
import java.time.Instant;

public record Order(
    String symbol,
    OrderAction action,
    OrderType type,
    BigDecimal targetAllocation,
    Instant timestamp
) {
    public enum OrderAction { BUY_TO_OPEN, SELL_TO_CLOSE }
    public enum OrderType { MARKET }

    public static Order marketBuy(String symbol, Instant timestamp) {
        return new Order(symbol, OrderAction.BUY_TO_OPEN, OrderType.MARKET, BigDecimal.ONE, timestamp);
    }

    public static Order marketSell(String symbol, Instant timestamp) {
        return new Order(symbol, OrderAction.SELL_TO_CLOSE, OrderType.MARKET, BigDecimal.ZERO, timestamp);
    }
}
