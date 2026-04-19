package com.yourorder.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevenueResponse {

    private String  restaurantId;
    private String  period;              // e.g. "2025-01-15" or "2025-01"
    private long    totalOrders;
    private long    paidOrders;
    private BigDecimal totalRevenue;
    private BigDecimal averageOrderValue;

    // Breakdown by order status
    private Map<String, Long> ordersByStatus;

    // Top selling items: itemName → quantitySold
    private Map<String, Long> topItems;
}