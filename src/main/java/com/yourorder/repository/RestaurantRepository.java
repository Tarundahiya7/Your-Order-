package com.yourorder.repository;

import com.yourorder.model.Restaurant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RestaurantRepository extends MongoRepository<Restaurant, String> {

    Optional<Restaurant> findByIdAndApprovedTrue(String id);
    boolean existsByNameIgnoreCase(String name);
    Page<Restaurant> findByApproved(boolean approved, Pageable pageable);
    long countByApprovedFalse();
    List<Restaurant> findByOwnerId(String ownerId);

    @Query("{ 'approved': true, 'active': true, $or: [ " +
           "{ 'name': { $regex: ?0, $options: 'i' } }, " +
           "{ 'cuisine': { $regex: ?0, $options: 'i' } } ] }")
    List<Restaurant> searchApproved(String keyword);

    @Query("{ 'location': { $near: { $geometry: { type: 'Point', " +
           "coordinates: [?0, ?1] }, $maxDistance: ?2 } }, " +
           "'approved': true, 'active': true }")
    List<Restaurant> findNearbyRestaurants(double lng, double lat, double maxMeters);
}