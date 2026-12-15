
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Tag,
  MapPin,
  Package,
  ShoppingBag,
  X,
  History,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import API from "../api/axios";
import { showSuccess, showError, showWarning } from "../utils/notify";

function Checkout() {
  const { cart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  const [previousAddresses, setPreviousAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("new");
  const [addressLoading, setAddressLoading] = useState(false);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // Fetch previous delivery addresses
  useEffect(() => {
    async function fetchPreviousAddresses() {
      try {
        setAddressLoading(true);

        const response = await API.get("orders/");

        const orders = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        const sortedOrders = [...orders].sort(
          (a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        );

        const uniqueAddresses = [];
        const addressKeys = new Set();

        sortedOrders.forEach((order) => {
          const key = JSON.stringify([
            order.full_name,
            order.email,
            order.phone,
            order.address,
            order.city,
            order.pincode,
          ]);

          if (!addressKeys.has(key)) {
            addressKeys.add(key);
            uniqueAddresses.push(order);
          }
        });

        setPreviousAddresses(uniqueAddresses);
      } catch (error) {
        console.error("Error loading previous addresses:", error);
      } finally {
        setAddressLoading(false);
      }
    }

    fetchPreviousAddresses();
  }, []);

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const discount = appliedCoupon
    ? Number(appliedCoupon.discount)
    : 0;

  const total = Math.max(0, subtotal - discount);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setSelectedAddressId("new");
  }

  function handleAddressSelect(e) {
    const selectedId = e.target.value;

    setSelectedAddressId(selectedId);
    setErrors({});

    if (selectedId === "new") {
      setForm({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        pincode: "",
      });

      return;
    }

    const selectedAddress = previousAddresses.find(
      (order) => String(order.id) === selectedId
    );

    if (selectedAddress) {
      setForm({
        name: selectedAddress.full_name || "",
        email: selectedAddress.email || "",
        phone: selectedAddress.phone || "",
        address: selectedAddress.address || "",
        city: selectedAddress.city || "",
        pincode: selectedAddress.pincode || "",
      });
    }
  }

  // Apply Coupon
  async function handleApplyCoupon() {
    if (!couponCode.trim()) {
      showWarning("Please enter a coupon code.");
      return;
    }

    try {
      setCouponLoading(true);

      const response = await API.post("coupons/validate/", {
        code: couponCode.trim().toUpperCase(),
      });

      setAppliedCoupon(response.data);
      setCouponCode(response.data.code);

      showSuccess("Coupon applied successfully!");
    } catch (error) {
      setAppliedCoupon(null);

      const data = error.response?.data;

      const message =
        typeof data === "string"
          ? data
          : data?.detail ||
            data?.non_field_errors?.[0] ||
            "Invalid coupon code.";

      showError(message);
    } finally {
      setCouponLoading(false);
    }
  }

  // Remove Coupon
  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponCode("");
  }

  // Validate Delivery Form
  function validateForm() {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Full name is required.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      newErrors.pincode = "PIN code must contain 6 digits.";
    }

    if (!form.city.trim()) {
      newErrors.city = "City is required.";
    }

    if (!form.address.trim()) {
      newErrors.address = "Delivery address is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  // Place Order
  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const orderData = {
        full_name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone,
        address: form.address.trim(),
        city: form.city.trim(),
        pincode: form.pincode,
      };

      if (appliedCoupon) {
        orderData.coupon_code = appliedCoupon.code;
      }

      const response = await API.post("orders/", orderData);

      showSuccess(
        `Order placed successfully! Order ID: ${response.data.id}`
      );

      window.dispatchEvent(new Event("auth-change"));
      navigate("/my-orders");
    } catch (error) {
      console.error("Order placement error:", error);

      const data = error.response?.data;

      const message =
        typeof data === "string"
          ? data
          : data?.detail ||
            data?.non_field_errors?.[0] ||
            "Unable to place order. Please try again.";

      showError(message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass = (field) =>
    `w-full min-w-0 rounded-xl border bg-white px-4 py-3.5 sm:py-4 text-sm text-[#20201F] placeholder:text-[#AAA49B] outline-none transition-all duration-300 focus:border-[#B66A4B] focus:ring-2 focus:ring-[#B66A4B]/10 ${
      errors[field] ? "border-red-400" : "border-[#E5DED5]"
    }`;

  // Empty Cart
  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 sm:px-5 sm:py-20 bg-[#F7F4EF]">
        <div className="max-w-md text-center">
          <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#EDE8E0] flex items-center justify-center mb-7">
            <ShoppingBag size={30} strokeWidth={1.3} />
          </div>

          <p className="text-xs uppercase tracking-[3px] text-[#B66A4B] font-semibold mb-3">
            Nothing here yet
          </p>

          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight">
            Your cart is empty
          </h1>

          <p className="text-sm sm:text-base text-[#77736D] mt-4 leading-7">
            Discover something you love and come back when you're ready.
          </p>

          <Link
            to="/products"
            className="inline-flex items-center gap-3 mt-8 bg-[#20201F] text-white px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-sm font-semibold hover:bg-[#B66A4B] transition-colors"
          >
            Explore Collection <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F4EF] min-h-screen">

      {/* Page Header */}
      <section className="bg-[#20201F] text-white px-4 sm:px-8 py-9 sm:py-16">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-white/55 hover:text-white text-sm transition-colors mb-7 sm:mb-9"
          >
            <ArrowLeft size={16} /> Back to Cart
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 sm:gap-6">
            <div>
              <p className="text-[#C58B70] text-xs font-semibold uppercase tracking-[3px] mb-3 sm:mb-4">
                Almost yours
              </p>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight">
                Checkout<span className="text-[#C58B70]">.</span>
              </h1>

              <p className="text-white/55 mt-3 sm:mt-4 text-sm sm:text-base">
                Just a few details between you and your order.
              </p>
            </div>

            <div className="flex items-center gap-3 text-sm text-white/60">
              <ShieldCheck size={19} className="text-[#C58B70]" />
              Secure checkout
            </div>
          </div>
        </div>
      </section>

      {/* Checkout Steps */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-7 sm:pt-8">
        <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-sm font-medium">
          <span className="flex items-center gap-1.5 sm:gap-2 text-[#B66A4B] whitespace-nowrap">
            <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#B66A4B] text-white flex items-center justify-center">
              <CheckCircle2 size={14} />
            </span>
            Cart
          </span>

          <div className="h-px flex-1 max-w-16 bg-[#D9D1C6]" />

          <span className="flex items-center gap-1.5 sm:gap-2 text-[#20201F] whitespace-nowrap">
            <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#20201F] text-white flex items-center justify-center text-xs">
              2
            </span>
            Delivery
          </span>

          <div className="h-px flex-1 max-w-16 bg-[#D9D1C6]" />

          <span className="flex items-center gap-1.5 sm:gap-2 text-[#A6A098] whitespace-nowrap">
            <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-[#D9D1C6] flex items-center justify-center text-xs">
              3
            </span>
            Confirmation
          </span>
        </div>
      </div>

      {/* Checkout Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-12 items-start">

          {/* Delivery Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-2 min-w-0"
          >
            <div className="bg-white border border-[#EAE5DD] rounded-2xl p-4 sm:p-8 lg:p-10">

              {/* Previous Address Selection */}
              <div className="mb-7 sm:mb-8 rounded-xl border border-[#EAE5DD] bg-[#FAF9F7] p-4 sm:p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F5EEE8] text-[#B66A4B] flex items-center justify-center shrink-0">
                    <History size={19} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#20201F]">
                      Previous Delivery Address
                    </h3>

                    <p className="text-xs text-[#99938A] mt-1">
                      Use an address from your previous order.
                    </p>
                  </div>
                </div>

                <select
                  value={selectedAddressId}
                  onChange={handleAddressSelect}
                  disabled={addressLoading}
                  className="w-full min-w-0 rounded-xl border border-[#E5DED5] bg-white px-3 sm:px-4 py-3.5 sm:py-4 text-sm text-[#20201F] outline-none focus:border-[#B66A4B] focus:ring-2 focus:ring-[#B66A4B]/10 disabled:opacity-60"
                >
                  <option value="new">
                    {addressLoading
                      ? "Loading previous addresses..."
                      : "Enter a new delivery address"}
                  </option>

                  {previousAddresses.map((order) => (
                    <option key={order.id} value={String(order.id)}>
                      {order.full_name} - {order.city}, {order.pincode}
                    </option>
                  ))}
                </select>

                {!addressLoading && previousAddresses.length === 0 && (
                  <p className="text-xs text-[#99938A] mt-3">
                    No previous delivery address found. Enter your details below.
                  </p>
                )}

                {selectedAddressId !== "new" && (
                  <div className="flex items-start gap-2 mt-3 text-xs text-green-700">
                    <CheckCircle2 size={15} className="shrink-0" />
                    Previous address selected. You can still edit the details.
                  </div>
                )}
              </div>

              {/* Delivery Information */}
              <div className="flex items-center gap-3 sm:gap-4 mb-7 sm:mb-8">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#F5EEE8] text-[#B66A4B] flex items-center justify-center shrink-0">
                  <MapPin size={21} strokeWidth={1.5} />
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[2px] text-[#A09A91] font-semibold">
                    Step 02
                  </p>

                  <h2 className="text-lg sm:text-2xl font-semibold tracking-tight mt-1">
                    Delivery Information
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5 sm:gap-y-6">

                {/* Full Name */}
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#55514C] mb-2">
                    Full Name <span className="text-[#B66A4B]">*</span>
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={inputClass("name")}
                  />

                  {errors.name && (
                    <p className="text-red-600 text-xs mt-2">{errors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#55514C] mb-2">
                    Email Address <span className="text-[#B66A4B]">*</span>
                  </label>

                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputClass("email")}
                  />

                  {errors.email && (
                    <p className="text-red-600 text-xs mt-2">{errors.email}</p>
                  )}
                </div>

                {/* Mobile Number */}
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#55514C] mb-2">
                    Mobile Number <span className="text-[#B66A4B]">*</span>
                  </label>

                  <input
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength="10"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className={inputClass("phone")}
                  />

                  {errors.phone && (
                    <p className="text-red-600 text-xs mt-2">{errors.phone}</p>
                  )}
                </div>

                {/* PIN Code */}
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#55514C] mb-2">
                    PIN Code <span className="text-[#B66A4B]">*</span>
                  </label>

                  <input
                    name="pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength="6"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="6-digit PIN code"
                    className={inputClass("pincode")}
                  />

                  {errors.pincode && (
                    <p className="text-red-600 text-xs mt-2">{errors.pincode}</p>
                  )}
                </div>

                {/* City */}
                <div className="sm:col-span-2 min-w-0">
                  <label className="block text-xs font-semibold text-[#55514C] mb-2">
                    City <span className="text-[#B66A4B]">*</span>
                  </label>

                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    className={inputClass("city")}
                  />

                  {errors.city && (
                    <p className="text-red-600 text-xs mt-2">{errors.city}</p>
                  )}
                </div>

                {/* Complete Address */}
                <div className="sm:col-span-2 min-w-0">
                  <label className="block text-xs font-semibold text-[#55514C] mb-2">
                    Complete Delivery Address <span className="text-[#B66A4B]">*</span>
                  </label>

                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="House / Flat number, street, area, landmark..."
                    rows={4}
                    className={`${inputClass("address")} resize-none`}
                  />

                  {errors.address && (
                    <p className="text-red-600 text-xs mt-2">{errors.address}</p>
                  )}
                </div>
              </div>

              <div className="mt-7 sm:mt-8 pt-6 sm:pt-7 border-t border-[#EEE9E2] flex items-start gap-3">
                <ShieldCheck size={19} className="text-[#B66A4B] shrink-0 mt-0.5" />

                <p className="text-xs text-[#77736D] leading-6">
                  Your delivery information is used only to process and deliver your order.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto mt-7 sm:mt-8 flex items-center justify-center gap-3 bg-[#20201F] text-white px-8 py-4 rounded-full text-sm font-semibold hover:bg-[#B66A4B] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Placing Your Order..." : "Place Order"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </div>
          </form>

          {/* Order Summary */}
          <aside className="w-full min-w-0 lg:sticky lg:top-8 lg:self-start">
            <div className="bg-white border border-[#EAE5DD] rounded-2xl overflow-hidden">

              {/* Summary Header */}
              <div className="bg-[#20201F] text-white p-5 sm:p-7">
                <div className="flex items-center gap-3">
                  <Package size={21} className="text-[#C58B70]" />
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Order Summary
                  </h2>
                </div>

                <p className="text-white/50 text-xs mt-2">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)} items in your bag
                </p>
              </div>

              <div className="p-4 sm:p-7">

                {/* Cart Items */}
                <div className="space-y-4 sm:space-y-5">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 sm:gap-4">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#F3F0EB] overflow-hidden shrink-0">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#A6A098]">
                            <ShoppingBag size={22} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs sm:text-sm font-semibold text-[#20201F] line-clamp-2">
                          {item.name}
                        </h3>

                        <p className="text-xs text-[#99938A] mt-1">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm font-semibold text-[#20201F] whitespace-nowrap">
                        ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div className="border-t border-[#EEE9E2] mt-6 sm:mt-7 pt-5 sm:pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Tag size={17} className="text-[#B66A4B]" />
                    <h3 className="text-sm font-semibold">Have a coupon?</h3>
                  </div>

                  {!appliedCoupon ? (
                    <div className="flex gap-2 min-w-0">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) =>
                          setCouponCode(e.target.value.toUpperCase())
                        }
                        placeholder="Enter code"
                        className="min-w-0 flex-1 w-full border border-[#E5DED5] rounded-xl px-3 py-3 text-sm outline-none focus:border-[#B66A4B] bg-[#FAF9F7]"
                      />

                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={couponLoading}
                        className="shrink-0 bg-[#20201F] text-white px-4 rounded-xl text-xs font-semibold hover:bg-[#B66A4B] transition-colors disabled:opacity-60"
                      >
                        {couponLoading ? "..." : "Apply"}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 bg-[#F0F5EF] border border-[#D8E6D4] rounded-xl p-3 sm:p-4">
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 size={19} className="text-green-700 shrink-0" />

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-green-800">
                            {appliedCoupon.code}
                          </p>

                          <p className="text-xs text-green-700 mt-1">
                            You saved ₹{discount.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        aria-label="Remove coupon"
                        className="text-[#77736D] hover:text-red-600 p-2 shrink-0"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Price Details */}
                <div className="border-t border-[#EEE9E2] mt-6 sm:mt-7 pt-5 sm:pt-6 space-y-4 text-sm">
                  <div className="flex justify-between text-[#77736D] gap-3">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>

                  <div className="flex justify-between text-[#77736D] gap-3">
                    <span>Delivery</span>
                    <span className="text-green-700 font-medium">Free</span>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between text-green-700 gap-3">
                      <span>Coupon Discount</span>
                      <span>- ₹{discount.toLocaleString("en-IN")}</span>
                    </div>
                  )}

                  <div className="border-t border-[#EEE9E2] pt-5 flex justify-between items-center gap-3">
                    <div>
                      <p className="font-semibold text-[#20201F]">
                        Total Amount
                      </p>

                      <p className="text-[10px] text-[#A09A91] mt-1">
                        Inclusive of all charges
                      </p>
                    </div>

                    <p className="text-xl sm:text-2xl font-bold tracking-tight text-[#20201F] whitespace-nowrap">
                      ₹{total.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="mt-6 sm:mt-7 bg-[#F7F4EF] rounded-xl p-3 sm:p-4 flex items-center gap-3">
                  <Truck size={21} className="text-[#B66A4B] shrink-0" />

                  <p className="text-xs text-[#77736D] leading-5">
                    Your order will be prepared and delivered to your address.
                  </p>
                </div>

                <Link
                  to="/cart"
                  className="flex items-center justify-center gap-2 mt-5 text-xs font-semibold text-[#77736D] hover:text-[#B66A4B] transition-colors"
                >
                  <ArrowLeft size={14} /> Return to Cart
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
