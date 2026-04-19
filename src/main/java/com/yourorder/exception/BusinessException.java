package com.yourorder.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Thrown when a request is structurally valid but violates a business rule.
 * Examples:
 *   - Placing an order at a restaurant that isn't approved yet
 *   - Adding a menu item to a restaurant you don't own
 *   - Trying to cancel an order that is already SERVED
 *
 * Maps to HTTP 422 Unprocessable Entity.
 */
@ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
public class BusinessException extends RuntimeException {

    public BusinessException(String message) {
        super(message);
    }
}