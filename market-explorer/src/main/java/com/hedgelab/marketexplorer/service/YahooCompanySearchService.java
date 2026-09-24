package com.hedgelab.marketexplorer.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hedgelab.marketexplorer.dto.company.CompanySearchResult;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;

@Service
public class YahooCompanySearchService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public YahooCompanySearchService() {

        this.restClient = RestClient.builder()
                .baseUrl("https://query1.finance.yahoo.com")
                .defaultHeader(
                        "User-Agent",
                        "Mozilla/5.0"
                )
                .defaultHeader(
                        "Accept",
                        "application/json"
                )
                .build();

        this.objectMapper = new ObjectMapper();
    }

    public List<CompanySearchResult> search(String query) {

        String response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/v1/finance/search")
                        .queryParam("q", query)
                        .queryParam("quotesCount", 10)
                        .queryParam("newsCount", 0)
                        .build())
                .retrieve()
                .body(String.class);

        return parseResponse(response);
    }

    private List<CompanySearchResult> parseResponse(
            String response
    ) {

        try {

            JsonNode root =
                    objectMapper.readTree(response);

            JsonNode quotes =
                    root.path("quotes");

            List<CompanySearchResult> results =
                    new ArrayList<>();

            for (JsonNode quote : quotes) {

                String symbol =
                        quote.path("symbol").asText();

                String name =
                        quote.path("longname").asText(
                                quote.path("shortname").asText()
                        );

                String exchange =
                        quote.path("exchange").asText();

                String type =
                        quote.path("quoteType").asText();

                results.add(
                        new CompanySearchResult(
                                symbol,
                                name,
                                exchange,
                                type
                        )
                );
            }

            return results;

        } catch (Exception e) {

            throw new IllegalStateException(
                    "Failed to parse Yahoo search response",
                    e
            );
        }
    }
}