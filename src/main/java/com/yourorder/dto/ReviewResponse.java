// ReviewResponse.java
package com.yourorder.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ReviewResponse {
    private String  id;
    private String  userId;
    private String  restaurantId;
    private String  orderId;
    private int     rating;
    private String  comment;
    private Instant createdAt;
}