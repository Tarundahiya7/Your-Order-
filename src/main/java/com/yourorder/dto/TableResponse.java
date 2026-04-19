package com.yourorder.dto;

import com.yourorder.model.RestaurantQR;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TableResponse {

    private String id;               // MongoDB internal ID
    private String tableId;          // Human-readable: "T-01"
    private String restaurantId;
    private int    tableNumber;
    private int    capacity;
    private String qrCodeUrl;        // URL to download/view the QR image
    private String qrCodePayload;    // URL encoded inside the QR code
    // private RestaurantQR.TableStatus status;
    private Instant createdAt;
}