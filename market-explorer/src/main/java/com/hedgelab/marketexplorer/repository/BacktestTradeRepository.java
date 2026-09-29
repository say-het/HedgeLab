package com.hedgelab.marketexplorer.repository;

import com.hedgelab.marketexplorer.model.BacktestTrade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BacktestTradeRepository extends JpaRepository<BacktestTrade, Long> {
    List<BacktestTrade> findByBacktestRunIdOrderByEntryTimeAsc(Long backtestRunId);
}
