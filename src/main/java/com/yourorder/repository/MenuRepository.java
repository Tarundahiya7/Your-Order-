package com.yourorder.repository;

import com.yourorder.model.Menu;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MenuRepository extends MongoRepository<Menu, String> {

    Optional<Menu> findByRestaurantId(String restaurantId);

    boolean existsByRestaurantId(String restaurantId);

    // Only return the menu if it is active
    Optional<Menu> findByRestaurantIdAndActiveTrue(String restaurantId);

    // Fetch only available items — used for the public QR-facing menu endpoint
    @Query(value  = "{ 'restaurantId': ?0, 'active': true }",
           fields = "{ 'items': { $elemMatch: { 'available': true } } }")
    Optional<Menu> findActiveMenuWithAvailableItems(String restaurantId);
}