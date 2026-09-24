package com.hedgelab.marketexplorer.dto.company;

public record CompanySearchResult(
        String symbol,
        String name,
        String exchange,
        String type
) {
}