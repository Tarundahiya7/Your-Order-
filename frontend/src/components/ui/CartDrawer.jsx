import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { orderService } from "../../services/orderService";
import { formatPrice, handleApiError } from "../../utils/helpers";
import { toast } from "react-toastify";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../services/axiosInstance";

export default function CartDrawer() {
  const {
    items,
    totalItems,
    totalPrice,
    isOpen,
    closeCart,
    updateQty,
    removeItem,
    clearCart,
    buildOrderPayload,
    restaurantId,
    tableId,
  } = useCart();
  const { isAuthenticated, guestLogin } = useAuth();
  const [placing, setPlacing] = useState(false);
  const [instructions, setInstructions] = useState("");
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);

  // Add handler
  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await axiosInstance.post("/coupons/validate", {
        code: coupon,
        orderTotal: totalPrice,
      });
      setDiscount(data.data.discount);
      toast.success(
        `Coupon applied! You save ${formatPrice(data.data.discount)}`,
      );
    } catch {
      setDiscount(0);
      toast.error("Invalid or expired coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setPlacing(true);
    try {
      if (!isAuthenticated) await guestLogin();
      const payload = buildOrderPayload(instructions);
      const { data } = await orderService.placeOrder(payload);
      const orderId = data.data.id;
      toast.success("🎉 Order placed successfully!");
      clearCart();
      closeCart();
      navigate("/orders/current");
    } catch (err) {
      toast.error(handleApiError(err));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-dark/40 backdrop-blur-sm z-40"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white z-50 flex flex-col shadow-2xl
        transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-primary" size={22} />
            <h2 className="font-display font-bold text-dark text-lg">
              Your Cart
            </h2>
            {totalItems > 0 && (
              <span className="badge bg-primary/10 text-primary">
                {totalItems} items
              </span>
            )}
          </div>
          <button onClick={closeCart} className="btn-ghost p-2">
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto py-4 px-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 py-16">
              <div className="text-6xl">🛒</div>
              <h3 className="font-semibold text-dark">Your cart is empty</h3>
              <p className="text-gray-400 text-sm text-center">
                Browse the menu and add your favourite items
              </p>
              <button onClick={closeCart} className="btn-primary text-sm px-6">
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div
                  key={item.itemId}
                  className="flex items-center gap-3 bg-gray-50 rounded-2xl p-3 hover:bg-gray-100 transition-colors"
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-2xl shrink-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      "🍽️"
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-dark text-sm truncate">
                      {item.name}
                    </p>
                    <p className="text-primary font-semibold text-sm">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.itemId, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-6 text-center text-sm font-bold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(item.itemId, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-primary-dark transition-colors"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => removeItem(item.itemId)}
                      className="w-7 h-7 rounded-lg hover:bg-red-50 hover:text-error transition-colors flex items-center justify-center ml-1"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Special instructions */}
              <div className="mt-4">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-2">
                  Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Allergies, preferences, notes..."
                  className="input-field text-sm resize-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-5 py-4 border-t border-gray-100 bg-white space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium">Subtotal</span>
              <span className="font-display font-bold text-dark text-lg">
                {formatPrice(totalPrice)}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Coupon code"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                className="input-field text-sm py-2.5 flex-1"
              />
              <button
                onClick={applyCoupon}
                disabled={couponLoading}
                className="btn-outline text-sm px-4 py-2.5 shrink-0"
              >
                {couponLoading ? "..." : "Apply"}
              </button>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-sm text-success font-medium">
                <span>🎉 Coupon discount</span>
                <span>- {formatPrice(discount)}</span>
              </div>
            )}
            {tableId && (
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <span className="w-4 h-4 bg-green-100 rounded text-green-600 text-[10px] flex items-center justify-center">
                  ✓
                </span>
                Table {tableId} selected
              </p>
            )}
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium">Total</span>
              <span className="font-display font-bold text-dark text-lg">
                {formatPrice(Math.max(0, totalPrice - discount))}
              </span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={placing}
              className="btn-primary w-full text-base py-3.5 flex items-center justify-center gap-2"
            >
              {placing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{" "}
                  Placing order...
                </>
              ) : (
                <>
                  <ShoppingBag size={18} /> Place Order —{" "}
                  {formatPrice(Math.max(0, totalPrice - discount))}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
