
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
    inactive: coupons.filter(
      (coupon) => !coupon.is_active
    ).length,
    expired: coupons.filter(
      (coupon) => getCouponStatus(coupon).label === "Expired"
    ).length,
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-[#e7e0d6] bg-white px-4 py-3 text-sm text-[#20201f] outline-none transition-all placeholder:text-[#aaa39b] focus:border-[#b66a4b] focus:ring-2 focus:ring-[#b66a4b]/10";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7f4ef]">
      <div className="mx-auto w-full max-w-[1500px] px-4 py-7 sm:px-6 sm:py-10 lg:px-12 lg:py-14">

        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-[#b66a4b] sm:mb-4">
              <TicketPercent size={16} />
              <p className="text-[10px] font-semibold uppercase tracking-[2px] sm:text-xs sm:tracking-[3px]">
                Store Administration
              </p>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[#20201f] sm:text-4xl lg:text-5xl">
              Coupons<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="mt-2 text-sm text-[#77736d] sm:mt-3 sm:text-base">
              Create promotions and reward your customers.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#20201f] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#b66a4b] sm:w-auto sm:gap-3 sm:px-6"
          >
            <Plus size={18} />
            Create Coupon
          </button>
        </div>

        {/* Statistics */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3e9df]">
              <Tag size={19} className="text-[#b66a4b]" />
            </div>
            <p className="mt-4 text-xs text-[#77736d] sm:mt-5 sm:text-sm">
              Total Coupons
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#20201f] sm:text-3xl">
              {stats.total}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
              <CheckCircle2 size={19} className="text-emerald-600" />
            </div>
            <p className="mt-4 text-xs text-[#77736d] sm:mt-5 sm:text-sm">
              Active Coupons
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#20201f] sm:text-3xl">
              {stats.active}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
              <XCircle size={19} className="text-gray-500" />
            </div>
            <p className="mt-4 text-xs text-[#77736d] sm:mt-5 sm:text-sm">
              Inactive Coupons
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#20201f] sm:text-3xl">
              {stats.inactive}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
              <Clock size={19} className="text-red-500" />
            </div>
            <p className="mt-4 text-xs text-[#77736d] sm:mt-5 sm:text-sm">
              Expired Coupons
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#20201f] sm:text-3xl">
              {stats.expired}
            </h2>
          </div>
        </div>

        {/* Coupon Form */}
        <section className="mt-7 overflow-hidden rounded-2xl border border-[#e7e0d6] bg-white sm:mt-10">
          <div className="flex items-start justify-between gap-3 border-b border-[#eee9e1] p-4 sm:p-7">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#b66a4b] sm:text-xs">
                Promotion Setup
              </p>

              <h2 className="mt-2 text-xl font-semibold text-[#20201f] sm:text-2xl">
                {editingId ? "Edit Coupon" : "Create New Coupon"}
              </h2>

              <p className="mt-2 text-xs text-[#77736d] sm:text-sm">
                Configure discount, usage and validity settings.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f7f4ef] text-[#77736d] transition hover:text-[#b66a4b] sm:h-10 sm:w-10"
                title="Cancel editing"
              >
                <X size={19} />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

              <div>
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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

              <div className="flex items-center sm:col-span-2 lg:col-span-1">
                <label className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[#e7e0d6] bg-[#f7f4ef] px-4 py-4">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    className="h-4 w-4 accent-[#b66a4b]"
                  />
                  <span className="text-sm font-medium text-[#353330]">
                    Activate this coupon
                  </span>
                </label>
              </div>
            </div>

            {/* Coupon Preview */}
            <div className="mt-6 rounded-xl border border-dashed border-[#d9c8b7] bg-[#faf7f2] p-4 sm:mt-7 sm:p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#b66a4b] sm:text-xs">
                Coupon Preview
              </p>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="break-all text-lg font-bold tracking-wider text-[#20201f]">
                    {form.code.trim().toUpperCase() || "YOURCODE"}
                  </p>
                  <p className="mt-1 text-sm text-[#77736d]">
                    {form.discount_value
                      ? form.discount_type === "percentage"
                        ? `${form.discount_value}% discount`
                        : `₹${form.discount_value} discount`
                      : "Your discount offer"}
                  </p>
                </div>

                <div className="text-xs text-[#77736d] sm:text-sm">
                  Minimum order: ₹{form.min_order_amount || "0"}
                </div>
              </div>
            </div>

            {/* Form Buttons */}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:mt-7 sm:flex-row">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full rounded-full border border-[#ded7cd] px-7 py-3.5 text-sm font-medium text-[#77736d] transition hover:bg-[#f7f4ef] sm:w-auto"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#20201f] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-[#b66a4b] disabled:opacity-50 sm:w-auto"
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
        <section className="mt-9 sm:mt-12">
          <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#b66a4b] sm:text-xs">
                Promotions
              </p>

              <h2 className="mt-2 text-xl font-semibold text-[#20201f] sm:text-2xl">
                All Coupons
              </h2>

              <p className="mt-2 text-xs text-[#77736d] sm:text-sm">
                View and manage your discount campaigns.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <div className="relative min-w-0 flex-1 sm:w-52">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999188]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search coupon..."
                  className={`${inputClass} pl-10`}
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

          <div className="overflow-hidden rounded-2xl border border-[#e7e0d6] bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-[#eee9e1] p-4 sm:p-6">
              <h3 className="text-sm font-semibold text-[#20201f] sm:text-base">
                Coupon Directory
              </h3>

              <span className="shrink-0 rounded-full bg-[#f7f4ef] px-3 py-1.5 text-[10px] text-[#77736d] sm:text-xs">
                {filteredCoupons.length} Results
              </span>
            </div>

            {loading ? (
              <div className="py-16 text-center">
                <RefreshCw
                  size={26}
                  className="mx-auto animate-spin text-[#b66a4b]"
                />
                <p className="mt-4 text-sm text-[#77736d]">
                  Loading coupons...
                </p>
              </div>
            ) : error ? (
              <div className="px-5 py-16 text-center">
                <XCircle size={30} className="mx-auto text-red-500" />
                <p className="mt-3 text-sm text-[#77736d]">{error}</p>
                <button
                  onClick={fetchCoupons}
                  className="mt-5 rounded-full bg-[#20201f] px-6 py-3 text-sm text-white hover:bg-[#b66a4b]"
                >
                  Try Again
                </button>
              </div>
            ) : filteredCoupons.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f7f4ef]">
                  <Tag size={25} className="text-[#b66a4b]" />
                </div>

                <h3 className="mt-4 font-semibold text-[#20201f]">
                  No coupons found
                </h3>

                <p className="mt-2 text-xs text-[#77736d] sm:text-sm">
                  {search || statusFilter !== "All"
                    ? "Try changing your search or filter."
                    : "Create your first coupon to start offering discounts."}
                </p>
              </div>
            ) : (
              <>
                {/* Mobile Coupon Cards */}
                <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:gap-4 sm:p-4 lg:hidden">
                  {filteredCoupons.map((coupon) => {
                    const status = getCouponStatus(coupon);

                    return (
                      <div
                        key={coupon.id}
                        className="min-w-0 overflow-hidden rounded-xl border border-[#eee9e1] bg-white"
                      >
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3e9df]">
                                <TicketPercent size={19} className="text-[#b66a4b]" />
                              </div>

                              <div className="min-w-0">
                                <p className="break-all text-sm font-bold tracking-wide text-[#20201f]">
                                  {coupon.code}
                                </p>

                                <button
                                  onClick={() => copyCode(coupon.code)}
                                  className="mt-1 inline-flex items-center gap-1 text-xs text-[#b66a4b] hover:text-[#20201f]"
                                  title="Copy coupon code"
                                >
                                  <Copy size={11} />
                                  Copy code
                                </button>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium ${status.style}`}
                            >
                              {status.label}
                            </span>
                          </div>

                          <div className="mt-4 rounded-xl bg-[#faf7f2] p-3">
                            <p className="text-[10px] font-medium uppercase tracking-wider text-[#999188]">
                              Discount
                            </p>

                            <p className="mt-1 text-xl font-bold text-[#20201f]">
                              {coupon.discount_type === "percentage"
                                ? `${coupon.discount_value}%`
                                : `₹${coupon.discount_value}`}
                            </p>

                            {coupon.max_discount && (
                              <p className="mt-1 text-xs text-[#77736d]">
                                Maximum discount ₹{coupon.max_discount}
                              </p>
                            )}
                          </div>

                          <div className="mt-4 grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-[10px] uppercase tracking-wide text-[#999188]">
                                Min. Order
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#20201f]">
                                ₹{coupon.min_order_amount}
                              </p>
                            </div>

                            <div>
                              <p className="text-[10px] uppercase tracking-wide text-[#999188]">
                                Usage
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#20201f]">
                                {coupon.used_count} / {coupon.usage_limit ?? "∞"}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 border-t border-[#eee9e1] pt-3">
                            <p className="mb-2 flex items-center gap-2 text-xs font-medium text-[#77736d]">
                              <CalendarDays size={14} />
                              Validity
                            </p>

                            <div className="flex flex-wrap items-center gap-1 text-xs text-[#77736d]">
                              <span>{formatDate(coupon.valid_from)}</span>
                              <span>to</span>
                              <span>{formatDate(coupon.valid_until)}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={updatingId === coupon.id}
                            onClick={() => toggleStatus(coupon)}
                            className="mt-4 w-full rounded-lg border border-[#e7e0d6] px-3 py-2.5 text-xs font-semibold text-[#b66a4b] transition hover:bg-[#faf7f2] disabled:opacity-50"
                          >
                            {updatingId === coupon.id
                              ? "Updating..."
                              : coupon.is_active
                              ? "Deactivate Coupon"
                              : "Activate Coupon"}
                          </button>
                        </div>

                        <div className="flex gap-2 border-t border-[#eee9e1] bg-[#faf8f4] p-3">
                          <button
                            type="button"
                            onClick={() => handleEdit(coupon)}
                            className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#e8effa] px-3 text-xs font-medium text-[#426b9e] transition hover:bg-[#dce8f8]"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(coupon.id)}
                            className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#f9e8e6] px-3 text-xs font-medium text-[#b34e43] transition hover:bg-[#f4d9d5]"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[950px] text-left">
                    <thead>
                      <tr className="bg-[#faf8f4] text-xs uppercase tracking-wider text-[#77736d]">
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
                            className="border-t border-[#eee9e1] transition-colors hover:bg-[#faf8f4]"
                          >
                            <td className="px-5 py-5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3e9df]">
                                  <TicketPercent size={19} className="text-[#b66a4b]" />
                                </div>

                                <div>
                                  <p className="text-sm font-bold tracking-wide text-[#20201f]">
                                    {coupon.code}
                                  </p>
                                  <button
                                    onClick={() => copyCode(coupon.code)}
                                    className="mt-1 flex items-center gap-1 text-xs text-[#b66a4b] hover:text-[#20201f]"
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
                                <p className="mt-1 text-xs text-[#999188]">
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
                              <p className="mt-1 text-xs text-[#999188]">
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
                                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${status.style}`}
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
                                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f3f0eb] text-[#77736d] transition hover:bg-[#e8effa] hover:text-[#426b9e]"
                                  title="Edit coupon"
                                >
                                  <Pencil size={16} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDelete(coupon.id)}
                                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f3f0eb] text-[#b34e43] transition hover:bg-[#f9e8e6]"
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
              </>
            )}
          </div>
        </section>

        {/* Footer */}
        <div className="mt-10 flex flex-col gap-2 border-t border-[#ded7cd] pt-5 text-[10px] text-[#999188] sm:mt-14 sm:flex-row sm:justify-between sm:gap-3 sm:pt-6 sm:text-xs">
          <p>ShopEase Coupon Administration</p>
          <p>Smart offers. Better shopping experiences.</p>
        </div>
      </div>
    </div>
  );
}

export default CouponManagement;
