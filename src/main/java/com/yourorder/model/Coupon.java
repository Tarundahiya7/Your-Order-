package com.yourorder.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

@Document(collection = "coupons")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Coupon {

    @Id private String id;

    @Indexed(unique = true)
    private String code;                // e.g. "SAVE20"

    private DiscountType discountType;  // PERCENTAGE | FLAT

    private BigDecimal discountValue;   // 20.0 (%) or 50.0 (flat currency)

    private BigDecimal minimumOrderValue;

    private BigDecimal maximumDiscount; // Cap for percentage discounts

    private String restaurantId;        // null = platform-wide coupon

    private int totalUsageLimit;        // Max times the coupon can be used total
    private int usedCount;

    private int perUserLimit;           // Max uses per unique user

    @Builder.Default
    private boolean active = true;

    private Instant expiresAt;

    @Builder.Default
    private Instant createdAt = Instant.now();

    public enum DiscountType { PERCENTAGE, FLAT }
}