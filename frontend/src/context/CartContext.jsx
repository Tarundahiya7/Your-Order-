import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { toast } from "react-toastify";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  const [tableId, setTableId] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const addItem = useCallback(
    (item, restId, tblId) => {
      if (restaurantId && restId !== restaurantId) {
        toast.warning("Cart cleared — new restaurant selected");
        setItems([]);
      }
      setRestaurantId(restId);
      setTableId(tblId);
      setItems((prev) => {
        const existing = prev.find((i) => i.itemId === item.itemId);
        if (existing) {
          toast.success(`${item.name} qty updated`);
          return prev.map((i) =>
            i.itemId === item.itemId ? { ...i, quantity: i.quantity + 1 } : i,
          );
        }
        toast.success(`${item.name} added to cart 🛒`);
        return [...prev, { ...item, quantity: 1 }];
      });
    },
    [restaurantId],
  );

  const removeItem = useCallback((itemId) => {
    setItems((prev) => prev.filter((i) => i.itemId !== itemId));
  }, []);

  const updateQty = useCallback(
    (itemId, qty) => {
      if (qty < 1) {
        removeItem(itemId);
        return;
      }
      setItems((prev) =>
        prev.map((i) => (i.itemId === itemId ? { ...i, quantity: qty } : i)),
      );
    },
    [removeItem],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setRestaurantId(null);
    setTableId(null);
  }, []);

  const buildOrderPayload = useCallback(
    (specialInstructions = "", couponCode = "") => ({
      restaurantId,
       tableId:             null, 
      specialInstructions,
      couponCode: couponCode || undefined,
      items: items.map((i) => ({
        menuItemId: i.itemId,
        quantity: i.quantity,
        notes: i.notes || "",
      })),
    }),
    [restaurantId, items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        isOpen,
        restaurantId,
        tableId,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        buildOrderPayload,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        toggleCart: () => setIsOpen((p) => !p),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
