package com.yourorder.model;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "reviews")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
// One review per user per restaurant
@CompoundIndex(name = "user_restaurant_review_idx",
               def = "{'userId': 1, 'restaurantId': 1}",
               unique = true)
public class Review {

    @Id
    private String id;

    @Indexed
    private String userId;          // References User.id

    @Indexed
    private String restaurantId;    // References Restaurant.id

    private String orderId;         // Review must be tied to a real order

    private int rating;             // 1–5; enforce range in DTO validation layer

    private String comment;

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant updatedAt;
}