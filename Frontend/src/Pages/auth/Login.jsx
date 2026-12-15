
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/notify";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!form.password.trim()) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    try {
      setLoading(true);

      const response = await API.post("accounts/login/", {
        email: form.email.trim(),
        password: form.password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "is_staff",
        String(response.data.is_staff)
      );

      window.dispatchEvent(new Event("auth-change"));

      showSuccess("Login successful!");

      if (response.data.is_staff) {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        error.response?.data?.non_field_errors?.[0] ||
        "Login failed. Please check your email and password.";

      showError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[85vh] bg-[#F7F4EF] flex items-center justify-center px-4 py-8 sm:px-6 sm:py-14 lg:py-20 overflow-x-hidden">

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-[#EAE5DD] shadow-[0_25px_80px_rgba(32,32,31,0.08)]">

        {/* Left Brand Panel */}
        <div className="relative hidden lg:flex flex-col justify-between bg-[#20201F] text-white p-10 xl:p-16 overflow-hidden min-h-[650px]">

          <div className="absolute -right-32 -top-32 w-96 h-96 rounded-full border border-white/10" />
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full border border-white/10" />
          <div className="absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-[#B66A4B]/10 blur-2xl" />

          <Link to="/" className="relative z-10 flex items-center gap-3 w-fit">
            <div className="w-11 h-11 bg-[#B66A4B] rounded-xl flex items-center justify-center">
              <ShoppingBag size={22} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              ShopEase<span className="text-[#C58B70]">.</span>
            </span>
          </Link>

          <div className="relative z-10 max-w-md">

            <p className="text-[#C58B70] text-xs font-semibold uppercase tracking-[3px] mb-6">
              A better way to shop
            </p>

            <h2 className="text-5xl xl:text-6xl font-semibold tracking-tight leading-[1.12]">
              Good to see
              <br />
              you <span className="text-[#C58B70]">again.</span>
            </h2>

            <p className="text-white/55 mt-7 leading-8 text-base">
              Your favourite finds, your shopping history and a seamless shopping experience are waiting for you.
            </p>

            <div className="mt-12 flex items-center gap-4">

              <div className="flex -space-x-2">
                <div className="w-9 h-9 rounded-full bg-[#B66A4B] border-2 border-[#20201F]" />
                <div className="w-9 h-9 rounded-full bg-[#D8BDA9] border-2 border-[#20201F]" />
                <div className="w-9 h-9 rounded-full bg-[#77736D] border-2 border-[#20201F]" />
              </div>

              <p className="text-xs text-white/55">
                A simpler way to discover what you love.
              </p>

            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2 text-xs text-white/40">
            <ShieldCheck size={16} className="text-[#C58B70]" />
            Your account, your shopping experience.
          </div>

        </div>


        {/* Login Form */}
        <div className="flex items-center justify-center p-5 sm:p-8 md:p-12 lg:p-10 xl:p-16">

          <div className="w-full max-w-md">

            {/* Mobile Brand */}
            <Link
              to="/"
              className="flex lg:hidden items-center gap-3 mb-8 sm:mb-12 w-fit"
            >
              <div className="w-10 h-10 bg-[#20201F] text-white rounded-xl flex items-center justify-center">
                <ShoppingBag size={20} />
              </div>

              <span className="text-xl font-bold text-[#20201F]">
                ShopEase<span className="text-[#B66A4B]">.</span>
              </span>
            </Link>


            {/* Heading */}
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#B66A4B]">
              Welcome Back
            </p>

            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#20201F] mt-3 sm:mt-4">
              Login to your account<span className="text-[#B66A4B]">.</span>
            </h1>

            <p className="text-sm text-[#77736D] mt-3 leading-6">
              Enter your details below to continue your shopping journey.
            </p>


            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="mt-7 sm:mt-9 space-y-5 sm:space-y-6"
              noValidate
            >

              {/* Email */}
              <div>

                <label className="block text-xs font-semibold text-[#55514C] mb-2">
                  Email Address
                </label>

                <div
                  className={`flex items-center border rounded-xl px-3 sm:px-4 bg-[#FAF9F7] transition-all focus-within:border-[#B66A4B] focus-within:ring-2 focus-within:ring-[#B66A4B]/10 ${
                    errors.email
                      ? "border-red-400"
                      : "border-[#E5DED5]"
                  }`}
                >
                  <Mail
                    size={18}
                    className="text-[#A09A91] shrink-0"
                  />

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    autoComplete="email"
                    className="w-full min-w-0 p-4 bg-transparent outline-none text-sm text-[#20201F] placeholder:text-[#AAA49B]"
                  />
                </div>

                {errors.email && (
                  <p className="text-red-600 text-xs mt-2">
                    {errors.email}
                  </p>
                )}

              </div>


              {/* Password */}
              <div>

                <label className="block text-xs font-semibold text-[#55514C] mb-2">
                  Password
                </label>

                <div
                  className={`flex items-center border rounded-xl px-3 sm:px-4 bg-[#FAF9F7] transition-all focus-within:border-[#B66A4B] focus-within:ring-2 focus-within:ring-[#B66A4B]/10 ${
                    errors.password
                      ? "border-red-400"
                      : "border-[#E5DED5]"
                  }`}
                >
                  <Lock
                    size={18}
                    className="text-[#A09A91] shrink-0"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full min-w-0 p-4 bg-transparent outline-none text-sm text-[#20201F] placeholder:text-[#AAA49B]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 text-[#99938A] hover:text-[#B66A4B] transition-colors p-1"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>

                {errors.password && (
                  <p className="text-red-600 text-xs mt-2">
                    {errors.password}
                  </p>
                )}

              </div>


              {/* Forgot Password */}
              <div className="flex justify-end -mt-2">
                <Link
                  to="/forgot-password"
                  className="text-sm font-semibold text-[#B66A4B] hover:text-[#20201F] transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>


              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#20201F] text-white py-3.5 sm:py-4 rounded-xl flex items-center justify-center gap-3 text-sm font-semibold hover:bg-[#B66A4B] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Logging in..." : "Login to ShopEase"}

                {!loading && <ArrowRight size={18} />}
              </button>

            </form>


            {/* Register Link */}
            <div className="flex items-center gap-3 my-7 sm:my-8">

              <div className="h-px flex-1 bg-[#EEE9E2]" />

              <span className="text-[10px] uppercase tracking-[2px] text-[#AAA49B] whitespace-nowrap">
                New to ShopEase?
              </span>

              <div className="h-px flex-1 bg-[#EEE9E2]" />

            </div>

            <p className="text-center text-sm text-[#77736D]">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-[#B66A4B] font-semibold hover:text-[#20201F] transition-colors"
              >
                Create Account
              </Link>
            </p>


            {/* Security Note */}
            <div className="mt-8 sm:mt-10 flex items-center justify-center gap-2 text-xs text-[#AAA49B]">
              <ShieldCheck size={15} />
              Secure account access
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;
