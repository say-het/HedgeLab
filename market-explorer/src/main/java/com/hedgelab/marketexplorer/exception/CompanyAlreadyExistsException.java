package com.hedgelab.marketexplorer.exception;

public class CompanyAlreadyExistsException extends RuntimeException {

    public CompanyAlreadyExistsException(String symbol) {
        super("Company with symbol '" + symbol + "' already exists");
    }
}