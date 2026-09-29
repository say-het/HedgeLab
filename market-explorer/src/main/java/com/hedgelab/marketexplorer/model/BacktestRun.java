package com.hedgelab.marketexplorer.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "backtest_runs")
@Data
@EqualsAndHashCode(exclude = "trades")
@ToString(exclude = "trades")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BacktestRun {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(nullable = false)
    private String strategy;
    
    @Column(length = 1000)
    private String parameters;

    @Column(name = "start_time", nullable = false)
    private Instant startTime;

    @Column(name = "end_time", nullable = false)
    private Instant endTime;
    
    @Column(precision = 19, scale = 6)
    private BigDecimal strategyReturn;
    
    @Column(precision = 19, scale = 6)
    private BigDecimal buyAndHoldReturn;
    
    @Column(precision = 19, scale = 6)
    private BigDecimal annualizedReturn;
    
    @Column(precision = 19, scale = 6)
    private BigDecimal annualizedVolatility;
    
    @Column(precision = 19, scale = 4)
    private BigDecimal sharpeRatio;
    
    @Column(precision = 19, scale = 4)
    private BigDecimal sortinoRatio;
    
    @Column(precision = 19, scale = 4)
    private BigDecimal maxDrawdown;

    private Integer tradeCount;
    private Integer winningTrades;
    private Integer losingTrades;
    
    @Column(precision = 19, scale = 4)
    private BigDecimal winRate;
    
    @Column(precision = 19, scale = 4)
    private BigDecimal profitFactor;
    
    @Column(precision = 19, scale = 4)
    private BigDecimal turnover;
    
    @Column(precision = 19, scale = 4)
    private BigDecimal exposure;
    
    @Column(precision = 19, scale = 6)
    private BigDecimal transactionCostRate;

    @OneToMany(mappedBy = "backtestRun", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<BacktestTrade> trades = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }
}
