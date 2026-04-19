import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { handleApiError } from "../../utils/helpers";
import { toast } from "react-toastify";
import { usePageTitle } from "../../hooks/usePageTitle";

export default function LoginPage() {
  usePageTitle("Login");
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email format";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 8) e.password = "Minimum 8 characters";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
  e.preventDefault()
  if (!validate()) return

  try {
    const user = await login(form.email, form.password)

    if (user.role === 'ADMIN') {
      navigate('/admin', { replace: true })
    } else if (user.role === 'RESTAURANT_OWNER') {
      navigate('/owner', { replace: true })
    } else {
      // Customer — go to previous page or discover page
      const from = location.state?.from?.pathname
      const safePaths = ['/discover', '/restaurant', '/menu', '/profile', '/orders']
      const isSafe = from && safePaths.some(p => from.startsWith(p))
      navigate(isSafe ? from : '/discover', { replace: true })
    }
  } catch (err) {
    setErrors({})
  }
}

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-dark relative overflow-hidden flex-col justify-center p-16">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 50%, #FF6B35 0%, transparent 60%), radial-gradient(circle at 80% 20%, #FF8C5A 0%, transparent 40%)",
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-2xl shadow-glow">
              🍽️
            </div>
            <span className="font-display font-bold text-white text-2xl">
              YourOrder
            </span>
          </div>
          <h1 className="font-display font-bold text-white text-5xl leading-tight mb-6">
            Order food
            <br />
            <span className="gradient-text">from your table</span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed max-w-sm">
            Scan the QR code, browse the menu, and place your order — no waiting
            for a waiter.
          </p>
          <div className="flex gap-6 mt-12">
            {[
              ["🍛", "Indian"],
              ["🍕", "Italian"],
              ["🍣", "Japanese"],
            ].map(([e, l]) => (
              <div
                key={l}
                className="flex items-center gap-2 bg-dark-lighter px-4 py-2 rounded-xl"
              >
                <span>{e}</span>
                <span className="text-gray-400 text-sm">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-16">
        <div className="w-full max-w-md animate-slide-up">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
              🍽️
            </div>
            <span className="font-display font-bold text-dark text-xl">
              YourOrder
            </span>
          </div>

          <h2 className="font-display font-bold text-dark text-3xl mb-2">
            Welcome back 👋
          </h2>
          <p className="text-gray-400 mb-8">
            Sign in to continue to your account
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-semibold text-dark block mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className={`input-field pl-10 ${errors.email ? "border-error ring-2 ring-error/20" : ""}`}
                />
              </div>
              {errors.email && (
                <p className="text-error text-xs mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-semibold text-dark">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />
                <input
                  type={show ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, password: e.target.value }))
                  }
                  className={`input-field pl-10 pr-10 ${errors.password ? "border-error ring-2 ring-error/20" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShow((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark transition-colors"
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-error text-xs mt-1">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{" "}
                  Signing in...
                </>
              ) : (
                <>
                  {" "}
                  Sign in <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-6 text-sm">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-primary font-semibold hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
