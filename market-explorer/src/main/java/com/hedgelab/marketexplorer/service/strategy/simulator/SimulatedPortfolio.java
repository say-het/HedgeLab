package com.hedgelab.marketexplorer.service.strategy.simulator;

import com.hedgelab.marketexplorer.dto.strategy.StrategyTrade;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class SimulatedPortfolio {
    private final BigDecimal initialCash;
    private BigDecimal cash;
    private BigDecimal shares;
    private BigDecimal averageEntryPrice;
    private Instant currentEntryTime;

    private final List<StrategyTrade> closedTrades;
    private final List<SimulatedFill> fills;

    public SimulatedPortfolio(BigDecimal initialCash) {
        this.initialCash = initialCash;
        this.cash = initialCash;
        this.shares = BigDecimal.ZERO;
        this.closedTrades = new ArrayList<>();
        this.fills = new ArrayList<>();
    }

    public BigDecimal getEquity(BigDecimal currentPrice) {
        return cash.add(shares.multiply(currentPrice));
    }

    public boolean hasPosition() {
        return shares.compareTo(BigDecimal.ZERO) > 0;
    }
    
    public BigDecimal getCash() {
        return cash;
    }
    
    public BigDecimal getShares() {
        return shares;
    }

    public void processOrder(Order order, BigDecimal fillPrice, BigDecimal transactionCostRate) {
        if (order.action() == Order.OrderAction.BUY_TO_OPEN) {
            BigDecimal currentEquity = getEquity(fillPrice);
            
            // Deduct transaction costs from available equity
            BigDecimal transactionCostValue = currentEquity.multiply(transactionCostRate);
            BigDecimal availableForShares = currentEquity.subtract(transactionCostValue);
            
            // Buy as many shares as possible
            BigDecimal fillShares = availableForShares.divide(fillPrice, 12, RoundingMode.HALF_UP);
            
            this.cash = availableForShares.subtract(fillShares.multiply(fillPrice));
            this.shares = fillShares;
            this.averageEntryPrice = fillPrice;
            this.currentEntryTime = order.timestamp();

            fills.add(new SimulatedFill(order, fillPrice, fillShares, transactionCostValue, order.timestamp()));

        } else if (order.action() == Order.OrderAction.SELL_TO_CLOSE) {
            BigDecimal sharesToSell = this.shares;
            BigDecimal grossProceeds = sharesToSell.multiply(fillPrice);
            
            // Deduct transaction costs from proceeds
            BigDecimal transactionCostValue = grossProceeds.multiply(transactionCostRate);
            BigDecimal netProceeds = grossProceeds.subtract(transactionCostValue);

            this.cash = this.cash.add(netProceeds);
            this.shares = BigDecimal.ZERO;

            // Compute precise entry-to-exit return including transaction costs
            BigDecimal rawReturn = fillPrice.divide(this.averageEntryPrice, 12, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.ONE.subtract(transactionCostRate))
                    .multiply(BigDecimal.ONE.subtract(transactionCostRate))
                    .subtract(BigDecimal.ONE);

            closedTrades.add(new StrategyTrade(
                    currentEntryTime, this.averageEntryPrice,
                    order.timestamp(), fillPrice,
                    rawReturn
            ));

            fills.add(new SimulatedFill(order, fillPrice, sharesToSell, transactionCostValue, order.timestamp()));

            this.averageEntryPrice = null;
            this.currentEntryTime = null;
        }
    }

    public List<StrategyTrade> getClosedTrades() {
        return closedTrades;
    }
    
    public List<SimulatedFill> getFills() {
        return fills;
    }

    public BigDecimal getReturn(BigDecimal currentPrice) {
        return getEquity(currentPrice)
                .divide(initialCash, 12, RoundingMode.HALF_UP)
                .subtract(BigDecimal.ONE);
    }
}
