
import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import API from "./api/axios";

import Home from "./Pages/Home";
import Products from "./Pages/Products";
import ProductDetails from "./Pages/ProductDetails";
import Cart from "./Pages/Cart";
import Checkout from "./Pages/Checkout";
import MyOrders from "./Pages/Myorders";
import Dashboard from "./Pages/Dashboard";
import ScrollToTop from "./components/ScrollToTop";

import Login from "./Pages/auth/Login";
import Register from "./Pages/auth/Register";
import ForgotPassword from "./Pages/auth/ForgotPassword";
import VerifyOTP from "./Pages/auth/VerifyOTP";
import ResetPassword from "./Pages/auth/ResetPassword";


import AdminDashboard from "./Pages/admin/Dashboard";
import ProductManagement from "./Pages/admin/ProductManagement";
import CategoryManagement from "./Pages/admin/CategoryManagement";
import OrderManagement from "./Pages/admin/OrderManagement";
import CouponManagement from "./Pages/admin/CouponManagement";
import Customers from "./Pages/admin/Customers";
import AdminLayout from "./Pages/admin/AdminLayout";
import Wishlist from "./Pages/Wishlist";
import ReviewManagement from "./Pages/admin/ReviewManagement";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Protected Route
function ProtectedRoute({ children, adminOnly = false }) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    async function checkUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("accounts/profile/");
        setIsAdmin(response.data.is_staff);
      } catch (error) {
        console.error("Authentication error:", error);
      } finally {
        setLoading(false);
      }
    }

    checkUser();
  }, [token]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-500">Checking authentication...</p>
      </div>
    );
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <>

       <ScrollToTop />
      <Routes>
        {/* Public Pages */}
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
              <Footer />
            </>
          }
        />

        <Route
          path="/products"
          element={
            <>
              <Navbar />
              <Products />
              <Footer />
            </>
          }
        />

        <Route
          path="/products/:id"
          element={
            <>
              <Navbar />
              <ProductDetails />
              <Footer />
            </>
          }
        />

        {/* Customer Protected Pages */}
        <Route
          path="/cart"
          element={
            <>
              <Navbar />
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
              <Footer />
            </>
          }
        />

        <Route
          path="/checkout"
          element={
            <>
              <Navbar />
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
              <Footer />
            </>
          }
        />

        <Route
          path="/my-orders"
          element={
            <>
              <Navbar />
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
              <Footer />
            </>
          }
        />

       <Route
         path="/wishlist"
         element={
           <>
              <Navbar />
              <ProtectedRoute>
                 <Wishlist />
              </ProtectedRoute>
              <Footer />
            </>
       }
     />


        <Route
          path="/dashboard"
          element={
            <>
              <Navbar />
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
              <Footer />
            </>
          }
        />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin Layout with Common Sidebar */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="coupons" element={<CouponManagement />} />
          <Route path="customers" element={<Customers />} />
          <Route path="reviews" element={<ReviewManagement />} />
        </Route>

        {/* Invalid Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;

// askhfgah1