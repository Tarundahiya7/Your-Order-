package com.yourorder.controller;

import com.yourorder.dto.*;
import com.yourorder.exception.*;
import com.yourorder.model.Restaurant;
import com.yourorder.repository.RestaurantRepository;
import com.yourorder.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/v1/restaurants")
@RequiredArgsConstructor
public class RestaurantController {

    private final RestaurantRepository restaurantRepository;
    private final UserService userService;

    // ── Owner: create restaurant ──────────────────────────────────────
    @PostMapping
    public ResponseEntity<ApiResponse<AuthResponse>> createRestaurant(
            @Valid @RequestBody CreateRestaurantRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        if (userDetails == null) {
            throw new BusinessException("User not authenticated");
        }
        String ownerEmail = userDetails.getUsername();
        log.info("Creating restaurant: name={}, owner={}", request.getName(), ownerEmail);

        // Check duplicate name
        if (restaurantRepository.existsByNameIgnoreCase(request.getName())) {
            throw new DuplicateResourceException(
                    "Restaurant '" + request.getName() + "' already exists");
        }

        // Build restaurant
        Restaurant restaurant = Restaurant.builder()
                .name(request.getName())
                .ownerId(ownerEmail)
                .cuisine(request.getCuisine())
                .description(request.getDescription())
                .address(request.getAddress())
                .city(request.getCity())
                .approved(false)
                .active(true)
                .build();

        // Set location if provided
        if (request.getLatitude() != null && request.getLongitude() != null) {
            restaurant.setLocation(new double[] {
                    request.getLongitude(), request.getLatitude()
            });
        }

        Restaurant saved = restaurantRepository.save(restaurant);
        log.info("Restaurant saved: id={}", saved.getId());

        // Link restaurant to owner and return fresh JWT
        AuthResponse authResponse = userService.linkRestaurantToOwner(
                ownerEmail, saved.getId());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(authResponse,
                        "Restaurant created! Awaiting admin approval."));
    }

    // ── Owner: get my restaurant ──────────────────────────────────────
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<RestaurantDetailResponse>> getMyRestaurant(
            @AuthenticationPrincipal UserDetails userDetails) {

        Restaurant r = restaurantRepository
                .findByOwnerId(userDetails.getUsername())
                .stream().findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No restaurant found for this owner"));

        return ResponseEntity.ok(ApiResponse.ok(toDetail(r), "Restaurant fetched"));
    }

    // ── Owner: generate QR ────────────────────────────────────────────
    @PostMapping("/my/qr/generate")
    public ResponseEntity<ApiResponse<RestaurantQRResponse>> generateQR(
            @AuthenticationPrincipal UserDetails userDetails) {

        Restaurant r = restaurantRepository
                .findByOwnerId(userDetails.getUsername())
                .stream().findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No restaurant found for this owner"));

        // Use RestaurantQRService if available, else return placeholder
        RestaurantQRResponse qr = RestaurantQRResponse.builder()
                .restaurantId(r.getId())
                .qrCodePayload("http://localhost:3000/menu/" + r.getId())
                .qrCodeUrl("/api/v1/qr/image/restaurant_" + r.getId() + ".png")
                .build();

        return ResponseEntity.ok(ApiResponse.ok(qr, "QR generated"));
    }

    // ── Owner: get my QR ──────────────────────────────────────────────
    @GetMapping("/my/qr")
    public ResponseEntity<ApiResponse<RestaurantQRResponse>> getMyQR(
            @AuthenticationPrincipal UserDetails userDetails) {

        Restaurant r = restaurantRepository
                .findByOwnerId(userDetails.getUsername())
                .stream().findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No restaurant found for this owner"));

        RestaurantQRResponse qr = RestaurantQRResponse.builder()
                .restaurantId(r.getId())
                .qrCodePayload("http://localhost:3000/menu/" + r.getId())
                .qrCodeUrl("/api/v1/qr/image/restaurant_" + r.getId() + ".png")
                .build();

        return ResponseEntity.ok(ApiResponse.ok(qr, "QR fetched"));
    }

    // ── Public: search restaurants ────────────────────────────────────
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<RestaurantDetailResponse>>> search(
            @RequestParam(required = false) String keyword) {

        List<Restaurant> list;
        if (keyword != null && !keyword.isBlank()) {
            list = restaurantRepository.searchApproved(keyword);
        } else {
            list = restaurantRepository.findAll().stream()
                    .filter(r -> r.isApproved() && r.isActive())
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(ApiResponse.ok(
                list.stream().map(this::toDetail).collect(Collectors.toList()),
                "Restaurants fetched"));
    }

    // ── Public: nearby restaurants ────────────────────────────────────
    @GetMapping("/nearby")
    public ResponseEntity<ApiResponse<List<RestaurantDetailResponse>>> nearby(
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @RequestParam(defaultValue = "10.0") double radiusKm) {

        List<Restaurant> list = restaurantRepository
                .findNearbyRestaurants(longitude, latitude, radiusKm * 1000);

        return ResponseEntity.ok(ApiResponse.ok(
                list.stream().map(r -> toDetailWithDistance(r, latitude, longitude))
                        .collect(Collectors.toList()),
                "Nearby restaurants fetched"));
    }

    // ── Public: single restaurant ─────────────────────────────────────
    @GetMapping("/{restaurantId}")
    public ResponseEntity<ApiResponse<RestaurantDetailResponse>> getOne(
            @PathVariable String restaurantId) {

        Restaurant r = restaurantRepository.findByIdAndApprovedTrue(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Restaurant", "id", restaurantId));

        return ResponseEntity.ok(ApiResponse.ok(toDetail(r), "Restaurant fetched"));
    }

    // ── Mappers ───────────────────────────────────────────────────────
    private RestaurantDetailResponse toDetail(Restaurant r) {
        return toDetailWithDistance(r, null, null);
    }

    private RestaurantDetailResponse toDetailWithDistance(
            Restaurant r, Double userLat, Double userLng) {

        double lat = 0, lng = 0;
        Double distKm = null;

        if (r.getLocation() != null && r.getLocation().length == 2) {
            lng = r.getLocation()[0];
            lat = r.getLocation()[1];
            if (userLat != null && userLng != null) {
                distKm = haversine(userLat, userLng, lat, lng);
            }
        }

        return RestaurantDetailResponse.builder()
                .id(r.getId())
                .name(r.getName())
                .description(r.getDescription())
                .cuisine(r.getCuisine())
                .address(r.getAddress())
                .city(r.getCity())
                .logoUrl(r.getLogoUrl())
                .phoneNumber(r.getPhoneNumber())
                .approved(r.isApproved())
                .active(r.isActive())
                .averageRating(r.getAverageRating())
                .totalReviews(r.getTotalReviews())
                .latitude(lat)
                .longitude(lng)
                .distanceKm(distKm)
                .createdAt(r.getCreatedAt())
                .build();
    }

    private double haversine(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                        * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10.0) / 10.0;
    }

    // ── Request DTO ───────────────────────────────────────────────────
    @Data
    public static class CreateRestaurantRequest {
        @NotBlank(message = "Restaurant name is required")
        @Size(max = 100)
        private String name;
        private String cuisine;
        private String description;
        private String address;
        private String city;
        private Double latitude;
        private Double longitude;
    }
}