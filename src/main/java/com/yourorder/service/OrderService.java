package com.yourorder.service;

import com.yourorder.dto.*;
import com.yourorder.exception.*;
import com.yourorder.model.*;
import com.yourorder.repository.*;
import com.yourorder.websocket.WebSocketEventPublisher;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

  private final OrderRepository orderRepository;
  private final MenuRepository menuRepository;
//   private final TableRepository tableRepository;
  private final RestaurantRepository restaurantRepository;
  private final WebSocketEventPublisher webSocketEventPublisher;

  // ── Place Order ───────────────────────────────────────────────────────────

  /**
   * Core flow: QR → Menu → Cart → this method.
   *
   * Steps:
   * 1. Validate restaurant exists and is approved
   * 2. Validate table belongs to that restaurant
   * 3. Resolve each menuItemId → live MenuItem (fail fast if any not found)
   * 4. Snapshot name + price into OrderItem (immutable after placement)
   * 5. Calculate total server-side — never trust client-sent totals
   * 6. Persist and return
   */
  public OrderResponse placeOrder(OrderRequest request, String userId) {
    // 1. Restaurant check
    Restaurant restaurant = restaurantRepository
        .findByIdAndApprovedTrue(request.getRestaurantId())
        .orElseThrow(() -> new ResourceNotFoundException(
            "Restaurant", "id", request.getRestaurantId()));

    // 2. Table check
    // if (!tableRepository.existsByTableIdAndRestaurantId(
    //     request.getTableId(), request.getRestaurantId())) {
    //   throw new BusinessException(
    //       "Table '" + request.getTableId() +
    //           "' does not belong to restaurant '" + request.getRestaurantId() + "'");
    // }

    // 3. Resolve menu items
    Menu menu = menuRepository
        .findByRestaurantIdAndActiveTrue(request.getRestaurantId())
        .orElseThrow(() -> new BusinessException(
            "This restaurant's menu is currently unavailable"));

    Map<String, MenuItem> menuItemMap = menu.getItems().stream()
        .collect(Collectors.toMap(MenuItem::getItemId, i -> i));

    // 4. Build order items — snapshot price and name at order time
    List<OrderItem> orderItems = new ArrayList<>();
    for (OrderRequest.OrderItemRequest itemReq : request.getItems()) {
      MenuItem menuItem = Optional
          .ofNullable(menuItemMap.get(itemReq.getMenuItemId()))
          .orElseThrow(() -> new ResourceNotFoundException(
              "MenuItem", "itemId", itemReq.getMenuItemId()));

      if (!menuItem.isAvailable()) {
        throw new BusinessException(
            "'" + menuItem.getName() + "' is currently unavailable");
      }

      BigDecimal unitPrice = menuItem.getPrice();
      BigDecimal subtotal = unitPrice.multiply(
          BigDecimal.valueOf(itemReq.getQuantity()));

      orderItems.add(OrderItem.builder()
          .menuItemId(menuItem.getItemId())
          .itemName(menuItem.getName()) // snapshot
          .quantity(itemReq.getQuantity())
          .unitPrice(unitPrice) // snapshot
          .subtotal(subtotal)
          .notes(itemReq.getNotes())
          .build());
    }

    // 5. Calculate total server-side
    BigDecimal total = orderItems.stream()
        .map(OrderItem::getSubtotal)
        .reduce(BigDecimal.ZERO, BigDecimal::add);

    // 6. Persist
    Order order = Order.builder()
        .userId(userId)
        .restaurantId(request.getRestaurantId())
        .tableId(request.getTableId())
        .items(orderItems)
        .status(Order.OrderStatus.PENDING)
        .paymentStatus(Order.PaymentStatus.UNPAID)
        .totalPrice(total)
        .specialInstructions(request.getSpecialInstructions())
        .placedAt(Instant.now())
        .build();

    Order saved = orderRepository.save(order);
    log.info("Order placed: id={}, table={}, total={}, items={}",
        saved.getId(), saved.getTableId(), total, orderItems.size());

    OrderResponse response = toOrderResponse(saved);

    // 🔥 WebSocket push (restaurant dashboard)
    webSocketEventPublisher.publishOrderUpdate(
        saved.getRestaurantId(), response);

    return response;
  }

  // ── Get Single Order ──────────────────────────────────────────────────────

  public OrderResponse getOrderById(String orderId, String restaurantId) {
    Order order = orderRepository
        .findByIdAndRestaurantId(orderId, restaurantId)
        .orElseThrow(() -> new ResourceNotFoundException(
            "Order", "id", orderId));
    return toOrderResponse(order);
  }

  // ── Customer: my orders ───────────────────────────────────────────────────

  public PagedResponse<OrderResponse> getMyOrders(
      String userId, OrderFilterRequest filter) {

    Pageable pageable = buildPageable(filter);
    Page<Order> page = orderRepository.findByUserId(userId, pageable);

    return toPagedResponse(page, filter);
  }

  // ── Restaurant: all orders (dashboard) ───────────────────────────────────

  /**
   * Primary kitchen/dashboard feed.
   * Supports optional status filter: ?status=PENDING shows only new orders.
   */
  public PagedResponse<OrderResponse> getRestaurantOrders(
      String restaurantId,
      String ownerEmail,
      OrderFilterRequest filter) {

    validateRestaurantOwnership(restaurantId, ownerEmail);

    Pageable pageable = buildPageable(filter);
    Page<Order> page;

    if (filter.getStatus() != null) {
      page = orderRepository.findByRestaurantIdAndStatus(
          restaurantId, filter.getStatus(), pageable);
    } else {
      page = orderRepository.findByRestaurantId(restaurantId, pageable);
    }

    return toPagedResponse(page, filter);
  }

  // ── Restaurant: orders by table ───────────────────────────────────────────

  /**
   * Returns all active (non-terminal) orders for a specific table.
   * Used by staff to see everything a table has ordered.
   */
  public List<OrderResponse> getActiveOrdersByTable(
      String restaurantId,
      String tableId,
      String ownerEmail) {

    validateRestaurantOwnership(restaurantId, ownerEmail);

    List<Order.OrderStatus> activeStatuses = List.of(
        Order.OrderStatus.PENDING,
        Order.OrderStatus.CONFIRMED,
        Order.OrderStatus.PREPARING,
        Order.OrderStatus.READY);

    return orderRepository
        .findByRestaurantIdAndTableIdAndStatusIn(
            restaurantId, tableId, activeStatuses)
        .stream()
        .map(this::toOrderResponse)
        .collect(Collectors.toList());
  }

  // ── Update Order Status ───────────────────────────────────────────────────

  /**
   * Enforces a strict one-way state machine.
   * Staff cannot skip steps or reverse an order.
   *
   * Valid transitions:
   * PENDING → CONFIRMED → PREPARING → READY → SERVED
   * PENDING → CANCELLED (only before CONFIRMED)
   * CONFIRMED → CANCELLED
   */
  public OrderResponse updateOrderStatus(
      String orderId,
      String restaurantId,
      OrderStatusUpdateRequest request,
      String ownerEmail) {

    validateRestaurantOwnership(restaurantId, ownerEmail);

    Order order = orderRepository
        .findByIdAndRestaurantId(orderId, restaurantId)
        .orElseThrow(() -> new ResourceNotFoundException(
            "Order", "id", orderId));

    validateStatusTransition(order.getStatus(), request.getStatus());

    order.setStatus(request.getStatus());

    // Stamp timestamps on terminal transitions
    if (request.getStatus() == Order.OrderStatus.CONFIRMED) {
      order.setConfirmedAt(Instant.now());
    }
    if (request.getStatus() == Order.OrderStatus.SERVED) {
      order.setCompletedAt(Instant.now());
    }

    Order saved = orderRepository.save(order);
    log.info("Order status updated: id={}, status={}", orderId, request.getStatus());

    OrderResponse response = toOrderResponse(saved);

    // 🔥 WebSocket push (restaurant dashboard)
    webSocketEventPublisher.publishOrderUpdate(
        restaurantId, response);

    // 🔥 WebSocket push (customer app)
    webSocketEventPublisher.publishOrderStatusToCustomer(
        orderId, response);

    return response;
  }

  // ── Update Payment Status ─────────────────────────────────────────────────

  /**
   * Marks an order as PAID or REFUNDED.
   * UNPAID → PAID is the normal flow (customer pays at table or via app).
   * PAID → REFUNDED is used for cancellations after payment.
   */
  public OrderResponse updatePaymentStatus(
      String orderId,
      String restaurantId,
      PaymentStatusUpdateRequest request,
      String ownerEmail) {

    validateRestaurantOwnership(restaurantId, ownerEmail);

    Order order = orderRepository
        .findByIdAndRestaurantId(orderId, restaurantId)
        .orElseThrow(() -> new ResourceNotFoundException(
            "Order", "id", orderId));

    validatePaymentTransition(order.getPaymentStatus(), request.getPaymentStatus());

    order.setPaymentStatus(request.getPaymentStatus());
    Order saved = orderRepository.save(order);

    log.info("Payment status updated: orderId={}, payment={}",
        orderId, request.getPaymentStatus());
    return toOrderResponse(saved);
  }

  // ── Customer: cancel own order ────────────────────────────────────────────

  /**
   * Customers can only cancel while the order is still PENDING.
   * Once a restaurant confirms, the customer must ask staff directly.
   */
  public OrderResponse cancelMyOrder(String orderId, String userId) {
    Order order = orderRepository.findById(orderId)
        .orElseThrow(() -> new ResourceNotFoundException(
            "Order", "id", orderId));

    if (!order.getUserId().equals(userId)) {
      throw new BusinessException("You can only cancel your own orders");
    }

    if (order.getStatus() != Order.OrderStatus.PENDING) {
      throw new BusinessException(
          "Order can no longer be cancelled — current status: "
              + order.getStatus().name());
    }

    order.setStatus(Order.OrderStatus.CANCELLED);
    Order saved = orderRepository.save(order);

    log.info("Order cancelled by customer: id={}, userId={}", orderId, userId);
    return toOrderResponse(saved);
  }

  // ── State Machine Validation ──────────────────────────────────────────────

  private void validateStatusTransition(
      Order.OrderStatus current,
      Order.OrderStatus next) {

    Map<Order.OrderStatus, Set<Order.OrderStatus>> allowed = Map.of(
        Order.OrderStatus.PENDING, Set.of(
            Order.OrderStatus.CONFIRMED,
            Order.OrderStatus.CANCELLED),
        Order.OrderStatus.CONFIRMED, Set.of(
            Order.OrderStatus.PREPARING,
            Order.OrderStatus.CANCELLED),
        Order.OrderStatus.PREPARING, Set.of(Order.OrderStatus.READY),
        Order.OrderStatus.READY, Set.of(Order.OrderStatus.SERVED),
        Order.OrderStatus.SERVED, Set.of(), // terminal
        Order.OrderStatus.CANCELLED, Set.of() // terminal
    );

    Set<Order.OrderStatus> validNext = allowed.getOrDefault(current, Set.of());
    if (!validNext.contains(next)) {
      throw new BusinessException(String.format(
          "Invalid status transition: %s → %s. Allowed next states: %s",
          current, next, validNext.isEmpty() ? "none (terminal)" : validNext));
    }
  }

  private void validatePaymentTransition(
      Order.PaymentStatus current,
      Order.PaymentStatus next) {

    Map<Order.PaymentStatus, Set<Order.PaymentStatus>> allowed = Map.of(
        Order.PaymentStatus.UNPAID, Set.of(Order.PaymentStatus.PAID),
        Order.PaymentStatus.PAID, Set.of(Order.PaymentStatus.REFUNDED),
        Order.PaymentStatus.REFUNDED, Set.of() // terminal
    );

    Set<Order.PaymentStatus> validNext = allowed.getOrDefault(current, Set.of());
    if (!validNext.contains(next)) {
      throw new BusinessException(String.format(
          "Invalid payment transition: %s → %s",
          current, next));
    }
  }

  // ── Private Helpers ───────────────────────────────────────────────────────

  private void validateRestaurantOwnership(String restaurantId, String ownerEmail) {
    Restaurant restaurant = restaurantRepository.findById(restaurantId)
        .orElseThrow(() -> new ResourceNotFoundException(
            "Restaurant", "id", restaurantId));

    if (!restaurant.getOwnerId().equals(ownerEmail)) {
      throw new BusinessException(
          "You do not own restaurant: " + restaurantId);
    }
  }

  private Pageable buildPageable(OrderFilterRequest filter) {
    Sort sort = Sort.by(filter.getSortDirection(), "placedAt");
    return PageRequest.of(filter.getPage(), filter.getSafeSize(), sort);
  }

  private PagedResponse<OrderResponse> toPagedResponse(
      Page<Order> page, OrderFilterRequest filter) {

    List<OrderResponse> content = page.getContent().stream()
        .map(this::toOrderResponse)
        .collect(Collectors.toList());

    return PagedResponse.of(
        content,
        filter.getPage(),
        filter.getSafeSize(),
        page.getTotalElements());
  }

  // ── Mapper ────────────────────────────────────────────────────────────────

  public OrderResponse toOrderResponse(Order order) {
    List<OrderResponse.OrderItemResponse> itemResponses = order.getItems()
        .stream()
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
        .id(order.getId())
        .restaurantId(order.getRestaurantId())
        .tableId(order.getTableId())
        .userId(order.getUserId())
        .items(itemResponses)
        .status(order.getStatus())
        .paymentStatus(order.getPaymentStatus())
        .totalPrice(order.getTotalPrice())
        .specialInstructions(order.getSpecialInstructions())
        .placedAt(order.getPlacedAt())
        .confirmedAt(order.getConfirmedAt())
        .completedAt(order.getCompletedAt())
        .build();
  }
}