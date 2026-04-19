package com.yourorder.controller;

import com.yourorder.dto.*;
import com.yourorder.service.RestaurantDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/dashboard/restaurant/{restaurantId}")
@PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
@RequiredArgsConstructor
public class RestaurantDashboardController {

    private final RestaurantDashboardService dashboardService;

    /**
     * GET …/live-orders
     * All non-terminal orders sorted oldest first
     */
    @GetMapping("/live-orders")
    public ResponseEntity<ApiResponse<PagedResponse<OrderResponse>>> liveOrders(
            @PathVariable String restaurantId,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.ok(
                dashboardService.getLiveOrders(restaurantId, ud.getUsername()),
                "Live orders fetched"));
    }

    /**
     * GET …/revenue/today
     */
    @GetMapping("/revenue/today")
    public ResponseEntity<ApiResponse<RevenueResponse>> todayRevenue(
            @PathVariable String restaurantId,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.ok(
                dashboardService.getTodayRevenue(restaurantId, ud.getUsername()),
                "Today's revenue fetched"));
    }

    /**
     * GET …/revenue/range?from=2025-01-01&to=2025-01-31
     */
    @GetMapping("/revenue/range")
    public ResponseEntity<ApiResponse<RevenueResponse>> rangeRevenue(
            @PathVariable String restaurantId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.ok(
                dashboardService.getRevenueForRange(
                        restaurantId, ud.getUsername(), from, to),
                "Revenue for range fetched"));
    }
}