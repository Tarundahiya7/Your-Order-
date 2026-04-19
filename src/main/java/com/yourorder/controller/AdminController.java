package com.yourorder.controller;

import com.yourorder.dto.*;
import com.yourorder.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // ── Users ─────────────────────────────────────────────────────────────────

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PagedResponse<UserResponse>>> users(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.getAllUsers(page, size), "Users fetched"));
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<UserResponse>> user(@PathVariable String userId) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.getUserById(userId), "User fetched"));
    }

    @PatchMapping("/users/{userId}/block")
    public ResponseEntity<ApiResponse<UserResponse>> blockUser(
            @PathVariable String userId) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.setUserVerified(userId, false), "User blocked"));
    }

    @PatchMapping("/users/{userId}/unblock")
    public ResponseEntity<ApiResponse<UserResponse>> unblockUser(
            @PathVariable String userId) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.setUserVerified(userId, true), "User unblocked"));
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable String userId) {
        adminService.deleteUser(userId);
        return ResponseEntity.ok(ApiResponse.noContent("User deleted"));
    }

    // ── Restaurants ───────────────────────────────────────────────────────────

    @GetMapping("/restaurants")
    public ResponseEntity<ApiResponse<PagedResponse<RestaurantResponse>>> restaurants(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Boolean approved) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.getAllRestaurants(page, size, approved),
                "Restaurants fetched"));
    }

    @PatchMapping("/restaurants/{restaurantId}/approve")
    public ResponseEntity<ApiResponse<RestaurantResponse>> approve(
            @PathVariable String restaurantId) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.approveRestaurant(restaurantId),
                "Restaurant approved"));
    }

    @PatchMapping("/restaurants/{restaurantId}/revoke")
    public ResponseEntity<ApiResponse<RestaurantResponse>> revoke(
            @PathVariable String restaurantId) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.revokeRestaurant(restaurantId),
                "Restaurant approval revoked"));
    }

    @DeleteMapping("/restaurants/{restaurantId}")
    public ResponseEntity<ApiResponse<Void>> deleteRestaurant(
            @PathVariable String restaurantId) {
        adminService.deleteRestaurant(restaurantId);
        return ResponseEntity.ok(ApiResponse.noContent("Restaurant deleted"));
    }

    // ── Analytics ─────────────────────────────────────────────────────────────

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<AdminAnalyticsResponse>> analytics() {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.getPlatformAnalytics(), "Analytics fetched"));
    }
}