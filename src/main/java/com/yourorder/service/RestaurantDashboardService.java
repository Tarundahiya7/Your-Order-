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
import java.math.RoundingMode;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RestaurantDashboardService {

    private final OrderRepository      orderRepository;
    private final RestaurantRepository restaurantRepository;

    // ── Live Order Feed ───────────────────────────────────────────────────
    public PagedResponse<OrderResponse> getLiveOrders(
            String restaurantId, String ownerEmail) {

        validateOwnership(restaurantId, ownerEmail);

        List<Order.OrderStatus> activeStatuses = List.of(
            Order.OrderStatus.PENDING,
            Order.OrderStatus.CONFIRMED,
            Order.OrderStatus.PREPARING,
            Order.OrderStatus.READY
        );

        Pageable pageable = PageRequest.of(0, 50,
                Sort.by(Sort.Direction.ASC, "placedAt"));

        List<OrderResponse> live = activeStatuses.stream()
            .flatMap(status -> orderRepository
                .findByRestaurantIdAndStatus(restaurantId, status, pageable)
                .getContent().stream())
            .map(this::toOrderResponse)
            .sorted(Comparator.comparing(OrderResponse::getPlacedAt))
            .collect(Collectors.toList());

        return PagedResponse.of(live, 0, live.size(), live.size());
    }

    // ── Today's Revenue ───────────────────────────────────────────────────
    public RevenueResponse getTodayRevenue(
            String restaurantId, String ownerEmail) {

        validateOwnership(restaurantId, ownerEmail);

        Instant startOfDay = LocalDate.now(ZoneOffset.UTC)
                .atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant endOfDay   = startOfDay.plus(Duration.ofDays(1));

        return buildRevenue(restaurantId,
                LocalDate.now().toString(), startOfDay, endOfDay);
    }

    // ── Range Revenue ─────────────────────────────────────────────────────
    public RevenueResponse getRevenueForRange(
            String restaurantId,
            String ownerEmail,
            LocalDate from,
            LocalDate to) {

        validateOwnership(restaurantId, ownerEmail);

        if (from.isAfter(to)) {
            throw new BusinessException("'from' date must not be after 'to' date");
        }
        if (from.until(to, java.time.temporal.ChronoUnit.DAYS) > 365) {
            throw new BusinessException("Date range must not exceed 365 days");
        }

        Instant start = from.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant end   = to.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();

        return buildRevenue(restaurantId, from + " to " + to, start, end);
    }

    // ── Private: build revenue response ──────────────────────────────────
    private RevenueResponse buildRevenue(String restaurantId,
                                          String period,
                                          Instant from,
                                          Instant to) {
        List<Order> paid = orderRepository
                .findPaidOrdersInRange(restaurantId, from, to);

        List<Order> all = orderRepository
                .findByRestaurantId(restaurantId,
                        PageRequest.of(0, Integer.MAX_VALUE,
                                Sort.by("placedAt")))
                .getContent()
                .stream()
                .filter(o -> o.getPlacedAt() != null
                          && !o.getPlacedAt().isBefore(from)
                          &&  o.getPlacedAt().isBefore(to))
                .collect(Collectors.toList());

        BigDecimal totalRevenue = paid.stream()
                .map(Order::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal avgOrderValue = paid.isEmpty()
                ? BigDecimal.ZERO
                : totalRevenue.divide(
                    BigDecimal.valueOf(paid.size()), 2, RoundingMode.HALF_UP);

        Map<String, Long> byStatus = all.stream()
                .collect(Collectors.groupingBy(
                    o -> o.getStatus().name(), Collectors.counting()));

        Map<String, Long> topItems = paid.stream()
                .flatMap(o -> o.getItems().stream())
                .collect(Collectors.groupingBy(
                    OrderItem::getItemName,
                    Collectors.summingLong(OrderItem::getQuantity)))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .collect(Collectors.toMap(
                    Map.Entry::getKey,
                    Map.Entry::getValue,
                    (a, b) -> a,
                    LinkedHashMap::new));

        return RevenueResponse.builder()
                .restaurantId(restaurantId)
                .period(period)
                .totalOrders((long) all.size())
                .paidOrders((long) paid.size())
                .totalRevenue(totalRevenue)
                .averageOrderValue(avgOrderValue)
                .ordersByStatus(byStatus)
                .topItems(topItems)
                .build();
    }

    // ── Private: ownership check ──────────────────────────────────────────
    private void validateOwnership(String restaurantId, String ownerEmail) {
        Restaurant r = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Restaurant", "id", restaurantId));
        if (!r.getOwnerId().equals(ownerEmail)) {
            throw new BusinessException(
                "You do not own restaurant: " + restaurantId);
        }
    }

    // ── Mapper ────────────────────────────────────────────────────────────
    private OrderResponse toOrderResponse(Order o) {
        List<OrderResponse.OrderItemResponse> items = o.getItems() == null
            ? List.of()
            : o.getItems().stream()
                .map(i -> OrderResponse.OrderItemResponse.builder()
                    .menuItemId(i.getMenuItemId())
                    .itemName(i.getItemName())
                    .quantity(i.getQuantity())
                    .unitPrice(i.getUnitPrice())
                    .subtotal(i.getSubtotal())
                    .notes(i.getNotes())
                    .build())
                .collect(Collectors.toList());

        return OrderResponse.builder()
            .id(o.getId())
            .restaurantId(o.getRestaurantId())
            .tableId(o.getTableId())
            .userId(o.getUserId())
            .items(items)
            .status(o.getStatus())
            .paymentStatus(o.getPaymentStatus())
            .totalPrice(o.getTotalPrice())
            .specialInstructions(o.getSpecialInstructions())
            .placedAt(o.getPlacedAt())
            .confirmedAt(o.getConfirmedAt())
            .completedAt(o.getCompletedAt())
            .build();
    }
}