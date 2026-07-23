import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { OrdersProvider } from "./context/OrdersContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ComingSoon from "./pages/ComingSoon";

import ProductList from "./pages/customer/ProductList";
import ProductDetail from "./pages/customer/ProductDetail";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import Orders from "./pages/customer/Orders";
import OrderDetail from "./pages/customer/OrderDetail";
import Wishlist from "./pages/customer/Wishlist";
import Profile from "./pages/customer/Profile";
import Shops from "./pages/customer/Shops";
import ShopDetail from "./pages/customer/ShopDetail";

// Admin module
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminVendorRequests from "./pages/admin/AdminVendorRequests";
import AdminVendors from "./pages/admin/AdminVendors";
import AdminShops from "./pages/admin/AdminShops";

// Vendor module
import VendorLayout from "./pages/vendor/VendorLayout";
import VendorDashboard from "./pages/vendor/VendorDashboard";
import VendorMyShop from "./pages/vendor/VendorMyShop";
import VendorAddEditProduct from "./pages/vendor/VendorAddEditProduct";
import VendorOrders from "./pages/vendor/VendorOrders";

// Delivery module
import DeliveryLayout from "./pages/delivery/DeliveryLayout";
import DeliveryDashboard from "./pages/delivery/DeliveryDashboard";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <OrdersProvider>
            <Routes>
              {/* ── Public routes ─────────────────────────────────────────── */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* ── Public shop browsing (accessible to everyone) ─────────── */}
              <Route path="/stores" element={<Shops />} />
              <Route path="/stores/:vendorId" element={<ShopDetail />} />

              {/* ── Customer module ───────────────────────────────────────── */}
              <Route path="/products" element={<ProductList />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/wishlist" element={<Wishlist />} />

              <Route
                path="/checkout"
                element={
                  <ProtectedRoute allow={["CUSTOMER"]}>
                    <Checkout />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute allow={["CUSTOMER"]}>
                    <Orders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders/:id"
                element={
                  <ProtectedRoute allow={["CUSTOMER"]}>
                    <OrderDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/account"
                element={
                  <ProtectedRoute allow={["CUSTOMER"]}>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* ── Vendor module ─────────────────────────────────────────── */}
              {/*
               * All /vendor/* routes require ROLE_VENDOR.
               * VendorLayout provides sidebar + topbar shell.
               */}
              <Route
                path="/vendor"
                element={
                  <ProtectedRoute allow={["VENDOR"]}>
                    <VendorLayout />
                  </ProtectedRoute>
                }
              >
                {/* /vendor → Dashboard (index) */}
                <Route index element={<VendorDashboard />} />

                {/* /vendor/shop → Product list */}
                <Route path="shop" element={<VendorMyShop />} />

                {/* /vendor/orders → Vendor orders */}
                <Route path="orders" element={<VendorOrders />} />

                {/* /vendor/shop/add → Add new product (or edit via location.state) */}
                <Route path="shop/add" element={<VendorAddEditProduct />} />

                {/* /vendor/profile → Profile (coming soon) */}
                <Route path="profile" element={<ComingSoon title="Vendor Profile" />} />
              </Route>

              {/* ── Admin module ──────────────────────────────────────────── */}
              {/*
               * All /admin/* routes require ROLE_ADMIN.
               * AdminLayout provides sidebar + topbar shell.
               */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allow={["ADMIN"]}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                {/* /admin → Dashboard */}
                <Route index element={<AdminDashboard />} />

                {/* /admin/vendor-requests → Approve / Reject vendors */}
                <Route path="vendor-requests" element={<AdminVendorRequests />} />

                {/* /admin/vendors → All vendors list */}
                <Route path="vendors" element={<AdminVendors />} />

                {/* /admin/shops → All approved shops */}
                <Route path="shops" element={<AdminShops />} />

                {/* /admin/categories → coming soon */}
                <Route path="categories" element={<ComingSoon title="Category Management" />} />

                {/* /admin/users → coming soon */}
                <Route path="users" element={<ComingSoon title="User Management" />} />
              </Route>

              {/* ── Delivery Partner module ───────────────────────────────── */}
              <Route
                path="/delivery"
                element={
                  <ProtectedRoute allow={["DELIVERY_PARTNER"]}>
                    <DeliveryLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DeliveryDashboard />} />
                <Route path="profile" element={<ComingSoon title="Delivery Profile" />} />
              </Route>

              {/* ── 404 ───────────────────────────────────────────────────── */}
              <Route path="*" element={<ComingSoon title="Page not found" />} />
            </Routes>
          </OrdersProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
