import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, MapPin, Navigation, ArrowRight } from "lucide-react";
import axiosInstance from "../../services/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { usePageTitle } from "../../hooks/usePageTitle";

export default function CreateRestaurant() {
  usePageTitle("Create Restaurant");

  const [form, setForm] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
  });

  const [loading, setLoading] = useState(false);
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!form.name.trim()) return "Restaurant name is required";
    if (!form.address.trim()) return "Address is required";
    if (!form.latitude || isNaN(form.latitude)) return "Valid latitude required";
    if (!form.longitude || isNaN(form.longitude)) return "Valid longitude required";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const error = validate();
    if (error) {
      toast.warning(error);
      return;
    }

    setLoading(true);

    try {
      const response = await axiosInstance.post("/restaurants", {
        name: form.name.trim(),
        address: form.address.trim(),
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
      });

      console.log("Create restaurant response:", response.data);

      toast.success("Restaurant created! Waiting for admin approval.");
      navigate("/owner", { replace: true });

    } catch (err) {
      console.error("Create restaurant error:", err.response?.data);

      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to create restaurant";

      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-lg animate-slide-up">
        <div className="card p-8">

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-4 text-3xl">
              🏪
            </div>
            <h1 className="font-display font-bold text-dark text-2xl">
              Create Restaurant
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Fill in details to register your restaurant
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div>
              <label className="text-sm font-semibold text-dark block mb-2">
                Restaurant Name *
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. The Spice Garden"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="text-sm font-semibold text-dark block mb-2">
                Address *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="e.g. Delhi, India"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Coordinates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Latitude *
                </label>
                <input
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  placeholder="28.61"
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Longitude *
                </label>
                <input
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  placeholder="77.20"
                  className="input-field text-sm"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  Create Restaurant <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}