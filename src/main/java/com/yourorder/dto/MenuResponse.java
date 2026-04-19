package com.yourorder.dto;

import com.yourorder.model.MenuItem;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Public-facing menu response — safe to return to unauthenticated
 * customers scanning a QR code. No internal IDs exposed beyond itemId.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MenuResponse {

    private String id;
    private String restaurantId;
    private boolean active;
    private Instant updatedAt;
    private List<MenuItemResponse> items;

    // ── Nested DTO ───────────────────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MenuItemResponse {
        private String itemId;
        private String name;
        private String description;
        private BigDecimal price;
        private MenuItem.Category category;
        private boolean available;
        private String imageUrl;
        private Integer prepTimeMinutes;
    }
}