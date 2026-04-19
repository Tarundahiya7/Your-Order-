package com.yourorder.dto;

import com.yourorder.model.Order;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentStatusUpdateRequest {

    @NotNull(message = "Payment status is required")
    private Order.PaymentStatus paymentStatus;
}