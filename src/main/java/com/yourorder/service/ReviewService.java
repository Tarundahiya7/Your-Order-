package com.yourorder.service;

import com.yourorder.dto.*;
import com.yourorder.exception.*;
import com.yourorder.model.*;
import com.yourorder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final OrderRepository orderRepository;
    private final RestaurantRepository restaurantRepository;

    // ── Submit Review ─────────────────────────────────────────────────────────

    /**
     * A review must be tied to a real completed order.
     * One review per user per restaurant (enforced by compound index + check).
     */
    public ReviewResponse submitReview(ReviewRequest request, String userId) {

        // Verify the order exists, belongs to this user, and is completed
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order", "id", request.getOrderId()));

        if (!order.getUserId().equals(userId)) {
            throw new BusinessException("You can only review your own orders");
        }

        if (order.getStatus() != Order.OrderStatus.SERVED) {
            throw new BusinessException(
                    "You can only review a completed (SERVED) order");
        }

        if (reviewRepository.existsByUserIdAndRestaurantId(
                userId, order.getRestaurantId())) {
            throw new DuplicateResourceException(
                    "You have already reviewed this restaurant");
        }

        if (request.getRating() < 1 || request.getRating() > 5) {
            throw new BusinessException("Rating must be between 1 and 5");
        }

        Review review = Review.builder()
                .userId(userId)
                .restaurantId(order.getRestaurantId())
                .orderId(request.getOrderId())
                .rating(request.getRating())
                .comment(request.getComment())
                .createdAt(Instant.now())
                .build();

        Review saved = reviewRepository.save(review);
        updateRestaurantRating(order.getRestaurantId());
        log.info("Review submitted: restaurantId={}, userId={}, rating={}",
                order.getRestaurantId(), userId, request.getRating());

        return toReviewResponse(saved);
    }

    // ── Get Reviews for Restaurant ────────────────────────────────────────────

    public PagedResponse<ReviewResponse> getReviews(
            String restaurantId, int page, int size) {

        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<Review> result = reviewRepository
                .findByRestaurantId(restaurantId, pageable);

        List<ReviewResponse> content = result.getContent()
                .stream().map(this::toReviewResponse)
                .collect(Collectors.toList());

        return PagedResponse.of(content, page, size, result.getTotalElements());
    }

    // ── Average Rating ────────────────────────────────────────────────────────

    public double getAverageRating(String restaurantId) {
        List<Review> reviews = reviewRepository
                .findRatingsByRestaurantId(restaurantId);

        return reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
    }

    // ── Delete Review (Admin) ─────────────────────────────────────────────────

    public void deleteReview(String reviewId) {
        if (!reviewRepository.existsById(reviewId)) {
            throw new ResourceNotFoundException("Review", "id", reviewId);
        }
        reviewRepository.deleteById(reviewId);
        log.info("Review deleted by admin: reviewId={}", reviewId);
    }

    private ReviewResponse toReviewResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId()).userId(r.getUserId())
                .restaurantId(r.getRestaurantId()).orderId(r.getOrderId())
                .rating(r.getRating()).comment(r.getComment())
                .createdAt(r.getCreatedAt()).build();
    }


// Add this private method:
    private void updateRestaurantRating(String restaurantId) {
        List<Review> reviews = reviewRepository.findRatingsByRestaurantId(restaurantId);
        if (reviews.isEmpty())
            return;

        double avg = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);

        // Round to 1 decimal
        double rounded = Math.round(avg * 10.0) / 10.0;

        restaurantRepository.findById(restaurantId).ifPresent(r -> {
            r.setAverageRating(rounded);
            r.setTotalReviews(reviews.size());
            restaurantRepository.save(r);
        });
    }
}