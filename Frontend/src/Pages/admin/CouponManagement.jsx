
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Tag,
  TicketPercent,
  CheckCircle2,
  XCircle,
  Search,
  CalendarDays,
  RefreshCw,
  X,
  Clock,
  Percent,
  IndianRupee,
  Copy,
} from "lucide-react";
import API from "../../api/axios";
import { showError, showWarning, showConfirm } from "../../utils/notify";

const initialForm = {
  code: "",
  discount_type: "percentage",
  discount_value: "",
  min_order_amount: "0",
  max_discount: "",
  valid_from: "",
  valid_until: "",
  usage_limit: "",
  is_active: true,
};

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getCouponStatus(coupon) {
  if (!coupon.is_active) {
    return { label: "Inactive", style: "bg-gray-100 text-gray-600" };
  }

  const now = new Date();

  if (new Date(coupon.valid_until) < now) {
    return { label: "Expired", style: "bg-red-50 text-red-700" };
  }

  if (new Date(coupon.valid_from) > now) {
    return { label: "Scheduled", style: "bg-blue-50 text-blue-700" };
  }

  if (
    coupon.usage_limit !== null &&
    coupon.usage_limit !== undefined &&
    coupon.used_count >= coupon.usage_limit
  ) {
    return { label: "Limit Reached", style: "bg-amber-50 text-amber-700" };
  }

  return { label: "Active", style: "bg-emerald-50 text-emerald-700" };
}

function CouponManagement() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function fetchCoupons() {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("coupons/");
      setCoupons(response.data);
    } catch (error) {
      console.error("Error loading coupons:", error);
      setError("Unable to load coupons. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCoupons();
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.valid_from || !form.valid_until) {
      showWarning("Please select coupon validity dates.");
      return;
    }

    if (new Date(form.valid_until) <= new Date(form.valid_from)) {
      showWarning("Valid Until must be later than Valid From.");
      return;
    }

    if (
      form.discount_type === "percentage" &&
      Number(form.discount_value) > 100
    ) {
      showWarning("Percentage discount cannot exceed 100%.");
      return;
    }

    const data = {
      ...form,
      code: form.code.trim().toUpperCase(),
      discount_value: Number(form.discount_value),
      min_order_amount: Number(form.min_order_amount),
      max_discount: form.max_discount
        ? Number(form.max_discount)
        : null,
      usage_limit: form.usage_limit
        ? Number(form.usage_limit)
        : null,
    };

    try {
      setSaving(true);

      if (editingId) {
        await API.patch(`coupons/${editingId}/`, data);
      } else {
        await API.post("coupons/", data);
      }

      resetForm();
      await fetchCoupons();
    } catch (error) {
      console.error("Coupon save error:", error);

      const message =
        error.response?.data?.code?.[0] ||
        error.response?.data?.detail ||
        error.response?.data?.non_field_errors?.[0] ||
        "Unable to save coupon. Check the entered details.";

      showError(message);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(coupon) {
    setEditingId(coupon.id);

    setForm({
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      min_order_amount: coupon.min_order_amount,
      max_discount: coupon.max_discount ?? "",
      valid_from: coupon.valid_from.slice(0, 16),
      valid_until: coupon.valid_until.slice(0, 16),
      usage_limit: coupon.usage_limit ?? "",
      is_active: coupon.is_active,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    const confirmed = await showConfirm(
      "Delete coupon?",
      "Are you sure you want to delete this coupon?",
      "Yes, Delete"
    );

    if (!confirmed) return;

    try {
      await API.delete(`coupons/${id}/`);

      setCoupons((previous) =>
        previous.filter((coupon) => coupon.id !== id)
      );

      if (editingId === id) resetForm();
    } catch (error) {
      console.error("Delete error:", error);
      showError(
        error.response?.data?.detail ||
          "Unable to delete coupon."
      );
    }
  }

  async function toggleStatus(coupon) {
    try {
      setUpdatingId(coupon.id);

      const response = await API.patch(`coupons/${coupon.id}/`, {
        is_active: !coupon.is_active,
      });

      setCoupons((previous) =>
        previous.map((item) =>
          item.id === coupon.id
            ? { ...item, ...response.data }
            : item
        )
      );
    } catch (error) {
      console.error("Status update error:", error);
      showError("Unable to update coupon status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
    } catch (error) {
      console.error("Copy error:", error);
      showError("Unable to copy coupon code.");
    }
  }

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const matchesSearch = coupon.code
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const status = getCouponStatus(coupon).label;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && status === "Active") ||
        (statusFilter === "Inactive" && status === "Inactive") ||
        (statusFilter === "Expired" && status === "Expired");

      return matchesSearch && matchesStatus;
    });
  }, [coupons, search, statusFilter]);

  const stats = {
    total: coupons.length,
    active: coupons.filter(
      (coupon) => getCouponStatus(coupon).label === "Active"
    ).length,
    inactive: coupons.filter((coupon) => !coupon.is_active).length,
    expired: coupons.filter(
      (coupon) => getCouponStatus(coupon).label === "Expired"
    ).length,
  };

  const inputClass =
    "w-full rounded-xl border border-[#e7e0d6] bg-white px-4 py-3.5 text-sm text-[#20201f] outline-none transition-all placeholder:text-[#aaa39b] focus:border-[#b66a4b] focus:ring-2 focus:ring-[#b66a4b]/10";

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="max-w-[1500px] mx-auto px-5 sm:px-8 lg:px-12 py-10 md:py-14">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[#b66a4b] mb-4">
              <TicketPercent size={16} />
              <p className="text-xs font-semibold uppercase tracking-[3px]">
                Store Administration
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#20201f]">
              Coupons<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="text-[#77736d] mt-3 text-sm sm:text-base">
              Create promotions and reward your customers.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center justify-center gap-3 bg-[#20201f] text-white px-6 py-3.5 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition-all"
          >
            <Plus size={18} />
            Create Coupon
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          <div className="bg-white border border-[#e7e0d6] rounded-2xl p-5 sm:p-6">
            <div className="w-10 h-10 rounded-xl bg-[#f3e9df] flex items-center justify-center">
              <Tag size={19} className="text-[#b66a4b]" />
            </div>
            <p className="text-sm text-[#77736d] mt-5">Total Coupons</p>
            <h2 className="text-3xl font-semibold text-[#20201f] mt-1">
              {stats.total}
            </h2>
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-2xl p-5 sm:p-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 size={19} className="text-emerald-600" />
            </div>
            <p className="text-sm text-[#77736d] mt-5">Active Coupons</p>
            <h2 className="text-3xl font-semibold text-[#20201f] mt-1">
              {stats.active}
            </h2>
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-2xl p-5 sm:p-6">
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
              <XCircle size={19} className="text-gray-500" />
            </div>
            <p className="text-sm text-[#77736d] mt-5">Inactive Coupons</p>
            <h2 className="text-3xl font-semibold text-[#20201f] mt-1">
              {stats.inactive}
            </h2>
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-2xl p-5 sm:p-6">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <Clock size={19} className="text-red-500" />
            </div>
            <p className="text-sm text-[#77736d] mt-5">Expired Coupons</p>
            <h2 className="text-3xl font-semibold text-[#20201f] mt-1">
              {stats.expired}
            </h2>
          </div>
        </div>

        {/* Coupon Form */}
        <section className="mt-10 bg-white border border-[#e7e0d6] rounded-2xl overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-[#eee9e1] flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                Promotion Setup
              </p>

              <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f] mt-2">
                {editingId ? "Edit Coupon" : "Create New Coupon"}
              </h2>

              <p className="text-sm text-[#77736d] mt-2">
                Configure discount, usage and validity settings.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="w-10 h-10 rounded-full bg-[#f7f4ef] flex items-center justify-center text-[#77736d] hover:text-[#b66a4b] transition"
                title="Cancel editing"
              >
                <X size={19} />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Coupon Code *
                </label>
                <input
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="e.g. WELCOME10"
                  required
                  className={`${inputClass} uppercase`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Discount Type *
                </label>
                <select
                  name="discount_type"
                  value={form.discount_type}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Discount Value *
                </label>
                <input
                  type="number"
                  name="discount_value"
                  value={form.discount_value}
                  onChange={handleChange}
                  min="0.01"
                  max={form.discount_type === "percentage" ? "100" : undefined}
                  step="0.01"
                  required
                  placeholder="Enter discount"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Minimum Order Amount (₹)
                </label>
                <input
                  type="number"
                  name="min_order_amount"
                  value={form.min_order_amount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Maximum Discount (₹)
                </label>
                <input
                  type="number"
                  name="max_discount"
                  value={form.max_discount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Usage Limit
                </label>
                <input
                  type="number"
                  name="usage_limit"
                  value={form.usage_limit}
                  onChange={handleChange}
                  min="1"
                  placeholder="Unlimited"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Valid From *
                </label>
                <input
                  type="datetime-local"
                  name="valid_from"
                  value={form.valid_from}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Valid Until *
                </label>
                <input
                  type="datetime-local"
                  name="valid_until"
                  value={form.valid_until}
                  onChange={handleChange}
                  min={form.valid_from || undefined}
                  required
                  className={inputClass}
                />
              </div>

              <div className="flex items-center">
                <label className="flex items-center gap-3 cursor-pointer bg-[#f7f4ef] border border-[#e7e0d6] rounded-xl px-4 py-4 w-full">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    className="w-4 h-4 accent-[#b66a4b]"
                  />
                  <span className="text-sm font-medium text-[#353330]">
                    Activate this coupon
                  </span>
                </label>
              </div>
            </div>

            {/* Coupon Preview */}
            <div className="mt-7 p-5 rounded-xl border border-dashed border-[#d9c8b7] bg-[#faf7f2]">
              <p className="text-xs uppercase tracking-[2px] font-semibold text-[#b66a4b]">
                Coupon Preview
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-3">
                <div>
                  <p className="text-lg font-bold tracking-wider text-[#20201f]">
                    {form.code.trim().toUpperCase() || "YOURCODE"}
                  </p>
                  <p className="text-sm text-[#77736d] mt-1">
                    {form.discount_value
                      ? form.discount_type === "percentage"
                        ? `${form.discount_value}% discount`
                        : `₹${form.discount_value} discount`
                      : "Your discount offer"}
                  </p>
                </div>

                <div className="text-sm text-[#77736d]">
                  Minimum order: ₹{form.min_order_amount || "0"}
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 mt-7">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-7 py-3.5 rounded-full border border-[#ded7cd] text-[#77736d] text-sm font-medium hover:bg-[#f7f4ef] transition"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-[#20201f] text-white px-7 py-3.5 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Plus size={18} />
                )}

                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Coupon"
                  : "Create Coupon"}
              </button>
            </div>
          </form>
        </section>

        {/* Coupon Directory */}
        <section className="mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                Promotions
              </p>
              <h2 className="text-2xl font-semibold text-[#20201f] mt-2">
                All Coupons
              </h2>
              <p className="text-sm text-[#77736d] mt-2">
                View and manage your discount campaigns.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999188]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search coupon..."
                  className={`${inputClass} pl-10 sm:w-52`}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`${inputClass} sm:w-40`}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-2xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#eee9e1] flex items-center justify-between">
              <h3 className="font-semibold text-[#20201f]">
                Coupon Directory
              </h3>
              <span className="text-xs text-[#77736d] bg-[#f7f4ef] px-3 py-1.5 rounded-full">
                {filteredCoupons.length} Results
              </span>
            </div>

            {loading ? (
              <div className="py-16 text-center">
                <RefreshCw
                  size={26}
                  className="mx-auto text-[#b66a4b] animate-spin"
                />
                <p className="text-sm text-[#77736d] mt-4">
                  Loading coupons...
                </p>
              </div>
            ) : error ? (
              <div className="py-16 text-center px-5">
                <XCircle size={30} className="mx-auto text-red-500" />
                <p className="text-sm text-[#77736d] mt-3">{error}</p>
                <button
                  onClick={fetchCoupons}
                  className="mt-5 px-6 py-3 rounded-full bg-[#20201f] text-white text-sm hover:bg-[#b66a4b]"
                >
                  Try Again
                </button>
              </div>
            ) : filteredCoupons.length === 0 ? (
              <div className="py-16 text-center px-5">
                <div className="w-14 h-14 rounded-2xl bg-[#f7f4ef] flex items-center justify-center mx-auto">
                  <Tag size={25} className="text-[#b66a4b]" />
                </div>
                <h3 className="font-semibold text-[#20201f] mt-4">
                  No coupons found
                </h3>
                <p className="text-sm text-[#77736d] mt-2">
                  {search || statusFilter !== "All"
                    ? "Try changing your search or filter."
                    : "Create your first coupon to start offering discounts."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[950px]">
                  <thead>
                    <tr className="bg-[#faf8f4] text-[#77736d] text-xs uppercase tracking-wider">
                      <th className="px-5 py-5 font-semibold">Coupon</th>
                      <th className="px-5 py-5 font-semibold">Discount</th>
                      <th className="px-5 py-5 font-semibold">Min. Order</th>
                      <th className="px-5 py-5 font-semibold">Usage</th>
                      <th className="px-5 py-5 font-semibold">Validity</th>
                      <th className="px-5 py-5 font-semibold">Status</th>
                      <th className="px-5 py-5 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCoupons.map((coupon) => {
                      const status = getCouponStatus(coupon);

                      return (
                        <tr
                          key={coupon.id}
                          className="border-t border-[#eee9e1] hover:bg-[#faf8f4] transition-colors"
                        >
                          <td className="px-5 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#f3e9df] flex items-center justify-center shrink-0">
                                <TicketPercent
                                  size={19}
                                  className="text-[#b66a4b]"
                                />
                              </div>

                              <div>
                                <p className="font-bold text-sm tracking-wide text-[#20201f]">
                                  {coupon.code}
                                </p>
                                <button
                                  onClick={() => copyCode(coupon.code)}
                                  className="text-xs text-[#b66a4b] flex items-center gap-1 mt-1 hover:text-[#20201f]"
                                  title="Copy coupon code"
                                >
                                  <Copy size={11} />
                                  Copy code
                                </button>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex items-center gap-2 text-sm font-semibold text-[#20201f]">
                              {coupon.discount_type === "percentage" ? (
                                <Percent size={15} className="text-[#b66a4b]" />
                              ) : (
                                <IndianRupee size={15} className="text-[#b66a4b]" />
                              )}

                              {coupon.discount_type === "percentage"
                                ? `${coupon.discount_value}%`
                                : `₹${coupon.discount_value}`}
                            </div>

                            {coupon.max_discount && (
                              <p className="text-xs text-[#999188] mt-1">
                                Max ₹{coupon.max_discount}
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-5 text-sm text-[#77736d]">
                            ₹{coupon.min_order_amount}
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm font-medium text-[#20201f]">
                              {coupon.used_count} / {coupon.usage_limit ?? "∞"}
                            </p>
                            <p className="text-xs text-[#999188] mt-1">
                              Used
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex items-center gap-2 text-xs text-[#77736d]">
                              <CalendarDays size={14} />
                              <div>
                                <p>{formatDate(coupon.valid_from)}</p>
                                <p className="mt-1">
                                  to {formatDate(coupon.valid_until)}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex flex-col items-start gap-2">
                              <span
                                className={`px-3 py-1.5 rounded-full text-xs font-medium ${status.style}`}
                              >
                                {status.label}
                              </span>

                              <button
                                type="button"
                                disabled={updatingId === coupon.id}
                                onClick={() => toggleStatus(coupon)}
                                className="text-xs font-medium text-[#b66a4b] hover:text-[#20201f] disabled:opacity-50"
                              >
                                {updatingId === coupon.id
                                  ? "Updating..."
                                  : coupon.is_active
                                  ? "Deactivate"
                                  : "Activate"}
                              </button>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(coupon)}
                                className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#77736d] flex items-center justify-center hover:bg-[#e8effa] hover:text-[#426b9e] transition"
                                title="Edit coupon"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(coupon.id)}
                                className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#b34e43] flex items-center justify-center hover:bg-[#f9e8e6] transition"
                                title="Delete coupon"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <div className="mt-14 pt-6 border-t border-[#ded7cd] flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#999188]">
          <p>ShopEase Coupon Administration</p>
          <p>Smart offers. Better shopping experiences.</p>
        </div>
      </div>
    </div>
  );
}

export default CouponManagement;
