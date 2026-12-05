
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Search,
  User,
  Menu,
  X,
  LogOut,
  Heart,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import API from "../api/axios";

function Navbar() {
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const wishlistCount = wishlist.length;

  // Role ke according dashboard route
  const dashboardPath =
    user?.is_staff || user?.is_superuser
      ? "/admin"
      : "/dashboard";

  async function loadUser() {
    const token = localStorage.getItem("token");

    if (!token) {
      setUser(null);
      return;
    }

    try {
      const response = await API.get("accounts/profile/");
      setUser(response.data);
    } catch (error) {
      console.error("Error loading user:", error);
      setUser(null);
    }
  }

  useEffect(() => {
    loadUser();

    window.addEventListener("auth-change", loadUser);

    return () => {
      window.removeEventListener("auth-change", loadUser);
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    try {
      await API.post("accounts/logout/");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      closeMenu();
      navigate("/login");
    }
  }

  const navLinkClass = ({ isActive }) =>
    `transition-colors duration-200 ${
      isActive
        ? "text-[#B66A4B] font-semibold"
        : "text-[#77736D] hover:text-[#B66A4B]"
    }`;

  return (
    <header className="bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#D9D1C6] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-19 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="text-2xl font-bold tracking-tight text-[#20201F]"
        >
          ShopEase<span className="text-[#B66A4B]">.</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-9 text-sm font-medium">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>

          <NavLink to="/my-orders" className={navLinkClass}>
            My Orders
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 sm:gap-6">

          <Link
            to="/products"
            className="text-[#77736D] hover:text-[#B66A4B] transition"
            aria-label="Search products"
          >
            <Search size={20} strokeWidth={1.8} />
          </Link>

          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="hidden sm:flex items-center gap-2 text-sm font-medium text-[#77736D] hover:text-[#B66A4B] transition"
              >
                <User size={19} strokeWidth={1.8} />
                <span>{user.username}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="hidden md:flex items-center gap-2 text-sm font-medium text-[#77736D] hover:text-[#B66A4B] transition"
              >
                <LogOut size={18} strokeWidth={1.8} />
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="text-[#77736D] hover:text-[#B66A4B] transition"
              aria-label="Login"
            >
              <User size={20} strokeWidth={1.8} />
            </Link>
          )}

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="relative text-[#20201F] hover:text-[#B66A4B] transition"
            aria-label={`Wishlist with ${wishlistCount} products`}
          >
            <Heart size={21} strokeWidth={1.8} />

            {wishlistCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#B66A4B] text-white text-[10px] font-semibold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative text-[#20201F] hover:text-[#B66A4B] transition"
            aria-label={`Shopping cart with ${cartCount} items`}
          >
            <ShoppingBag size={21} strokeWidth={1.8} />

            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#B66A4B] text-white text-[10px] font-semibold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-[#20201F] hover:text-[#B66A4B] transition"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav className="md:hidden border-t border-[#D9D1C6] bg-[#FFFFFF] px-6 py-6 flex flex-col gap-5 text-sm font-medium">

          <NavLink to="/" onClick={closeMenu} className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/products" onClick={closeMenu} className={navLinkClass}>
            Shop
          </NavLink>

          <NavLink to="/my-orders" onClick={closeMenu} className={navLinkClass}>
            My Orders
          </NavLink>

          <NavLink to="/wishlist" onClick={closeMenu} className={navLinkClass}>
            <span className="inline-flex items-center gap-2">
              <Heart size={17} />
              Wishlist ({wishlistCount})
            </span>
          </NavLink>

          {user ? (
            <>
              <Link
                to={dashboardPath}
                onClick={closeMenu}
                className="text-[#77736D] hover:text-[#B66A4B]"
              >
                My Account ({user.username})
              </Link>

              <button
                onClick={handleLogout}
                className="text-left text-[#B66A4B] font-semibold"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={closeMenu}
                className="text-[#77736D] hover:text-[#B66A4B]"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={closeMenu}
                className="text-[#77736D] hover:text-[#B66A4B]"
              >
                Create Account
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

export default Navbar;
