package com.yourorder.controller;

import com.yourorder.dto.*;
import com.yourorder.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // =========================================================================
    // CUSTOMER ENDPOINTS
    // =========================================================================

    /**
     * POST /api/v1/orders
     * Places a new order. Works for both authenticated users and guests.
     * userId is taken from the JWT — never from the request body.
     *
     * Flow: Customer scans QR → sees menu → fills cart → hits this endpoint.
     */
    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<OrderResponse>> placeOrder(
            @Valid @RequestBody OrderRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        OrderResponse response = orderService.placeOrder(
                request,
                userDetails.getUsername()   // email or guestId from JWT subject
        );
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.created(response, "Order placed successfully"));
    }

    /**
     * GET /api/v1/orders/my
     * Returns the authenticated customer's order history (paginated).
     *
     * Query params: page, size, sortDir
     */
    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<PagedResponse<OrderResponse>>> getMyOrders(
            @ModelAttribute OrderFilterRequest filter,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(ApiResponse.ok(
                orderService.getMyOrders(userDetails.getUsername(), filter),
                "Orders fetched successfully"
        ));
    }

    /**
     * DELETE /api/v1/orders/{orderId}/cancel
     * Customer cancels their own PENDING order.
     * Rejected with 422 if the order is already CONFIRMED or beyond.
     */
    @DeleteMapping("/{orderId}/cancel")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelMyOrder(
            @PathVariable String orderId,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(ApiResponse.ok(
                orderService.cancelMyOrder(orderId, userDetails.getUsername()),
                "Order cancelled successfully"
        ));
    }

    // =========================================================================
    // RESTAURANT OWNER / ADMIN ENDPOINTS
    // =========================================================================

    /**
     * GET /api/v1/orders/restaurant/{restaurantId}
     * Kitchen / dashboard feed — all orders for a restaurant.
     *
     * Query params:
     *   status   — filter by order status (e.g. PENDING)
     *   page, size, sortDir
     */
    @GetMapping("/restaurant/{restaurantId}")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<PagedResponse<OrderResponse>>> getRestaurantOrders(
            @PathVariable String restaurantId,
            @ModelAttribute OrderFilterRequest filter,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(ApiResponse.ok(
                orderService.getRestaurantOrders(
                        restaurantId,
                        userDetails.getUsername(),
                        filter),
                "Restaurant orders fetched successfully"
        ));
    }

    /**
     * GET /api/v1/orders/restaurant/{restaurantId}/table/{tableId}
     * Returns all active (non-terminal) orders for a specific table.
     * Used by floor staff to see what a table has ordered.
     */
    @GetMapping("/restaurant/{restaurantId}/table/{tableId}")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getTableOrders(
            @PathVariable String restaurantId,
            @PathVariable String tableId,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(ApiResponse.ok(
                orderService.getActiveOrdersByTable(
                        restaurantId,
                        tableId,
                        userDetails.getUsername()),
                "Table orders fetched successfully"
        ));
    }

    /**
     * GET /api/v1/orders/restaurant/{restaurantId}/{orderId}
     * Fetches a single order — verified to belong to this restaurant.
     */
    @GetMapping("/restaurant/{restaurantId}/{orderId}")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(
            @PathVariable String restaurantId,
            @PathVariable String orderId,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(ApiResponse.ok(
                orderService.getOrderById(orderId, restaurantId),
                "Order fetched successfully"
        ));
    }

    /**
     * PATCH /api/v1/orders/restaurant/{restaurantId}/{orderId}/status
     * Advances an order through the kitchen lifecycle.
     *
     * Allowed transitions (enforced by state machine in OrderService):
     *   PENDING → CONFIRMED → PREPARING → READY → SERVED
     *   PENDING / CONFIRMED → CANCELLED
     */
    @PatchMapping("/restaurant/{restaurantId}/{orderId}/status")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable String restaurantId,
            @PathVariable String orderId,
            @Valid @RequestBody OrderStatusUpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(ApiResponse.ok(
                orderService.updateOrderStatus(
                        orderId,
                        restaurantId,
                        request,
                        userDetails.getUsername()),
                "Order status updated to " + request.getStatus()
        ));
    }

    /**
     * PATCH /api/v1/orders/restaurant/{restaurantId}/{orderId}/payment
     * Updates payment status.
     *
     * Allowed transitions:
     *   UNPAID → PAID → REFUNDED
     */
    @PatchMapping("/restaurant/{restaurantId}/{orderId}/payment")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> updatePaymentStatus(
            @PathVariable String restaurantId,
            @PathVariable String orderId,
            @Valid @RequestBody PaymentStatusUpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(ApiResponse.ok(
                orderService.updatePaymentStatus(
                        orderId,
                        restaurantId,
                        request,
                        userDetails.getUsername()),
                "Payment status updated to " + request.getPaymentStatus()
        ));
    }
}