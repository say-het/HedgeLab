package com.hedgelab.marketexplorer.repository;

import com.hedgelab.marketexplorer.model.StockPrice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;

public interface StockPriceRepository
        extends JpaRepository<StockPrice, Long> {

    boolean existsByCompanyIdAndTimestamp(
            Long companyId,
            Instant timestamp
    );

    Page<StockPrice> findByCompanySymbolAndTimestampBetweenOrderByTimestampAsc(
            String symbol,
            Instant from,
            Instant to,
            Pageable pageable
    );
}