package com.yourorder.controller;

import com.yourorder.dto.*;
import com.yourorder.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ReviewResponse>> submit(
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.created(
                reviewService.submitReview(request, userDetails.getUsername()),
                "Review submitted"));
    }

    @GetMapping("/{restaurantId}")
    public ResponseEntity<ApiResponse<PagedResponse<ReviewResponse>>> getReviews(
            @PathVariable String restaurantId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                reviewService.getReviews(restaurantId, page, size),
                "Reviews fetched"));
    }

    @GetMapping("/{restaurantId}/rating")
    public ResponseEntity<ApiResponse<java.util.Map<String,Object>>> getRating(
            @PathVariable String restaurantId) {
        double avg = reviewService.getAverageRating(restaurantId);
        return ResponseEntity.ok(ApiResponse.ok(
                java.util.Map.of("averageRating", avg, "restaurantId", restaurantId),
                "Rating fetched"));
    }

    @DeleteMapping("/{reviewId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String reviewId) {
        reviewService.deleteReview(reviewId);
        return ResponseEntity.ok(ApiResponse.noContent("Review deleted"));
    }
}