package com.hedgelab.marketexplorer.controller;

import com.hedgelab.marketexplorer.dto.market.MarketMetricsResponse;
import com.hedgelab.marketexplorer.service.market.MarketMetricsService;
import com.hedgelab.marketexplorer.dto.market.StockPricePageResponse;
import com.hedgelab.marketexplorer.dto.signal.SignalObservationResponse;
import com.hedgelab.marketexplorer.dto.strategy.SmaCrossoverBacktestResponse;
import com.hedgelab.marketexplorer.dto.strategy.BacktestHistoryResponse;
import com.hedgelab.marketexplorer.repository.BacktestRunRepository;
import com.hedgelab.marketexplorer.service.market.MarketDataIngestionService;
import com.hedgelab.marketexplorer.service.signal.MarketSignalService;
import com.hedgelab.marketexplorer.service.strategy.SmaCrossoverBacktestService;
import org.springframework.web.bind.annotation.*;
import java.util.stream.Collectors;
import org.springframework.data.domain.Pageable;
import java.time.Instant;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/market-data")
public class MarketDataController {

    private final MarketDataIngestionService ingestionService;
    private final MarketMetricsService marketMetricsService;
    private final MarketSignalService marketSignalService;
    private final SmaCrossoverBacktestService backtestService;
    private final BacktestRunRepository backtestRunRepository;

    public MarketDataController(
            MarketDataIngestionService ingestionService,
            MarketMetricsService marketMetricsService,
            MarketSignalService marketSignalService,
            SmaCrossoverBacktestService backtestService,
            BacktestRunRepository backtestRunRepository
    ) {
        this.ingestionService = ingestionService;
        this.marketMetricsService = marketMetricsService;
        this.marketSignalService = marketSignalService;
        this.backtestService = backtestService;
        this.backtestRunRepository = backtestRunRepository;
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
        public StockPricePageResponse getHistoricalData(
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

        @GetMapping("/{symbol}/signals/sma-crossover")
        public List<SignalObservationResponse> getSmaCrossoverSignals(
                        @PathVariable String symbol,
                        @RequestParam Instant from,
                        @RequestParam Instant to
        ) {
                return marketSignalService.findSmaCrossovers(
                                symbol,
                                from,
                                to
                );
        }

        @GetMapping("/{symbol}/backtests/sma-crossover")
        public SmaCrossoverBacktestResponse runSmaCrossoverBacktest(
                        @PathVariable String symbol,
                        @RequestParam Instant from,
                        @RequestParam Instant to,
                        @RequestParam(defaultValue = "20") int fastPeriod,
                        @RequestParam(defaultValue = "50") int slowPeriod,
                        @RequestParam(defaultValue = "0.001") BigDecimal transactionCostRate
        ) {
                return backtestService.run(symbol, from, to, fastPeriod, slowPeriod, transactionCostRate);
        }

        @GetMapping("/{symbol}/backtests/history")
        public List<BacktestHistoryResponse> getBacktestHistory(@PathVariable String symbol) {
            return backtestRunRepository.findByCompanySymbolOrderByCreatedAtDesc(symbol)
                    .stream()
                    .map(run -> new BacktestHistoryResponse(
                            run.getId(),
                            run.getCompany().getSymbol(),
                            run.getStrategy(),
                            run.getParameters(),
                            run.getStartTime(),
                            run.getEndTime(),
                            run.getStrategyReturn(),
                            run.getBuyAndHoldReturn(),
                            run.getAnnualizedReturn(),
                            run.getAnnualizedVolatility(),
                            run.getSharpeRatio(),
                            run.getSortinoRatio(),
                            run.getMaxDrawdown(),
                            run.getTradeCount(),
                            run.getWinningTrades(),
                            run.getLosingTrades(),
                            run.getWinRate(),
                            run.getProfitFactor(),
                            run.getTurnover(),
                            run.getExposure(),
                            run.getCreatedAt()
                    ))
                    .collect(Collectors.toList());
        }
}