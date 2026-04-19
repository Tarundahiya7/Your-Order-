package com.yourorder.dto;

import com.yourorder.model.Order;
import lombok.Data;
import org.springframework.data.domain.Sort;

/**
 * Query parameters for order listing endpoints.
 */
@Data
public class OrderFilterRequest {

    private int page    = 0;
    private int size    = 20;
    private String sortDir = "desc";         // Latest orders first by default

    // Optional filters
    private Order.OrderStatus  status;
    private Order.PaymentStatus paymentStatus;
    private String tableId;

    public Sort.Direction getSortDirection() {
        return "asc".equalsIgnoreCase(sortDir)
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;
    }

    public int getSafeSize() {
        return Math.min(Math.max(size, 1), 100);
    }
}