
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  Eye,
  EyeOff,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Heart,
} from "lucide-react";

import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/notify";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};

    if (form.name.trim().length < 2) {
      newErrors.name = "Enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (form.password.length < 8) {
      newErrors.password = "Password must contain at least 8 characters.";
    }

    if (form.confirmPassword !== form.password) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("accounts/register/", {
        username: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });

      localStorage.setItem("token", response.data.token);
      window.dispatchEvent(new Event("auth-change"));

      showSuccess("Registration successful!");
      navigate("/dashboard");
    } catch (error) {
      const data = error.response?.data;

      const message =
        data?.email?.[0] ||
        data?.phone?.[0] ||
        data?.username?.[0] ||
        data?.detail ||
        data?.non_field_errors?.[0] ||
        "Registration failed. Please try again.";

      showError(message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full min-w-0 bg-transparent py-3.5 px-3 outline-none text-[#20201f] placeholder:text-[#aaa39b] text-sm";

  const fieldClass = (error) =>
    `flex items-center border rounded-xl px-3 sm:px-4 transition-all duration-200 ${
      error
        ? "border-red-400 bg-red-50/30"
        : "border-[#e5dfd6] bg-white focus-within:border-[#b66a4b] focus-within:ring-2 focus-within:ring-[#b66a4b]/10"
    }`;

  return (
    <div className="min-h-screen bg-[#f7f4ef] flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12 md:py-16 overflow-x-hidden">

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_20px_70px_rgba(32,32,31,0.07)] border border-[#e9e3da]">

        {/* Left Brand Section */}
        <div className="hidden lg:flex flex-col justify-between bg-[#20201f] text-white p-10 xl:p-16 relative overflow-hidden">

          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full border border-white/10" />
          <div className="absolute -bottom-40 -left-32 w-[500px] h-[500px] rounded-full border border-white/10" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-11 h-11 bg-[#b66a4b] rounded-xl flex items-center justify-center">
                <ShoppingBag size={22} />
              </div>

              <span className="text-2xl font-semibold tracking-tight">
                ShopEase<span className="text-[#b66a4b]">.</span>
              </span>
            </Link>
          </div>

          <div className="relative z-10 my-12 xl:my-16">

            <p className="text-[#c98a6e] text-xs tracking-[4px] uppercase mb-6">
              Your Shopping Journey
            </p>

            <h1 className="text-5xl xl:text-6xl font-medium leading-[1.15] tracking-tight">
              A better way
              <br />
              to shop,
              <br />
              <span className="text-[#c98a6e]">starts here.</span>
            </h1>

            <p className="text-white/55 mt-7 leading-7 max-w-sm text-sm">
              Create your account and discover a thoughtful collection of
              products, carefully selected for your everyday life.
            </p>

            <div className="mt-10 xl:mt-12 space-y-6">

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center">
                  <Truck size={18} className="text-[#c98a6e]" />
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Convenient Shopping
                  </p>
                  <p className="text-xs text-white/45 mt-1">
                    Browse and order with ease
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center">
                  <ShieldCheck size={18} className="text-[#c98a6e]" />
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Your Account, Your Orders
                  </p>
                  <p className="text-xs text-white/45 mt-1">
                    Keep track of your shopping
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center">
                  <Heart size={18} className="text-[#c98a6e]" />
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Made for You
                  </p>
                  <p className="text-xs text-white/45 mt-1">
                    A simple and enjoyable experience
                  </p>
                </div>
              </div>

            </div>
          </div>

          <p className="relative z-10 text-xs text-white/35">
            © {new Date().getFullYear()} ShopEase. All rights reserved.
          </p>

        </div>


        {/* Right Registration Form */}
        <div className="px-5 py-8 sm:px-8 sm:py-10 md:px-12 lg:px-10 xl:px-16 lg:py-14">

          <div className="max-w-md mx-auto">

            {/* Mobile Brand */}
            <Link
              to="/"
              className="lg:hidden inline-flex items-center gap-2 mb-8 sm:mb-10"
            >
              <div className="w-9 h-9 bg-[#20201f] text-white rounded-lg flex items-center justify-center">
                <ShoppingBag size={18} />
              </div>

              <span className="text-xl font-semibold text-[#20201f]">
                ShopEase<span className="text-[#b66a4b]">.</span>
              </span>
            </Link>


            {/* Heading */}
            <div className="mb-7 sm:mb-8">

              <p className="text-xs font-semibold uppercase tracking-[3px] text-[#b66a4b]">
                Join ShopEase
              </p>

              <h2 className="text-3xl sm:text-4xl font-semibold text-[#20201f] mt-3 tracking-tight">
                Create account
              </h2>

              <p className="text-sm text-[#77736d] mt-3 leading-6">
                Sign up to get started with a better shopping experience.
              </p>

            </div>


            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>

              {/* Full Name */}
              <div>

                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Full name
                </label>

                <div className={fieldClass(errors.name)}>
                  <User size={18} className="text-[#999188] shrink-0" />

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>

                {errors.name && (
                  <p className="text-red-600 text-xs mt-2">
                    {errors.name}
                  </p>
                )}

              </div>


              {/* Email */}
              <div>

                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Email address
                </label>

                <div className={fieldClass(errors.email)}>
                  <Mail size={18} className="text-[#999188] shrink-0" />

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>

                {errors.email && (
                  <p className="text-red-600 text-xs mt-2">
                    {errors.email}
                  </p>
                )}

              </div>


              {/* Phone */}
              <div>

                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Phone number
                </label>

                <div className={fieldClass(errors.phone)}>
                  <Phone size={18} className="text-[#999188] shrink-0" />

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    autoComplete="tel"
                    className={inputClass}
                  />
                </div>

                {errors.phone && (
                  <p className="text-red-600 text-xs mt-2">
                    {errors.phone}
                  </p>
                )}

              </div>


              {/* Password */}
              <div>

                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Password
                </label>

                <div className={fieldClass(errors.password)}>
                  <Lock size={18} className="text-[#999188] shrink-0" />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 p-1 text-[#999188] hover:text-[#b66a4b] transition-colors"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="text-red-600 text-xs mt-2">
                    {errors.password}
                  </p>
                )}

              </div>


              {/* Confirm Password */}
              <div>

                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Confirm password
                </label>

                <div className={fieldClass(errors.confirmPassword)}>
                  <Lock size={18} className="text-[#999188] shrink-0" />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="shrink-0 p-1 text-[#999188] hover:text-[#b66a4b] transition-colors"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className="text-red-600 text-xs mt-2">
                    {errors.confirmPassword}
                  </p>
                )}

              </div>


              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#20201f] text-white py-3.5 sm:py-4 rounded-xl flex items-center justify-center gap-3 text-sm font-medium hover:bg-[#b66a4b] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed group mt-3"
              >
                {loading ? "Creating your account..." : "Create account"}

                {!loading && (
                  <ArrowRight
                    size={18}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                )}
              </button>

            </form>


            {/* Divider */}
            <div className="flex items-center gap-4 my-7">

              <div className="h-px flex-1 bg-[#e9e3da]" />

              <span className="text-xs text-[#aaa39b]">OR</span>

              <div className="h-px flex-1 bg-[#e9e3da]" />

            </div>


            {/* Login Link */}
            <p className="text-center text-sm text-[#77736d]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#b66a4b] font-semibold hover:text-[#20201f] transition-colors"
              >
                Sign in
              </Link>
            </p>


            {/* Footer Note */}
            <p className="text-center text-xs text-[#aaa39b] mt-8 sm:mt-10 leading-5">
              By creating an account, you agree to shop responsibly with ShopEase.
            </p>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;
