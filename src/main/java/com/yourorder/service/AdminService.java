package com.yourorder.service;

import com.yourorder.dto.*;
import com.yourorder.exception.*;
import com.yourorder.model.*;
import com.yourorder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository       userRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderRepository      orderRepository;

    // ── Users ─────────────────────────────────────────────────────────────────

    public PagedResponse<UserResponse> getAllUsers(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> result = userRepository.findAll(pageable);

        List<UserResponse> content = result.getContent()
                .stream().map(this::toUserResponse)
                .collect(Collectors.toList());

        return PagedResponse.of(content, page, size, result.getTotalElements());
    }

    public UserResponse getUserById(String userId) {
        return userRepository.findById(userId)
                .map(this::toUserResponse)
                .orElseThrow(() -> new ResourceNotFoundException("User","id",userId));
    }

    /**
     * Block/unblock: sets isVerified=false to lock out the user.
     * JWTs already issued remain valid until expiry — for immediate
     * revocation, a token blacklist (Redis) would be needed in v2.
     */
    public UserResponse setUserVerified(String userId, boolean verified) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User","id",userId));

        if (user.getRole() == User.Role.ADMIN) {
            throw new BusinessException("Cannot modify another admin account");
        }

        user.setVerified(verified);
        User saved = userRepository.save(user);
        log.info("Admin set user verified={}: userId={}", verified, userId);
        return toUserResponse(saved);
    }

    public void deleteUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User","id",userId));
        if (user.getRole() == User.Role.ADMIN) {
            throw new BusinessException("Cannot delete an admin account");
        }
        userRepository.delete(user);
        log.info("Admin deleted user: userId={}", userId);
    }

    // ── Restaurants ───────────────────────────────────────────────────────────

    public PagedResponse<RestaurantResponse> getAllRestaurants(
            int page, int size, Boolean approved) {

        Pageable pageable = PageRequest.of(page, size,
                Sort.by("createdAt").descending());

        Page<Restaurant> result = (approved != null)
                ? restaurantRepository.findByApproved(approved, pageable)
                : restaurantRepository.findAll(pageable);

        List<RestaurantResponse> content = result.getContent()
                .stream().map(this::toRestaurantResponse)
                .collect(Collectors.toList());

        return PagedResponse.of(content, page, size, result.getTotalElements());
    }

    public RestaurantResponse approveRestaurant(String restaurantId) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Restaurant","id",restaurantId));

        if (restaurant.isApproved()) {
            throw new BusinessException("Restaurant is already approved");
        }

        restaurant.setApproved(true);
        Restaurant saved = restaurantRepository.save(restaurant);
        log.info("Admin approved restaurant: id={}", restaurantId);
        return toRestaurantResponse(saved);
    }

    public RestaurantResponse revokeRestaurant(String restaurantId) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Restaurant","id",restaurantId));

        restaurant.setApproved(false);
        Restaurant saved = restaurantRepository.save(restaurant);
        log.info("Admin revoked restaurant approval: id={}", restaurantId);
        return toRestaurantResponse(saved);
    }

    public void deleteRestaurant(String restaurantId) {
        if (!restaurantRepository.existsById(restaurantId)) {
            throw new ResourceNotFoundException("Restaurant","id",restaurantId);
        }
        restaurantRepository.deleteById(restaurantId);
        log.info("Admin deleted restaurant: id={}", restaurantId);
    }

    // ── Analytics ─────────────────────────────────────────────────────────────

    public AdminAnalyticsResponse getPlatformAnalytics() {
        long totalUsers       = userRepository.count();
        long totalRestaurants = restaurantRepository.count();
        long pendingApprovals = restaurantRepository.countByApprovedFalse();

        Page<Order> allOrders = orderRepository.findAll(
                PageRequest.of(0, Integer.MAX_VALUE));
        List<Order> orders = allOrders.getContent();

        long totalOrders = orders.size();
        List<Order> paidOrders = orders.stream()
                .filter(o -> o.getPaymentStatus() == Order.PaymentStatus.PAID)
                .collect(Collectors.toList());

        BigDecimal platformRevenue = paidOrders.stream()
                .map(Order::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> usersByRole = Arrays.stream(User.Role.values())
                .collect(Collectors.toMap(
                    Enum::name,
                    role -> userRepository.countByRole(role)));

        Map<String, Long> ordersByStatus = orders.stream()
                .collect(Collectors.groupingBy(
                    o -> o.getStatus().name(), Collectors.counting()));

        Map<String, Long> topRestaurants = orders.stream()
                .collect(Collectors.groupingBy(
                    Order::getRestaurantId, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .collect(Collectors.toMap(
                    Map.Entry::getKey, Map.Entry::getValue,
                    (a,b) -> a, LinkedHashMap::new));

        return AdminAnalyticsResponse.builder()
                .totalUsers(totalUsers)
                .totalRestaurants(totalRestaurants)
                .pendingApprovals(pendingApprovals)
                .totalOrders(totalOrders)
                .totalPaidOrders(paidOrders.size())
                .platformRevenue(platformRevenue)
                .usersByRole(usersByRole)
                .ordersByStatus(ordersByStatus)
                .topRestaurantsByOrders(topRestaurants)
                .build();
    }

    // ── Mappers ───────────────────────────────────────────────────────────────

    private UserResponse toUserResponse(User u) {
        return UserResponse.builder()
                .id(u.getId()).name(u.getName()).email(u.getEmail())
                .role(u.getRole()).isVerified(u.isVerified())
                .createdAt(u.getCreatedAt()).build();
    }

    private RestaurantResponse toRestaurantResponse(Restaurant r) {
        return RestaurantResponse.builder()
                .id(r.getId()).name(r.getName())
                .ownerId(r.getOwnerId()).approved(r.isApproved())
                .build();
    }
}