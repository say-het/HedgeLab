package com.hedgelab.marketexplorer.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.time.Instant;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(CompanyAlreadyExistsException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErrorResponse handleCompanyAlreadyExists(
            CompanyAlreadyExistsException ex
    ) {
        return new ErrorResponse(
                Instant.now(),
                409,
                "Conflict",
                ex.getMessage()
        );
    }

        @ExceptionHandler(CompanyNotFoundException.class)
        @ResponseStatus(HttpStatus.NOT_FOUND)
        public ErrorResponse handleCompanyNotFound(
                        CompanyNotFoundException ex
        ) {
                return new ErrorResponse(
                                Instant.now(),
                                404,
                                "Not Found",
                                ex.getMessage()
                );
        }

        @ExceptionHandler(MarketDataProviderException.class)
        @ResponseStatus(HttpStatus.BAD_GATEWAY)
        public ErrorResponse handleMarketDataProviderFailure(
                        MarketDataProviderException ex
        ) {
                return new ErrorResponse(
                                Instant.now(),
                                502,
                                "Bad Gateway",
                                ex.getMessage()
                );
        }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse handleValidationException(
            MethodArgumentNotValidException ex
    ) {
        String message = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .findFirst()
                .orElse("Invalid request");

        return new ErrorResponse(
                Instant.now(),
                400,
                "Bad Request",
                message
        );
    }

        @ExceptionHandler(IllegalArgumentException.class)
        @ResponseStatus(HttpStatus.BAD_REQUEST)
        public ErrorResponse handleIllegalArgument(
                        IllegalArgumentException ex
        ) {
                return new ErrorResponse(
                                Instant.now(),
                                400,
                                "Bad Request",
                                ex.getMessage()
                );
        }

    public record ErrorResponse(
            Instant timestamp,
            int status,
            String error,
            String message
    ) {
    }
}