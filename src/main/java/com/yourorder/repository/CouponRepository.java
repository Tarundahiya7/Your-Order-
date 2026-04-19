package com.yourorder.repository;

import com.yourorder.model.Coupon;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface CouponRepository extends MongoRepository<Coupon, String> {

    Optional<Coupon> findByCodeIgnoreCase(String code);

    List<Coupon> findByRestaurantIdAndActiveTrue(String restaurantId);

    // Expired coupon cleanup job query
    List<Coupon> findByExpiresAtBeforeAndActiveTrue(Instant now);
}