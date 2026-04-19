package com.yourorder.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
// Compound index: efficiently fetch all active orders for a restaurant
@CompoundIndex(name = "restaurant_status_idx", def = "{'restaurantId': 1, 'status': 1}")
public class Order {

    @Id
    private String id;

    @Indexed
    private String userId;           // References User.id (null if guest checkout)

    @Indexed
    private String restaurantId;     // References Restaurant.id

    private String tableId;          // References Table.tableId

    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    @Builder.Default
    private OrderStatus status = OrderStatus.PENDING;

    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

    private BigDecimal totalPrice;

    private String specialInstructions;

    @Builder.Default
    private Instant placedAt = Instant.now();

    private Instant confirmedAt;

    private Instant completedAt;

    // ── Enums ────────────────────────────────────────────────────────────────

    public enum OrderStatus {
        PENDING,        // Just placed, awaiting restaurant confirmation
        CONFIRMED,      // Restaurant accepted the order
        PREPARING,      // Kitchen is working on it
        READY,          // Ready to be served
        SERVED,         // Delivered to the table
        CANCELLED       // Cancelled by customer or restaurant
    }

    public enum PaymentStatus {
        UNPAID,
        PAID,
        REFUNDED
    }
}