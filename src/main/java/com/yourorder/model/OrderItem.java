package com.yourorder.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Embedded subdocument within Order.
 * Snapshot of the item at order time — price/name must NOT reference
 * the live MenuItem, since menu prices can change after an order is placed.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    private String menuItemId;   // Reference kept for analytics/reporting only

    private String itemName;     // Snapshot: name at time of order

    private int quantity;

    private BigDecimal unitPrice; // Snapshot: price at time of order

    private BigDecimal subtotal;  // unitPrice × quantity — stored explicitly

    private String notes;         // e.g. "no onions", "extra spicy"
}