package com.yourorder.repository;

import com.yourorder.model.RestaurantQR;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface RestaurantQRRepository extends MongoRepository<RestaurantQR, String> {
    Optional<RestaurantQR> findByRestaurantId(String restaurantId);
    boolean existsByRestaurantId(String restaurantId);
    void deleteByRestaurantId(String restaurantId);
}