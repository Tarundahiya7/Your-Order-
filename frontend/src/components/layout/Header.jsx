import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Search,
  User,
  LogOut,
  ChevronDown,
  ClipboardList,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useDebounce } from "../../hooks/useDebounce";

export default function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const { totalItems, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState("");
  const [dropOpen, setDropOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const navigate = useNavigate();
  const dropRef = useRef(null);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target))
        setDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const roleHome =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "RESTAURANT_OWNER"
        ? "/owner"
        : "/";

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "glass shadow-float" : "bg-white border-b border-gray-100"}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link to={roleHome} className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-glow">
            <span className="text-white text-lg">🍽️</span>
          </div>
          <div className="hidden sm:block">
            <span className="font-display font-bold text-dark text-lg leading-none">
              YourOrder
            </span>
            <p className="text-[10px] text-gray-400 leading-none">
              Order from your table
            </p>
          </div>
        </Link>

        {/* Search */}
        <div className={`flex-1 max-w-md mx-4 hidden md:block`}>
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search menu items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2 text-sm bg-gray-50"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Mobile search toggle */}
          <button
            className="md:hidden btn-ghost p-2"
            onClick={() => setMobileSearch((p) => !p)}
          >
            {mobileSearch ? <X size={20} /> : <Search size={20} />}
          </button>

          {/* Cart */}
          <button onClick={openCart} className="relative btn-ghost p-2">
            <ShoppingCart size={22} className="text-dark" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse-soft">
                {totalItems}
              </span>
            )}
          </button>

          {/* Auth */}
          {isAuthenticated ? (
            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setDropOpen((p) => !p)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 transition-all"
              >
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">
                    {user?.name?.[0]?.toUpperCase()}
                  </span>
                </div>
                <span className="hidden sm:block text-sm font-medium text-dark max-w-24 truncate">
                  {user?.name}
                </span>
                <ChevronDown
                  size={14}
                  className={`text-gray-400 transition-transform ${dropOpen ? "rotate-180" : ""}`}
                />
              </button>

              {dropOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-float border border-gray-100 py-2 animate-fade-in z-50">
                  <div className="px-4 py-2 border-b border-gray-50">
                    <p className="text-sm font-semibold text-dark">
                      {user?.name}
                    </p>
                    <p className="text-xs text-gray-400">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setDropOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                  >
                    <User size={15} /> Profile
                  </Link>
                  <Link
                    to="/orders/current"
                    onClick={() => setDropOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                  >
                    <ClipboardList size={15} /> My Orders
                  </Link>
                  // Add to nav links
                  <Link
                    to="/discover"
                    className="btn-ghost text-sm px-4 py-2 flex items-center gap-1.5"
                  >
                    🍽️ Discover
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-error hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost text-sm px-4 py-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm px-4 py-2">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile search bar */}
      {mobileSearch && (
        <div className="md:hidden px-4 pb-3 animate-slide-up">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search menu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2.5 text-sm"
              autoFocus
            />
          </div>
        </div>
      )}
    </header>
  );
}
