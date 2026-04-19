package com.yourorder.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.Map;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AdminAnalyticsResponse {

    // Platform totals
    private long totalUsers;
    private long totalRestaurants;
    private long pendingApprovals;
    private long totalOrders;
    private long totalPaidOrders;
    private BigDecimal platformRevenue;     // Sum across all restaurants

    // Breakdown maps
    private Map<String, Long> usersByRole;
    private Map<String, Long> ordersByStatus;
    private Map<String, Long> topRestaurantsByOrders;  // restaurantId → orderCount
}