package com.yourorder.repository;

import com.yourorder.model.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends MongoRepository<Order, String> {

    // Restaurant dashboard — all orders for a restaurant
    Page<Order> findByRestaurantId(String restaurantId, Pageable pageable);

    // Restaurant dashboard — filter by status (e.g. all PENDING orders)
    Page<Order> findByRestaurantIdAndStatus(
            String restaurantId, Order.OrderStatus status, Pageable pageable);

    // Customer order history
    Page<Order> findByUserId(String userId, Pageable pageable);

    // All active orders on a specific table (for kitchen display)
    List<Order> findByRestaurantIdAndTableIdAndStatusIn(
            String restaurantId,
            String tableId,
            List<Order.OrderStatus> statuses);

    // Single order — verified to belong to a restaurant (prevents cross-tenant reads)
    Optional<Order> findByIdAndRestaurantId(String id, String restaurantId);

    // Revenue reporting — orders in a time window
    @Query("{ 'restaurantId': ?0, 'paymentStatus': 'PAID', " +
           "'placedAt': { $gte: ?1, $lte: ?2 } }")
    List<Order> findPaidOrdersInRange(String restaurantId,
                                      Instant from,
                                      Instant to);

    // Count active (non-terminal) orders per table — used for table status
    @Query(value  = "{ 'restaurantId': ?0, 'tableId': ?1, " +
                    "  'status': { $nin: ['SERVED', 'CANCELLED'] } }",
           count  = true)
    long countActiveOrdersByTable(String restaurantId, String tableId);
}