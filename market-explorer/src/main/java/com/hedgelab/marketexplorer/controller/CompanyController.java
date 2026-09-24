package com.hedgelab.marketexplorer.controller;

import com.hedgelab.marketexplorer.dto.CompanyRequest;
import com.hedgelab.marketexplorer.dto.CompanyResponse;
import com.hedgelab.marketexplorer.service.CompanyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.hedgelab.marketexplorer.dto.company.CompanySearchResult;
import com.hedgelab.marketexplorer.service.YahooCompanySearchService;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
@CrossOrigin(origins = "http://localhost:5173")
public class CompanyController {

    private final CompanyService companyService;
    private final YahooCompanySearchService yahooCompanySearchService;
    public CompanyController(
            CompanyService companyService,
            YahooCompanySearchService yahooCompanySearchService
    ) {
        this.companyService = companyService;
        this.yahooCompanySearchService = yahooCompanySearchService;
    }
    @GetMapping("/search")
    public List<CompanySearchResult> searchCompanies(
            @RequestParam String q
    ) {
        return yahooCompanySearchService.search(q);
    }
    @GetMapping
    public List<CompanyResponse> getAllCompanies() {
        return companyService.getAllCompanies();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CompanyResponse createCompany(
            @Valid @RequestBody CompanyRequest request
    ) {
        return companyService.createCompany(request);
    }
}