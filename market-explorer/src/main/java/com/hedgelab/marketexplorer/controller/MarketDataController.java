package com.hedgelab.marketexplorer.controller;

import com.hedgelab.marketexplorer.dto.market.MarketMetricsResponse;
import com.hedgelab.marketexplorer.service.MarketMetricsService;
import com.hedgelab.marketexplorer.dto.market.StockPriceResponse;
import com.hedgelab.marketexplorer.service.MarketDataIngestionService;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/market-data")
@CrossOrigin(origins = "http://localhost:5173")
public class MarketDataController {

    private final MarketDataIngestionService ingestionService;
    private final MarketMetricsService marketMetricsService;

    public MarketDataController(
            MarketDataIngestionService ingestionService,
            MarketMetricsService marketMetricsService
    ) {
        this.ingestionService = ingestionService;
        this.marketMetricsService = marketMetricsService;
    }

    @PostMapping("/{symbol}/historical")
    public Map<String, Object> ingestHistoricalData(
            @PathVariable String symbol,
            @RequestParam Instant from,
            @RequestParam Instant to
    ) {

        int saved = ingestionService.ingest(
                symbol,
                from,
                to
        );

        return Map.of(
                "symbol", symbol.toUpperCase(),
                "saved", saved,
                "from", from,
                "to", to
        );
    }

    @GetMapping("/{symbol}/history")
    public Page<StockPriceResponse> getHistoricalData(
            @PathVariable String symbol,
            @RequestParam Instant from,
            @RequestParam Instant to,
            Pageable pageable
    ) {
        return ingestionService.getHistoricalData(
                symbol,
                from,
                to,
                pageable
        );
    }
    @GetMapping("/{symbol}/metrics")
    public MarketMetricsResponse getMetrics(
            @PathVariable String symbol,
            @RequestParam Instant from,
            @RequestParam Instant to
    ) {
        return marketMetricsService.calculate(
                symbol,
                from,
                to
        );
    }
}