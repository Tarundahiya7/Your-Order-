import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// Auth
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPassword from "./pages/auth/ForgotPassword";

// User
import MenuPage from "./pages/user/MenuPage";
import CurrentOrders from "./pages/user/CurrentOrders";
import PastOrders from "./pages/user/PastOrders";
import ProfilePage from "./pages/user/ProfilePage";
import ReviewPage from "./pages/user/ReviewPage";
import InvoicePage from "./pages/user/InvoicePage";

// Owner
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import OrderManagement from "./pages/owner/OrderManagement";
import MenuManagement from "./pages/owner/MenuManagement";
import QRManagement from "./pages/owner/QRManagement";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import RestaurantApproval from "./pages/admin/RestaurantApproval";
import AnalyticsPage from "./pages/admin/AnalyticsPage";

// Layouts
import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import CreateRestaurant from "./pages/owner/CreateRestaurant";

import DiscoverPage from "./pages/user/DiscoverPage";
import RestaurantPage from "./pages/user/RestaurantPage";

import ReportsPage from "./pages/admin/ReportPage";
import SettingsPage from "./pages/admin/SettingPage";


export default function App() {
  function RootRedirect() {
    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (user?.role === "ADMIN") return <Navigate to="/admin" replace />;
    if (user?.role === "RESTAURANT_OWNER")
      return <Navigate to="/owner" replace />;
    return <Navigate to="/discover" replace />;
  }
  return (
    <Routes>
      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      // Add routes:
      <Route
        path="/discover"
        element={
          <MainLayout>
            <DiscoverPage />
          </MainLayout>
        }
      />
      <Route
        path="/restaurant/:restaurantId"
        element={
          <MainLayout>
            <RestaurantPage />
          </MainLayout>
        }
      />
      <Route
        path="/menu/:restaurantId"
        element={
          <MainLayout>
            <MenuPage />
          </MainLayout>
        }
      />
      {/* Public: QR Menu flow */}
      <Route
        path="/menu/:restaurantId/:tableId"
        element={
          <MainLayout>
            <MenuPage />
          </MainLayout>
        }
      />
      {/* User routes */}
      <Route
        path="/orders/current"
        element={
          <ProtectedRoute>
            <MainLayout>
              <CurrentOrders />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders/past"
        element={
          <ProtectedRoute>
            <MainLayout>
              <PastOrders />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <MainLayout>
              <ProfilePage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/review/:orderId"
        element={
          <ProtectedRoute>
            <MainLayout>
              <ReviewPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/invoice/:restaurantId/:orderId"
        element={
          <ProtectedRoute>
            <MainLayout>
              <InvoicePage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      {/* Owner routes */}
      <Route
        path="/owner"
        element={
          <ProtectedRoute roles={["RESTAURANT_OWNER", "ADMIN"]}>
            <DashboardLayout role="owner" />
          </ProtectedRoute>
        }
      >
        <Route index element={<OwnerDashboard />} />
        <Route path="orders" element={<OrderManagement />} />
        <Route path="menu" element={<MenuManagement />} />
        <Route path="tables" element={<QRManagement />} />
      </Route>
      {/* Admin routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <DashboardLayout role="admin" />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="restaurants" element={<RestaurantApproval />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route
        path="/owner/create-restaurant"
        element={
          <ProtectedRoute roles={["RESTAURANT_OWNER", "ADMIN"]}>
            <CreateRestaurant />
          </ProtectedRoute>
        }
      />
      
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
      <span className="text-8xl">🍽️</span>
      <h1 className="text-4xl font-display font-bold text-dark">404</h1>
      <p className="text-gray-500">
        This page went to the kitchen and never came back.
      </p>
      <a href="/" className="btn-primary mt-4">
        Go Home
      </a>
    </div>
  );
}
