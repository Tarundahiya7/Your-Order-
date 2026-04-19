// ReviewRequest.java
package com.yourorder.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ReviewRequest {

    @NotBlank(message = "Order ID is required")
    private String orderId;

    @Min(1) @Max(5)
    private int rating;

    @Size(max = 1000, message = "Comment must not exceed 1000 characters")
    private String comment;
}