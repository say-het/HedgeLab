package com.hedgelab.marketexplorer.service.signal;

import com.hedgelab.marketexplorer.dto.market.StockPriceResponse;
import com.hedgelab.marketexplorer.dto.signal.SignalDirection;
import com.hedgelab.marketexplorer.dto.signal.SignalObservationResponse;
import com.hedgelab.marketexplorer.dto.signal.SignalType;
import com.hedgelab.marketexplorer.service.market.MarketDataIngestionService;
import com.hedgelab.marketexplorer.service.indicator.MarketIndicatorService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class MarketSignalService {

    private static final int FAST_PERIOD = 20;
    private static final int SLOW_PERIOD = 50;
    private static final int MAX_SIGNAL_HISTORY = 10_000;

    private final MarketDataIngestionService ingestionService;
    private final MarketIndicatorService indicatorService;

    public MarketSignalService(
            MarketDataIngestionService ingestionService,
            MarketIndicatorService indicatorService
    ) {
        this.ingestionService = ingestionService;
        this.indicatorService = indicatorService;
    }

    public List<SignalObservationResponse> findSmaCrossovers(
            String symbol,
            Instant from,
            Instant to
    ) {
        Page<StockPriceResponse> page =
                ingestionService.getHistoricalDataPage(
                        symbol,
                        from,
                        to,
                        PageRequest.of(0, MAX_SIGNAL_HISTORY)
                );

        List<StockPriceResponse> prices = page.getContent();
        List<BigDecimal> closes = prices.stream()
                .map(StockPriceResponse::close)
                .toList();

        List<BigDecimal> fast = indicatorService.sma(closes, FAST_PERIOD);
        List<BigDecimal> slow = indicatorService.sma(closes, SLOW_PERIOD);
        List<SignalObservationResponse> signals = new ArrayList<>();

        for (int index = 1; index < prices.size(); index++) {
            BigDecimal previousFast = fast.get(index - 1);
            BigDecimal previousSlow = slow.get(index - 1);
            BigDecimal currentFast = fast.get(index);
            BigDecimal currentSlow = slow.get(index);

            if (previousFast == null || previousSlow == null
                    || currentFast == null || currentSlow == null) {
                continue;
            }

            boolean crossedAbove = previousFast.compareTo(previousSlow) <= 0
                    && currentFast.compareTo(currentSlow) > 0;
            boolean crossedBelow = previousFast.compareTo(previousSlow) >= 0
                    && currentFast.compareTo(currentSlow) < 0;

            if (crossedAbove || crossedBelow) {
                signals.add(new SignalObservationResponse(
                        symbol.toUpperCase().trim(),
                        SignalType.SMA_CROSSOVER,
                        crossedAbove ? SignalDirection.BULLISH : SignalDirection.BEARISH,
                        prices.get(index).timestamp(),
                        prices.get(index).close(),
                        currentFast,
                        currentSlow
                ));
            }
        }

        return signals;
    }
}
