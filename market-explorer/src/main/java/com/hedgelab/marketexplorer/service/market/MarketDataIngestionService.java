package com.hedgelab.marketexplorer.service;

import com.hedgelab.marketexplorer.dto.company.CompanySearchResult;
import com.hedgelab.marketexplorer.dto.market.MarketCandle;
import com.hedgelab.marketexplorer.dto.market.StockPriceResponse;
import com.hedgelab.marketexplorer.model.Company;
import com.hedgelab.marketexplorer.model.StockPrice;
import com.hedgelab.marketexplorer.repository.CompanyRepository;
import com.hedgelab.marketexplorer.repository.StockPriceRepository;
import com.hedgelab.marketexplorer.service.market.MarketDataProvider;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class MarketDataIngestionService {

    private final CompanyRepository companyRepository;
    private final StockPriceRepository stockPriceRepository;
    private final MarketDataProvider marketDataProvider;
    private final YahooCompanySearchService yahooCompanySearchService;

    public MarketDataIngestionService(
            CompanyRepository companyRepository,
            StockPriceRepository stockPriceRepository,
            MarketDataProvider marketDataProvider,
            YahooCompanySearchService yahooCompanySearchService
    ) {
        this.companyRepository = companyRepository;
        this.stockPriceRepository = stockPriceRepository;
        this.marketDataProvider = marketDataProvider;
        this.yahooCompanySearchService = yahooCompanySearchService;
    }

    @Transactional
    public int ingest(
            String symbol,
            Instant from,
            Instant to
    ) {

        Company company = getOrCreateCompany(symbol);

        List<MarketCandle> candles =
                marketDataProvider.getHistoricalPrices(
                        symbol,
                        from,
                        to
                );

        int saved = 0;

        for (MarketCandle candle : candles) {

            boolean exists =
                    stockPriceRepository
                            .existsByCompanyIdAndTimestamp(
                                    company.getId(),
                                    candle.timestamp()
                            );

            if (exists) {
                continue;
            }

            StockPrice price = StockPrice.builder()
                    .company(company)
                    .timestamp(candle.timestamp())
                    .open(candle.open())
                    .high(candle.high())
                    .low(candle.low())
                    .close(candle.close())
                    .volume(candle.volume())
                    .build();

            stockPriceRepository.save(price);
            saved++;
        }

        return saved;
    }

    public Page<StockPriceResponse> getHistoricalData(
            String symbol,
            Instant from,
            Instant to,
            Pageable pageable
    ) {

        String normalizedSymbol =
                symbol.toUpperCase().trim();

        Company company =
                companyRepository
                        .findBySymbol(normalizedSymbol)
                        .orElse(null);

        /*
         * Company doesn't exist yet.
         * Fetch it from Yahoo and ingest its history.
         */
        if (company == null) {

            getOrCreateCompany(normalizedSymbol);

            ingest(
                    normalizedSymbol,
                    from,
                    to
            );
        }

        /*
         * Company exists, but there may be no historical
         * data for the requested period.
         */
        Page<StockPriceResponse> result =
                stockPriceRepository
                        .findByCompanySymbolAndTimestampBetweenOrderByTimestampAsc(
                                normalizedSymbol,
                                from,
                                to,
                                pageable
                        )
                        .map(StockPriceResponse::from);

        /*
         * If no data exists, fetch it from Yahoo.
         */
        if (result.isEmpty()) {

            ingest(
                    normalizedSymbol,
                    from,
                    to
            );

            result =
                    stockPriceRepository
                            .findByCompanySymbolAndTimestampBetweenOrderByTimestampAsc(
                                    normalizedSymbol,
                                    from,
                                    to,
                                    pageable
                            )
                            .map(StockPriceResponse::from);
        }

        return result;
    }

    private Company getOrCreateCompany(String symbol) {

        String normalizedSymbol =
                symbol.toUpperCase().trim();

        return companyRepository
                .findBySymbol(normalizedSymbol)
                .orElseGet(() -> {

                    List<CompanySearchResult> results =
                            yahooCompanySearchService.search(
                                    normalizedSymbol
                            );

                    CompanySearchResult match =
                            results.stream()
                                    .filter(result ->
                                            result.symbol()
                                                    .equalsIgnoreCase(
                                                            normalizedSymbol + ".NS"
                                                    )
                                    )
                                    .findFirst()
                                    .orElse(
                                            results.stream()
                                                    .filter(result ->
                                                            result.symbol()
                                                                    .equalsIgnoreCase(
                                                                            normalizedSymbol
                                                                    )
                                                    )
                                                    .findFirst()
                                                    .orElse(null)
                                    );

                    if (match == null) {
                        throw new IllegalArgumentException(
                                "Company not found: " + normalizedSymbol
                        );
                    }

                    Company company = Company.builder()
                            .symbol(normalizedSymbol)
                            .name(match.name())
                            .exchange(match.exchange())
                            .sector(null)
                            .build();

                    return companyRepository.save(company);
                });
    }
}