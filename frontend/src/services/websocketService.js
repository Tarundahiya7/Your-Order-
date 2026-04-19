import SockJS   from 'sockjs-client'
import { Client } from '@stomp/stompjs'

let client = null

export const wsService = {
  connect(onConnected, onDisconnected) {
    client = new Client({
      webSocketFactory: () => new SockJS(import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws'),
      connectHeaders: { Authorization: `Bearer ${localStorage.getItem('yo_token')}` },
      onConnect:    () => { console.log('WS connected'); onConnected?.(client) },
      onDisconnect: () => { console.log('WS disconnected'); onDisconnected?.() },
      onStompError: frame => console.error('STOMP error:', frame),
      reconnectDelay: 5000,
    })
    client.activate()
    return client
  },

  subscribeRestaurant(restaurantId, cb) {
    return client?.subscribe(`/topic/restaurant/${restaurantId}/orders`, m => cb(JSON.parse(m.body)))
  },

  subscribeOrder(orderId, cb) {
    return client?.subscribe(`/topic/orders/${orderId}`, m => cb(JSON.parse(m.body)))
  },

  disconnect() {
    client?.deactivate()
    client = null
  }
}