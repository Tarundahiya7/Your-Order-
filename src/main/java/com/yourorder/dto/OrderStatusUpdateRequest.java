package com.yourorder.dto;

import com.yourorder.model.Order;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * Used by restaurant staff to advance an order through its lifecycle.
 * Valid transitions are enforced in OrderService, not here.
 */
@Data
public class OrderStatusUpdateRequest {

    @NotNull(message = "Status is required")
    private Order.OrderStatus status;
}