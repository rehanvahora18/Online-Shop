
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";
import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/notify";

function ResetPassword() {
  const navigate = useNavigate();

  const email = sessionStorage.getItem("resetEmail") || "";

  const [form, setForm] = useState({
    new_password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email) {
      showError("Please start password recovery again.");
      navigate("/forgot-password");
      return;
    }

    if (form.new_password !== form.confirm_password) {
      showError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await API.post("accounts/reset-password/", {
        email,
        new_password: form.new_password,
        confirm_password: form.confirm_password,
      });

      sessionStorage.removeItem("resetEmail");

      showSuccess("Password reset successful! Please login.");

      navigate("/login");
    } catch (error) {
      const data = error.response?.data;

      const message =
        Array.isArray(data?.detail)
          ? data.detail.join(" ")
          : data?.detail || "Unable to reset password. Please try again.";

      showError(message);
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
          <Lock size={26} />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[3px] text-[#B66A4B]">
          Account Security
        </p>

        <h1 className="text-3xl font-semibold text-[#20201F] mt-4">
          Reset Password<span className="text-[#B66A4B]">.</span>
        </h1>

        <p className="text-sm text-[#77736D] mt-3 leading-6">
          Create a new password for your ShopEase account.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">

          {/* New Password */}
          <div>
            <label className="block text-xs font-semibold text-[#55514C] mb-2">
              New Password
            </label>

            <div className="flex items-center border border-[#E5DED5] rounded-xl px-4 bg-[#FAF9F7] focus-within:border-[#B66A4B]">
              <Lock size={18} className="text-[#A09A91] shrink-0" />

              <input
                type={showPassword ? "text" : "password"}
                value={form.new_password}
                onChange={(e) =>
                  setForm({ ...form, new_password: e.target.value })
                }
                placeholder="Enter new password"
                autoComplete="new-password"
                required
                className="w-full p-4 bg-transparent outline-none text-sm"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[#99938A] hover:text-[#B66A4B]"
                aria-label="Toggle new password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold text-[#55514C] mb-2">
              Confirm New Password
            </label>

            <div className="flex items-center border border-[#E5DED5] rounded-xl px-4 bg-[#FAF9F7] focus-within:border-[#B66A4B]">
              <Lock size={18} className="text-[#A09A91] shrink-0" />

              <input
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirm_password}
                onChange={(e) =>
                  setForm({ ...form, confirm_password: e.target.value })
                }
                placeholder="Confirm new password"
                autoComplete="new-password"
                required
                className="w-full p-4 bg-transparent outline-none text-sm"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="text-[#99938A] hover:text-[#B66A4B]"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#20201F] text-white py-4 rounded-xl flex items-center justify-center gap-3 text-sm font-semibold hover:bg-[#B66A4B] transition-all disabled:opacity-60"
          >
            {loading ? "Updating Password..." : "Update Password"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#AAA49B]">
          <ShieldCheck size={15} />
          Your password is securely encrypted.
        </div>

      </div>
    </div>
  );
}

export default ResetPassword;
