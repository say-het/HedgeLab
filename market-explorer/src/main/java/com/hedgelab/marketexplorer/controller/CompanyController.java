package com.hedgelab.marketexplorer.controller;

import com.hedgelab.marketexplorer.dto.CompanyRequest;
import com.hedgelab.marketexplorer.dto.CompanyResponse;
import com.hedgelab.marketexplorer.service.CompanyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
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