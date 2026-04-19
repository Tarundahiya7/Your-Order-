import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  Building2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { handleApiError } from "../../utils/helpers";
import { toast } from "react-toastify";
import { usePageTitle } from "../../hooks/usePageTitle";
import axiosInstance from "../../services/axiosInstance";

export default function RegisterPage() {
  usePageTitle("Register");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "CUSTOMER",
  });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};

    if (!form.name || form.name.trim().length < 2) {
      e.name = "Name must be at least 2 characters";
    }

    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) {
      e.email = "Valid email address required";
    }

    if (!form.password || form.password.length < 8) {
      e.password = "Password must be at least 8 characters";
    } else if (!/(?=.*[a-z])/.test(form.password)) {
      e.password = "Password must contain at least one lowercase letter";
    } else if (!/(?=.*[A-Z])/.test(form.password)) {
      e.password = "Password must contain at least one uppercase letter";
    } else if (!/(?=.*\d)/.test(form.password)) {
      e.password = "Password must contain at least one digit";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const user = await register(
        form.name.trim(),
        form.email.trim().toLowerCase(),
        form.password,
        form.role,
      );

      if (user.role === "ADMIN") navigate("/admin");
      else if (user.role === "RESTAURANT_OWNER") navigate("/owner");
      else navigate("/");
    } catch (err) {
      const details = err.response?.data?.details;
      if (details && typeof details === "object") {
        setErrors((prev) => ({ ...prev, ...details }));
      }
    }
  };

  const update = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex lg:w-1/2 bg-dark relative overflow-hidden flex-col justify-center p-16">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 70% 30%, #FF6B35 0%, transparent 60%)",
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-2xl">
              🍽️
            </div>
            <span className="font-display font-bold text-white text-2xl">
              YourOrder
            </span>
          </div>
          <h1 className="font-display font-bold text-white text-5xl leading-tight mb-6">
            Join the
            <br />
            <span className="gradient-text">future of dining</span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed max-w-sm">
            Whether you're a diner or a restaurant owner, YourOrder transforms
            the ordering experience.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 lg:p-16">
        <div className="w-full max-w-md animate-slide-up">
          <h2 className="font-display font-bold text-dark text-3xl mb-2">
            Create account 🚀
          </h2>
          <p className="text-gray-400 mb-8">
            Start your culinary journey today
          </p>

          {/* Role toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            {[
              ["CUSTOMER", "👤 I am a Customer"],
              ["RESTAURANT_OWNER", "🏪 I own a Restaurant"],
            ].map(([v, l]) => (
              <button
                key={v}
                type="button"
                onClick={() => setForm((p) => ({ ...p, role: v }))}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${form.role === v ? "bg-white text-dark shadow-card" : "text-gray-500 hover:text-dark"}`}
              >
                {l}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              {
                key: "name",
                icon: <User size={17} />,
                type: "text",
                ph: "Full name",
              },
              {
                key: "email",
                icon: <Mail size={17} />,
                type: "email",
                ph: "Email address",
              },
              {
                key: "password",
                icon: <Lock size={17} />,
                type: show ? "text" : "password",
                ph: "Password (min 8 chars)",
              },
            ].map(({ key, icon, type, ph }) => (
              <div key={key}>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {icon}
                  </span>
                  <input
                    type={type}
                    placeholder={ph}
                    value={form[key]}
                    onChange={update(key)}
                    className={`input-field pl-10 ${key === "password" ? "pr-10" : ""} ${errors[key] ? "border-error ring-2 ring-error/20" : ""}`}
                  />
                  {key === "password" && (
                    <button
                      type="button"
                      onClick={() => setShow((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {show ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  )}
                </div>
                {errors[key] && (
                  <p className="text-error text-xs mt-1">{errors[key]}</p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-6 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary font-semibold hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
