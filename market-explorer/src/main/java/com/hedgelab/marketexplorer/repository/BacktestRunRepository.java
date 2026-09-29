package com.hedgelab.marketexplorer.repository;

import com.hedgelab.marketexplorer.model.BacktestRun;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BacktestRunRepository extends JpaRepository<BacktestRun, Long> {
    List<BacktestRun> findByCompanyIdOrderByCreatedAtDesc(Long companyId);
    List<BacktestRun> findByCompanySymbolOrderByCreatedAtDesc(String symbol);
}
