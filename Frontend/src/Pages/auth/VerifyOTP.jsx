
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowRight, ShoppingBag } from "lucide-react";
import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/notify";

function VerifyOTP() {
  const navigate = useNavigate();

  const email = sessionStorage.getItem("resetEmail") || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email) {
      showError("Please enter your email first.");
      navigate("/forgot-password");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      showError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      await API.post("accounts/verify-reset-otp/", {
        email,
        otp,
      });

      showSuccess("OTP verified successfully!");

      navigate("/reset-password");
    } catch (error) {
      showError(
        error.response?.data?.detail ||
        "OTP verification failed."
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

        <div className="w-14 h-14 rounded-2xl bg-[#B66A4B]/10 text-[#B66A4B] flex items-center justify-center mb-6">
          <ShieldCheck size={28} />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[3px] text-[#B66A4B]">
          Email Verification
        </p>

        <h1 className="text-3xl font-semibold text-[#20201F] mt-4">
          Verify OTP<span className="text-[#B66A4B]">.</span>
        </h1>

        <p className="text-sm text-[#77736D] mt-3 leading-6">
          Enter the 6-digit verification code sent to your registered email.
        </p>

        {email && (
          <p className="text-sm font-semibold text-[#20201F] mt-3 break-all">
            {email}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">

          <div>
            <label className="block text-xs font-semibold text-[#55514C] mb-2">
              6-Digit OTP
            </label>

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, ""))
              }
              placeholder="Enter OTP"
              required
              className="w-full p-4 bg-[#FAF9F7] border border-[#E5DED5] rounded-xl outline-none text-center text-xl tracking-[10px] font-semibold text-[#20201F] focus:border-[#B66A4B]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#20201F] text-white py-4 rounded-xl flex items-center justify-center gap-3 text-sm font-semibold hover:bg-[#B66A4B] transition-all disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify OTP"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-[#B66A4B] hover:text-[#20201F]"
          >
            Change Email Address
          </Link>
        </div>

        <p className="text-center text-xs text-[#AAA49B] mt-8">
          OTP is valid for 5 minutes.
        </p>

      </div>
    </div>
  );
}

export default VerifyOTP;
