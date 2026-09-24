package com.hedgelab.marketexplorer.service.market;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hedgelab.marketexplorer.dto.market.MarketCandle;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.net.http.HttpClient;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class YahooMarketDataProvider implements MarketDataProvider {

    private static final String BASE_URL =
            "https://query1.finance.yahoo.com/v8/finance/chart/";

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public YahooMarketDataProvider() {

        HttpClient httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .build();

        this.restClient = RestClient.builder()
                .baseUrl(BASE_URL)
                .requestFactory(
                        new org.springframework.http.client.JdkClientHttpRequestFactory(
                                httpClient
                        )
                )
                .defaultHeader(
                        "User-Agent",
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
                                "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
                )
                .defaultHeader(
                        "Accept",
                        "application/json"
                )
                .build();

        this.objectMapper = new ObjectMapper();
    }

    @Override
    public List<MarketCandle> getHistoricalPrices(
            String symbol,
            Instant from,
            Instant to
    ) {

        String ticker = toYahooTicker(symbol);

        long period1 = from.getEpochSecond();
        long period2 = to.getEpochSecond();

        String response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path(ticker)
                        .queryParam("period1", period1)
                        .queryParam("period2", period2)
                        .queryParam("interval", "1d")
                        .queryParam("events", "div,splits")
                        .queryParam("includeAdjustedClose", "true")
                        .build())
                .retrieve()
                .body(String.class);

        return parseResponse(response);
    }

    private String toYahooTicker(String symbol) {

        String value = symbol.toUpperCase().trim();

        if (value.endsWith(".NS") || value.endsWith(".BO")) {
            return value;
        }

        return value + ".NS";
    }

    private List<MarketCandle> parseResponse(String response) {

        try {

            JsonNode root = objectMapper.readTree(response);

            JsonNode result = root
                    .path("chart")
                    .path("result")
                    .path(0);

            if (result.isMissingNode() || result.isNull()) {
                return List.of();
            }

            JsonNode timestamps = result.path("timestamp");

            JsonNode quote = result
                    .path("indicators")
                    .path("quote")
                    .path(0);

            JsonNode opens = quote.path("open");
            JsonNode highs = quote.path("high");
            JsonNode lows = quote.path("low");
            JsonNode closes = quote.path("close");
            JsonNode volumes = quote.path("volume");

            List<MarketCandle> candles = new ArrayList<>();

            for (int i = 0; i < timestamps.size(); i++) {

                if (opens.get(i).isNull()
                        || highs.get(i).isNull()
                        || lows.get(i).isNull()
                        || closes.get(i).isNull()
                        || volumes.get(i).isNull()) {
                    continue;
                }

                candles.add(
                        new MarketCandle(
                                Instant.ofEpochSecond(
                                        timestamps.get(i).asLong()
                                ),
                                opens.get(i).decimalValue(),
                                highs.get(i).decimalValue(),
                                lows.get(i).decimalValue(),
                                closes.get(i).decimalValue(),
                                volumes.get(i).asLong()
                        )
                );
            }

            return candles;

        } catch (Exception e) {

            throw new IllegalStateException(
                    "Failed to parse Yahoo Finance response",
                    e
            );
        }
    }
}