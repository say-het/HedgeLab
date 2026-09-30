package com.hedgelab.marketexplorer.repository;

import com.hedgelab.marketexplorer.model.BacktestRun;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface BacktestRunRepository extends JpaRepository<BacktestRun, Long> {
    List<BacktestRun> findByCompanyIdOrderByCreatedAtDesc(Long companyId);

    @Query("SELECT b FROM BacktestRun b JOIN FETCH b.company c WHERE c.symbol = :symbol ORDER BY b.createdAt DESC")
    List<BacktestRun> findByCompanySymbolOrderByCreatedAtDesc(@Param("symbol") String symbol);
}
