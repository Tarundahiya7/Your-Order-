package com.yourorder.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Getter;
import org.springframework.http.HttpStatus;

import java.time.Instant;

@Getter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {

    private final Instant timestamp = Instant.now();
    private final int status;
    private final String error;
    private final String message;
    private final Object details;      // Field-level errors or null

    public ErrorResponse(HttpStatus httpStatus, String message, Object details) {
        this.status  = httpStatus.value();
        this.error   = httpStatus.getReasonPhrase();
        this.message = message;
        this.details = details;
    }
}