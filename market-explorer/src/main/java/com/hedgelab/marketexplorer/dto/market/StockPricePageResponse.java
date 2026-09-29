package com.hedgelab.marketexplorer.dto.market;

import org.springframework.data.domain.Page;

import java.util.List;

public record StockPricePageResponse(
        List<StockPriceResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages
) {

    public static StockPricePageResponse from(Page<StockPriceResponse> result) {
        return new StockPricePageResponse(
                result.getContent(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
    }
}