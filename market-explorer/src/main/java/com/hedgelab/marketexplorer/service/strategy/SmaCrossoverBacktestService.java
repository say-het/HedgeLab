package com.hedgelab.marketexplorer.service.strategy;

import com.hedgelab.marketexplorer.dto.market.StockPriceResponse;
import com.hedgelab.marketexplorer.dto.strategy.SmaCrossoverBacktestResponse;
import com.hedgelab.marketexplorer.service.market.MarketDataIngestionService;
import com.hedgelab.marketexplorer.service.indicator.MarketIndicatorService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import com.hedgelab.marketexplorer.service.strategy.simulator.SimulatedPortfolio;
import com.hedgelab.marketexplorer.repository.CompanyRepository;
import com.hedgelab.marketexplorer.repository.BacktestRunRepository;
import com.hedgelab.marketexplorer.model.Company;
import com.hedgelab.marketexplorer.model.BacktestRun;
import com.hedgelab.marketexplorer.model.BacktestTrade;
import java.util.Optional;

@Service
public class SmaCrossoverBacktestService {

    private static final int MAX_DATA_POINTS = 10_000;

    private final MarketDataIngestionService ingestionService;
    private final MarketIndicatorService indicatorService;
    private final CompanyRepository companyRepository;
    private final BacktestRunRepository backtestRunRepository;

    public SmaCrossoverBacktestService(
            MarketDataIngestionService ingestionService,
            MarketIndicatorService indicatorService,
            CompanyRepository companyRepository,
            BacktestRunRepository backtestRunRepository
    ) {
        this.ingestionService = ingestionService;
        this.indicatorService = indicatorService;
        this.companyRepository = companyRepository;
        this.backtestRunRepository = backtestRunRepository;
    }

    public SmaCrossoverBacktestResponse run(
            String symbol,
            Instant from,
            Instant to,
            int fastPeriod,
            int slowPeriod,
            BigDecimal transactionCostRate
    ) {
        Page<StockPriceResponse> page =
                ingestionService.getHistoricalDataPage(
                        symbol,
                        from,
                        to,
                        PageRequest.of(0, MAX_DATA_POINTS)
                );

        List<StockPriceResponse> prices = page.getContent();

        if (prices.size() < slowPeriod + 1) {
            throw new IllegalArgumentException(
                    "At least " + (slowPeriod + 1) + " prices are required for the backtest."
            );
        }

        List<BigDecimal> closes = prices.stream()
                .map(StockPriceResponse::close)
                .toList();
        List<BigDecimal> fast = indicatorService.sma(closes, fastPeriod);
        List<BigDecimal> slow = indicatorService.sma(closes, slowPeriod);

        SimulatedPortfolio portfolio = new SimulatedPortfolio(new BigDecimal("10000.00")); // Base simulation capital
        
        List<BigDecimal> dailyReturns = new java.util.ArrayList<>();
        List<com.hedgelab.marketexplorer.dto.strategy.EquityPoint> equityCurve = new java.util.ArrayList<>();

        BigDecimal peak = portfolio.getEquity(closes.get(0));
        BigDecimal maxDrawdown = BigDecimal.ZERO;
        int daysInvested = 0;
        
        equityCurve.add(new com.hedgelab.marketexplorer.dto.strategy.EquityPoint(prices.get(0).timestamp(), BigDecimal.ONE, BigDecimal.ONE));

        for (int index = 1; index < prices.size(); index++) {
            BigDecimal previousClose = closes.get(index - 1);
            BigDecimal currentClose = closes.get(index);
            Instant currentTimestamp = prices.get(index).timestamp();
            
            BigDecimal previousEquity = portfolio.getEquity(previousClose);

            if (portfolio.hasPosition()) {
                daysInvested++;
            }

            if (isBullishCross(index, fast, slow) && !portfolio.hasPosition()) {
                com.hedgelab.marketexplorer.service.strategy.simulator.Order order = 
                    com.hedgelab.marketexplorer.service.strategy.simulator.Order.marketBuy(symbol, currentTimestamp);
                portfolio.processOrder(order, currentClose, transactionCostRate);
            } else if (isBearishCross(index, fast, slow) && portfolio.hasPosition()) {
                com.hedgelab.marketexplorer.service.strategy.simulator.Order order = 
                    com.hedgelab.marketexplorer.service.strategy.simulator.Order.marketSell(symbol, currentTimestamp);
                portfolio.processOrder(order, currentClose, transactionCostRate);
            }

            BigDecimal currentEquity = portfolio.getEquity(currentClose);
            BigDecimal dayReturn = currentEquity
                    .divide(previousEquity, 12, RoundingMode.HALF_UP)
                    .subtract(BigDecimal.ONE);
            dailyReturns.add(dayReturn);

            if (currentEquity.compareTo(peak) > 0) {
                peak = currentEquity;
            }

            BigDecimal drawdown = currentEquity
                    .divide(peak, 12, RoundingMode.HALF_UP)
                    .subtract(BigDecimal.ONE);

            if (drawdown.compareTo(maxDrawdown) < 0) {
                maxDrawdown = drawdown;
            }
            
            // Normalized equity relative to start
            BigDecimal normalizedEquity = portfolio.getReturn(currentClose).add(BigDecimal.ONE);
            BigDecimal bnhEquity = currentClose.divide(closes.get(0), 12, RoundingMode.HALF_UP);
            equityCurve.add(new com.hedgelab.marketexplorer.dto.strategy.EquityPoint(currentTimestamp, normalizedEquity, bnhEquity));
        }
        
        // explicit liquidation
        if (portfolio.hasPosition()) {
            Instant finalTimestamp = prices.get(prices.size() - 1).timestamp();
            BigDecimal finalClose = closes.get(closes.size() - 1);
            
            com.hedgelab.marketexplorer.service.strategy.simulator.Order order = 
                com.hedgelab.marketexplorer.service.strategy.simulator.Order.marketSell(symbol, finalTimestamp);
            portfolio.processOrder(order, finalClose, transactionCostRate);
            
            BigDecimal normalizedEquity = portfolio.getReturn(finalClose).add(BigDecimal.ONE);
            com.hedgelab.marketexplorer.dto.strategy.EquityPoint prev = equityCurve.get(equityCurve.size() - 1);
            equityCurve.set(equityCurve.size() - 1, new com.hedgelab.marketexplorer.dto.strategy.EquityPoint(prev.timestamp(), normalizedEquity, prev.buyAndHoldEquity()));
        }

        BigDecimal strategyReturn = portfolio.getReturn(closes.get(closes.size() - 1));
        BigDecimal buyAndHoldReturn = closes.get(closes.size() - 1)
                .divide(closes.get(0), 12, RoundingMode.HALF_UP)
                .subtract(BigDecimal.ONE);
                
        List<com.hedgelab.marketexplorer.dto.strategy.StrategyTrade> tradeLedger = portfolio.getClosedTrades();
        int tradeCount = tradeLedger.size();
        
        int winningTrades = 0;
        int losingTrades = 0;
        BigDecimal grossProfit = BigDecimal.ZERO;
        BigDecimal grossLoss = BigDecimal.ZERO;
        
        for (com.hedgelab.marketexplorer.dto.strategy.StrategyTrade trade : tradeLedger) {
            if (trade.returnPercentage().compareTo(BigDecimal.ZERO) > 0) {
                winningTrades++;
                grossProfit = grossProfit.add(trade.returnPercentage());
            } else {
                losingTrades++;
                grossLoss = grossLoss.add(trade.returnPercentage().abs());
            }
        }
        
        BigDecimal winRate = tradeCount > 0 ? 
            new BigDecimal(winningTrades).divide(new BigDecimal(tradeCount), 6, RoundingMode.HALF_UP) : BigDecimal.ZERO;
        BigDecimal profitFactor = grossLoss.compareTo(BigDecimal.ZERO) > 0 ?
            grossProfit.divide(grossLoss, 6, RoundingMode.HALF_UP) : (grossProfit.compareTo(BigDecimal.ZERO) > 0 ? new BigDecimal("999.99") : BigDecimal.ZERO);
            
        BigDecimal exposure = new BigDecimal(daysInvested).divide(new BigDecimal(prices.size()), 6, RoundingMode.HALF_UP);
        int yearsData = Math.max(1, prices.size() / 252);
        BigDecimal turnover = new BigDecimal(tradeCount).divide(new BigDecimal(yearsData), 6, RoundingMode.HALF_UP);
        
        double years = prices.size() / 252.0;
        double annRetDouble = Math.pow(strategyReturn.doubleValue() + 1.0, 1.0 / years) - 1.0;
        BigDecimal annualizedReturn = new BigDecimal(Double.isNaN(annRetDouble) ? 0 : annRetDouble).setScale(6, RoundingMode.HALF_UP);
        
        double sum = 0.0;
        for (BigDecimal r : dailyReturns) {
            sum += r.doubleValue();
        }
        double mean = dailyReturns.isEmpty() ? 0 : sum / dailyReturns.size();
        double varianceSum = 0.0;
        for (BigDecimal r : dailyReturns) {
            varianceSum += Math.pow(r.doubleValue() - mean, 2);
        }
        double variance = dailyReturns.isEmpty() ? 0 : varianceSum / dailyReturns.size();
        double annVolDouble = Math.sqrt(variance) * Math.sqrt(252.0);
        BigDecimal annualizedVolatility = new BigDecimal(Double.isNaN(annVolDouble) ? 0 : annVolDouble).setScale(6, RoundingMode.HALF_UP);
        
        BigDecimal sharpeRatio = annVolDouble > 0 ? 
            new BigDecimal(annRetDouble / annVolDouble).setScale(6, RoundingMode.HALF_UP) : BigDecimal.ZERO;
            
        double downsideVarianceSum = 0.0;
        int downsideCount = 0;
        for (BigDecimal r : dailyReturns) {
            if (r.doubleValue() < 0) {
                downsideVarianceSum += Math.pow(r.doubleValue(), 2);
                downsideCount++;
            }
        }
        double downsideDev = Math.sqrt((downsideCount > 0 && dailyReturns.size() > 0 ? downsideVarianceSum / dailyReturns.size() : 0.0)) * Math.sqrt(252.0);
        BigDecimal sortinoRatio = downsideDev > 0 ?
            new BigDecimal(annRetDouble / downsideDev).setScale(6, RoundingMode.HALF_UP) : BigDecimal.ZERO;
            
        Optional<Company> companyOpt = companyRepository.findBySymbol(symbol);
        if (companyOpt.isPresent()) {
            BacktestRun run = BacktestRun.builder()
                .company(companyOpt.get())
                .strategy("SMA_CROSSOVER")
                .parameters(String.format("fast=%d,slow=%d,cost=%.5f", fastPeriod, slowPeriod, transactionCostRate))
                .startTime(prices.get(0).timestamp())
                .endTime(prices.get(prices.size() - 1).timestamp())
                .strategyReturn(strategyReturn.setScale(6, RoundingMode.HALF_UP))
                .buyAndHoldReturn(buyAndHoldReturn.setScale(6, RoundingMode.HALF_UP))
                .annualizedReturn(annualizedReturn)
                .annualizedVolatility(annualizedVolatility)
                .sharpeRatio(sharpeRatio)
                .sortinoRatio(sortinoRatio)
                .maxDrawdown(maxDrawdown.setScale(6, RoundingMode.HALF_UP))
                .tradeCount(tradeCount)
                .winningTrades(winningTrades)
                .losingTrades(losingTrades)
                .winRate(winRate.setScale(6, RoundingMode.HALF_UP))
                .profitFactor(profitFactor.setScale(6, RoundingMode.HALF_UP))
                .turnover(turnover)
                .exposure(exposure.setScale(6, RoundingMode.HALF_UP))
                .transactionCostRate(transactionCostRate)
                .build();

            List<BacktestTrade> dbTrades = tradeLedger.stream().map(t -> BacktestTrade.builder()
                .backtestRun(run)
                .tradeType("LONG")
                .entryTime(t.entryTimestamp())
                .entryPrice(t.entryPrice())
                .exitTime(t.exitTimestamp())
                .exitPrice(t.exitPrice())
                .profit(t.exitPrice().subtract(t.entryPrice()))
                .returnPercent(t.returnPercentage())
                .durationDays(java.time.temporal.ChronoUnit.DAYS.between(t.entryTimestamp(), t.exitTimestamp()))
                .build()).toList();

            run.getTrades().addAll(dbTrades);
            
            try {
                backtestRunRepository.save(run);
            } catch (Exception ex) {
                System.err.println("Failed to persist backtest run: " + ex.getMessage());
            }
        }

        return new SmaCrossoverBacktestResponse(
                symbol.toUpperCase(),
                "SMA20/SMA50 crossover",
                prices.get(0).timestamp(),
                prices.get(prices.size() - 1).timestamp(),
                prices.size(),
                strategyReturn.setScale(6, RoundingMode.HALF_UP),
                buyAndHoldReturn.setScale(6, RoundingMode.HALF_UP),
                annualizedReturn,
                annualizedVolatility,
                sharpeRatio,
                sortinoRatio,
                maxDrawdown.setScale(6, RoundingMode.HALF_UP),
                tradeCount,
                winningTrades,
                losingTrades,
                winRate.setScale(6, RoundingMode.HALF_UP),
                profitFactor.setScale(6, RoundingMode.HALF_UP),
                turnover,
                exposure.setScale(6, RoundingMode.HALF_UP),
                transactionCostRate,
                equityCurve,
                tradeLedger
        );
    }

    private boolean isBullishCross(
            int index,
            List<BigDecimal> fast,
            List<BigDecimal> slow
    ) {
        return hasValues(index, fast, slow)
                && hasValues(index - 1, fast, slow)
                && fast.get(index - 1).compareTo(slow.get(index - 1)) <= 0
                && fast.get(index).compareTo(slow.get(index)) > 0;
    }

    private boolean isBearishCross(
            int index,
            List<BigDecimal> fast,
            List<BigDecimal> slow
    ) {
        return hasValues(index, fast, slow)
                && hasValues(index - 1, fast, slow)
                && fast.get(index - 1).compareTo(slow.get(index - 1)) >= 0
                && fast.get(index).compareTo(slow.get(index)) < 0;
    }

    private boolean hasValues(
            int index,
            List<BigDecimal> fast,
            List<BigDecimal> slow
    ) {
        return index >= 0
                && fast.get(index) != null
                && slow.get(index) != null;
    }
}
