import { useEffect, useRef, useCallback } from 'react'
import { wsService } from '../services/websocketService'

export function useWebSocket({ restaurantId, orderId, onOrderUpdate }) {
  const subRef = useRef(null)

  useEffect(() => {
    wsService.connect(client => {
      if (restaurantId) {
        subRef.current = wsService.subscribeRestaurant(restaurantId, onOrderUpdate)
      }
      if (orderId) {
        subRef.current = wsService.subscribeOrder(orderId, onOrderUpdate)
      }
    })
    return () => {
      subRef.current?.unsubscribe()
      wsService.disconnect()
    }
  }, [restaurantId, orderId])
}