package com.hedgelab.marketexplorer.repository;

import com.hedgelab.marketexplorer.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    Optional<Company> findBySymbol(String symbol);

    boolean existsBySymbol(String symbol);
}