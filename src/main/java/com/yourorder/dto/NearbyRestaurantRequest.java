package com.yourorder.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class NearbyRestaurantRequest {

    @NotNull(message = "Latitude is required")
    @DecimalMin(value = "-90.0")
    @DecimalMax(value = "90.0")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    @DecimalMin(value = "-180.0")
    @DecimalMax(value = "180.0")
    private Double longitude;

    // Default 10km radius
    private double radiusKm = 10.0;
}