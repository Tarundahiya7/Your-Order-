package com.yourorder.repository;

import com.yourorder.model.RestaurantQR;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

// Kept for backward compatibility — use RestaurantQRRepository for new code
@Repository
public interface TableRepository extends MongoRepository<RestaurantQR, String> {
}