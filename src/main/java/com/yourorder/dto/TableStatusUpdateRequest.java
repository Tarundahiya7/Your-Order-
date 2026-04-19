package com.yourorder.dto;

import com.yourorder.model.RestaurantQR;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TableStatusUpdateRequest {

    // @NotNull(message = "Status is required")
    // private RestaurantQR.TableStatus status;
}