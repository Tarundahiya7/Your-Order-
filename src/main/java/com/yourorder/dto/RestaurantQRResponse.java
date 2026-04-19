package com.yourorder.dto;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RestaurantQRResponse {
    private String  id;
    private String  restaurantId;
    private String  qrCodeUrl;
    private String  qrCodePayload;
    private Instant createdAt;
}