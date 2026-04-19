package com.yourorder.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class TableRequest {

    @NotBlank(message = "Restaurant ID is required")
    private String restaurantId;

    @NotBlank(message = "Table ID is required")
    @Size(min = 1, max = 20, message = "Table ID must be between 1 and 20 characters")
    @Pattern(
        regexp = "^[a-zA-Z0-9_-]+$",
        message = "Table ID may only contain letters, digits, hyphens and underscores"
    )
    private String tableId;         // Human-readable: "T-01", "VIP-2", "PATIO-3"

    @Min(value = 1, message = "Table number must be at least 1")
    @Max(value = 9999, message = "Table number must not exceed 9999")
    private int tableNumber;

    @Min(value = 1, message = "Capacity must be at least 1")
    @Max(value = 50, message = "Capacity must not exceed 50")
    private int capacity;
}