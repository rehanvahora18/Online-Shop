
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowRight, ShoppingBag, ShieldCheck } from "lucide-react";
import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/notify";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      await API.post("accounts/forgot-password/", {
        email: email.trim(),
      });

      sessionStorage.setItem("resetEmail", email.trim());

      showSuccess("OTP sent successfully! Check your email.");

      navigate("/verify-otp");
    } catch (error) {
      showError(
        error.response?.data?.detail ||
        "Unable to send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#EAE5DD] shadow-xl p-7 sm:p-10">

        <Link to="/" className="flex items-center gap-3 w-fit mb-10">
          <div className="w-11 h-11 bg-[#20201F] text-white rounded-xl flex items-center justify-center">
            <ShoppingBag size={22} />
          </div>
          <span className="text-2xl font-bold text-[#20201F]">
            ShopEase<span className="text-[#B66A4B]">.</span>
          </span>
        </Link>

        <p className="text-xs font-semibold uppercase tracking-[3px] text-[#B66A4B]">
          Account Recovery
        </p>

        <h1 className="text-3xl font-semibold text-[#20201F] mt-4">
          Forgot Password<span className="text-[#B66A4B]">.</span>
        </h1>

        <p className="text-sm text-[#77736D] mt-3 leading-6">
          Enter your registered email address. We will send you a verification OTP to reset your password.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">

          <div>
            <label className="block text-xs font-semibold text-[#55514C] mb-2">
              Email Address
            </label>

            <div className="flex items-center border border-[#E5DED5] rounded-xl px-4 bg-[#FAF9F7] focus-within:border-[#B66A4B]">
              <Mail size={18} className="text-[#A09A91] shrink-0" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                autoComplete="email"
                required
                className="w-full p-4 bg-transparent outline-none text-sm text-[#20201F]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#20201F] text-white py-4 rounded-xl flex items-center justify-center gap-3 text-sm font-semibold hover:bg-[#B66A4B] transition-all disabled:opacity-60"
          >
            {loading ? "Sending OTP..." : "Send Verification OTP"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link
            to="/login"
            className="text-sm font-semibold text-[#B66A4B] hover:text-[#20201F]"
          >
            Back to Login
          </Link>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-[#AAA49B]">
          <ShieldCheck size={15} />
          Secure password recovery
        </div>

      </div>
    </div>
  );
}

export default ForgotPassword;
