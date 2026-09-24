package com.hedgelab.marketexplorer.service.market;

import com.hedgelab.marketexplorer.dto.market.MarketCandle;

import java.time.Instant;
import java.util.List;

public interface MarketDataProvider {

    List<MarketCandle> getHistoricalPrices(
            String symbol,
            Instant from,
            Instant to
    );
}