package com.yourorder.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.util.List;

/**
 * Submitted by the customer after scanning the QR code and selecting items.
 * userId is resolved server-side from the JWT (or assigned as guest) —
 * clients must NOT send userId in the request body.
 */
@Data
public class OrderRequest {

    @NotBlank(message = "Restaurant ID is required")
    private String restaurantId;

    @NotBlank(message = "Table ID is required")
    private String tableId;

    @NotEmpty(message = "Order must contain at least one item")
    @Valid
    private List<OrderItemRequest> items;

    @Size(max = 500, message = "Special instructions must not exceed 500 characters")
    private String specialInstructions;

    // ── Nested DTO ───────────────────────────────────────────────────────────

    @Data
    public static class OrderItemRequest {

        @NotBlank(message = "Menu item ID is required")
        private String menuItemId;

        @Min(value = 1, message = "Quantity must be at least 1")
        @Max(value = 20, message = "Quantity cannot exceed 20 per item")
        private int quantity;

        @Size(max = 200, message = "Item notes must not exceed 200 characters")
        private String notes;    // e.g. "no onions", "well done"
    }
}