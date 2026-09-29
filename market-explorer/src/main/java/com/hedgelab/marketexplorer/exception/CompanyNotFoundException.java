package com.hedgelab.marketexplorer.exception;

public class CompanyNotFoundException extends RuntimeException {

    public CompanyNotFoundException(String symbol) {
        super("Company not found for symbol '" + symbol + "'");
    }
}