package com.yourorder.repository;

import com.yourorder.model.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReviewRepository extends MongoRepository<Review, String> {

    Page<Review> findByRestaurantId(String restaurantId, Pageable pageable);

    Optional<Review> findByUserIdAndRestaurantId(String userId, String restaurantId);

    boolean existsByUserIdAndRestaurantId(String userId, String restaurantId);

    // Average rating for a restaurant
    @Query(value  = "{ 'restaurantId': ?0 }",
           fields = "{ 'rating': 1 }")
    java.util.List<Review> findRatingsByRestaurantId(String restaurantId);
}