package com.yourorder.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "restaurant_qr")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RestaurantQR {

    @Id
    private String id;

    @Indexed(unique = true)
    private String restaurantId;     // One QR per restaurant

    private String qrCodeUrl;        // URL to PNG image
    private String qrCodePayload;    // URL encoded inside QR

    @Builder.Default
    private Instant createdAt = Instant.now();
}