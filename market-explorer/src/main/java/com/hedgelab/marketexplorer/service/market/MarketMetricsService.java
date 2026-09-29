package com.hedgelab.marketexplorer.service.market;

import com.hedgelab.marketexplorer.dto.market.MarketMetricsResponse;
import com.hedgelab.marketexplorer.dto.market.StockPriceResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class MarketMetricsService {

    private static final MathContext MC =
            new MathContext(12, RoundingMode.HALF_UP);

    private final MarketDataIngestionService ingestionService;

    public MarketMetricsService(
            MarketDataIngestionService ingestionService
    ) {
        this.ingestionService = ingestionService;
    }

    public MarketMetricsResponse calculate(
            String symbol,
            Instant from,
            Instant to
    ) {

        Page<StockPriceResponse> page =
                ingestionService.getHistoricalDataPage(
                        symbol,
                        from,
                        to,
                        PageRequest.of(0, 10000)
                );

        List<StockPriceResponse> rawPrices = page.getContent();
        
        List<StockPriceResponse> prices = rawPrices.stream()
                .filter(p -> p != null && p.close() != null && p.close().compareTo(BigDecimal.ZERO) > 0)
                .toList();

        if (prices.size() < 3) {
            throw new IllegalArgumentException(
                    "At least three prices are required to calculate volatility."
            );
        }

        BigDecimal first =
                prices.get(0).close();

        BigDecimal last =
                prices.get(prices.size() - 1).close();

        BigDecimal periodHigh =
                prices.stream()
                        .map(StockPriceResponse::high)
                        .max(BigDecimal::compareTo)
                        .orElse(BigDecimal.ZERO);

        BigDecimal periodLow =
                prices.stream()
                        .map(StockPriceResponse::low)
                        .min(BigDecimal::compareTo)
                        .orElse(BigDecimal.ZERO);

        BigDecimal averageVolume =
                BigDecimal.valueOf(
                        prices.stream()
                                .mapToLong(
                                        StockPriceResponse::volume
                                )
                                .average()
                                .orElse(0)
                );

        List<Double> returns =
                new ArrayList<>();

        for (int i = 1; i < prices.size(); i++) {

            double previous =
                    prices.get(i - 1)
                            .close()
                            .doubleValue();

            double current =
                    prices.get(i)
                            .close()
                            .doubleValue();

            returns.add(
                    (current - previous) / previous
            );
        }

        double mean =
                returns.stream()
                        .mapToDouble(Double::doubleValue)
                        .average()
                        .orElse(0);

        double variance =
                returns.stream()
                        .mapToDouble(r ->
                                Math.pow(r - mean, 2)
                        )
                        .sum()
                        / (returns.size() - 1);

        double dailyVolatility =
                Math.sqrt(variance);

        double annualizedVolatility =
                dailyVolatility * Math.sqrt(252);

        BigDecimal dailyReturn =
                BigDecimal.valueOf(
                        (last.doubleValue()
                                - prices.get(
                                prices.size() - 2
                        ).close().doubleValue())
                                /
                                prices.get(
                                        prices.size() - 2
                                ).close().doubleValue()
                );

        BigDecimal cumulativeReturn =
                last.subtract(first, MC)
                        .divide(first, MC)
                        .setScale(6, RoundingMode.HALF_UP);

        return new MarketMetricsResponse(
                last.setScale(2, RoundingMode.HALF_UP),
                dailyReturn.setScale(6, RoundingMode.HALF_UP),
                cumulativeReturn,
                BigDecimal.valueOf(dailyVolatility)
                        .setScale(6, RoundingMode.HALF_UP),
                BigDecimal.valueOf(annualizedVolatility)
                        .setScale(6, RoundingMode.HALF_UP),
                periodHigh.setScale(2, RoundingMode.HALF_UP),
                periodLow.setScale(2, RoundingMode.HALF_UP),
                averageVolume.setScale(0, RoundingMode.HALF_UP)
        );
    }
}