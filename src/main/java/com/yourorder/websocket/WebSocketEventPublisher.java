package com.yourorder.websocket;

import com.yourorder.dto.OrderResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Broadcast to restaurant dashboard when any order changes.
     * Topic: /topic/restaurant/{restaurantId}/orders
     */
    public void publishOrderUpdate(String restaurantId, OrderResponse order) {
        String destination = "/topic/restaurant/" + restaurantId + "/orders";
        messagingTemplate.convertAndSend(destination, order);
        log.debug("WS event published: dest={}, orderId={}, status={}",
                destination, order.getId(), order.getStatus());
    }

    /**
     * Broadcast to a specific customer tracking their order.
     * Topic: /topic/orders/{orderId}
     */
    public void publishOrderStatusToCustomer(String orderId, OrderResponse order) {
        String destination = "/topic/orders/" + orderId;
        messagingTemplate.convertAndSend(destination, order);
        log.debug("WS customer update: orderId={}, status={}", orderId, order.getStatus());
    }
}