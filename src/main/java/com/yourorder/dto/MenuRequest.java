package com.yourorder.dto;

import com.yourorder.model.MenuItem;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Used for both creating and replacing a restaurant's menu.
 * Partial updates (add/remove single items) will use
 * dedicated endpoints — not this DTO.
 */
@Data
public class MenuRequest {

    @NotBlank(message = "Restaurant ID is required")
    private String restaurantId;

    @NotEmpty(message = "Menu must contain at least one item")
    @Valid                              // Triggers nested validation on each MenuItemRequest
    private List<MenuItemRequest> items = new ArrayList<>();

    // ── Nested DTO ───────────────────────────────────────────────────────────

    @Data
    public static class MenuItemRequest {

        @NotBlank(message = "Item name is required")
        @Size(max = 100, message = "Item name must not exceed 100 characters")
        private String name;

        @Size(max = 300, message = "Description must not exceed 300 characters")
        private String description;

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.00", inclusive = false, message = "Price must be greater than 0")
        @Digits(integer = 6, fraction = 2, message = "Price must have at most 6 integer digits and 2 decimal places")
        private BigDecimal price;

        @NotNull(message = "Category is required")
        private MenuItem.Category category;

        private boolean available = true;

        private String imageUrl;

        @Min(value = 1, message = "Prep time must be at least 1 minute")
        @Max(value = 180, message = "Prep time must not exceed 180 minutes")
        private Integer prepTimeMinutes;
    }
}