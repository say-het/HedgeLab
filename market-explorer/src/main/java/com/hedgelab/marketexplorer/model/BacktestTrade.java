package com.hedgelab.marketexplorer.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "backtest_trades")
@Data
@EqualsAndHashCode(exclude = "backtestRun")
@ToString(exclude = "backtestRun")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BacktestTrade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "backtest_run_id", nullable = false)
    private BacktestRun backtestRun;

    @Column(nullable = false)
    private String tradeType;

    @Column(nullable = false)
    private Instant entryTime;

    @Column(precision = 19, scale = 6, nullable = false)
    private BigDecimal entryPrice;

    @Column(nullable = false)
    private Instant exitTime;

    @Column(precision = 19, scale = 6, nullable = false)
    private BigDecimal exitPrice;

    @Column(precision = 19, scale = 6)
    private BigDecimal profit;

    @Column(precision = 19, scale = 6)
    private BigDecimal returnPercent;

    private Long durationDays;
}
