package com.hedgelab.marketexplorer.dto;

import com.hedgelab.marketexplorer.model.Company;

public record CompanyResponse(
        Long id,
        String symbol,
        String name,
        String exchange,
        String sector
) {

    public static CompanyResponse from(Company company) {
        return new CompanyResponse(
                company.getId(),
                company.getSymbol(),
                company.getName(),
                company.getExchange(),
                company.getSector()
        );
    }
}