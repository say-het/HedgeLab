package com.hedgelab.marketexplorer.dto.market;

import com.hedgelab.marketexplorer.model.StockPrice;

import java.math.BigDecimal;
import java.time.Instant;

public record StockPriceResponse(
        Instant timestamp,
        BigDecimal open,
        BigDecimal high,
        BigDecimal low,
        BigDecimal close,
        Long volume
) {

    public static StockPriceResponse from(StockPrice price) {
        return new StockPriceResponse(
                price.getTimestamp(),
                price.getOpen(),
                price.getHigh(),
                price.getLow(),
                price.getClose(),
                price.getVolume()
        );
    }
}