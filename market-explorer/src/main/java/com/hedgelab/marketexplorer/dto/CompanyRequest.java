package com.hedgelab.marketexplorer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CompanyRequest(

        @NotBlank
        @Size(max = 20)
        String symbol,

        @NotBlank
        @Size(max = 150)
        String name,

        @Size(max = 20)
        String exchange,

        @Size(max = 100)
        String sector

) {
}