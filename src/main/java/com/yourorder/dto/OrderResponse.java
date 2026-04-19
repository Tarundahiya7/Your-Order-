package com.yourorder.dto;

import com.yourorder.model.Order;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Returned after placing an order and on subsequent status polls.
 * Also broadcast via WebSocket when order status changes.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponse {

    private String id;
    private String restaurantId;
    private String tableId;
    private String userId;

    private List<OrderItemResponse> items;

    private Order.OrderStatus status;
    private Order.PaymentStatus paymentStatus;

    private BigDecimal totalPrice;
    private String specialInstructions;

    private Instant placedAt;
    private Instant confirmedAt;
    private Instant completedAt;

    // ── Nested DTO ───────────────────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderItemResponse {
        private String menuItemId;
        private String itemName;
        private int quantity;
        private BigDecimal unitPrice;
        private BigDecimal subtotal;
        private String notes;
    }
}