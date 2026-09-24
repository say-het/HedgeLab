package com.hedgelab.marketexplorer.service;

import com.hedgelab.marketexplorer.dto.CompanyRequest;
import com.hedgelab.marketexplorer.dto.CompanyResponse;
import com.hedgelab.marketexplorer.model.Company;
import com.hedgelab.marketexplorer.repository.CompanyRepository;
import org.springframework.stereotype.Service;
import com.hedgelab.marketexplorer.exception.CompanyAlreadyExistsException;

import java.util.List;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    public List<CompanyResponse> getAllCompanies() {
        return companyRepository.findAll()
                .stream()
                .map(CompanyResponse::from)
                .toList();
    }

    public CompanyResponse createCompany(CompanyRequest request) {
        String symbol = request.symbol().toUpperCase();

        if (companyRepository.existsBySymbol(symbol)) {
            throw new CompanyAlreadyExistsException(symbol);
        }

        Company company = Company.builder()
                .symbol(request.symbol().toUpperCase())
                .name(request.name())
                .exchange(request.exchange())
                .sector(request.sector())
                .build();

        Company savedCompany = companyRepository.save(company);

        return CompanyResponse.from(savedCompany);
    }
}