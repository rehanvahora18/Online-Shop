
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  CalendarDays,
  RotateCcw,
  RefreshCw,
  SlidersHorizontal,
  X,
  Image as ImageIcon,
  User,
  FileText,
} from "lucide-react";
import Swal from "sweetalert2";
import API from "../../api/axios";
import { showError, showSuccess } from "../../utils/notify";

const statuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function getStatusStyle(status) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Processing: "bg-blue-50 text-blue-700 border-blue-200",
    Shipped: "bg-violet-50 text-violet-700 border-violet-200",
    Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
}

function getReturnStatusStyle(status) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
  };

  return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
}

function getDateRange(dateFilter) {
  const today = new Date();
  const start = new Date(today);
  const end = new Date(today);

  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);

  if (dateFilter === "Today") return { start, end };

  if (dateFilter === "This Week") {
    const day = start.getDay();
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
    return { start, end };
  }

  if (dateFilter === "Last Week") {
    const day = start.getDay();
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1) - 7);
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  if (dateFilter === "This Month") {
    start.setDate(1);
    return { start, end };
  }

  if (dateFilter === "Last Month") {
    start.setDate(1);
    start.setMonth(start.getMonth() - 1);
    end.setDate(0);
    return { start, end };
  }

  return null;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(price) {
  return `₹${Number(price || 0).toFixed(2)}`;
}

function OrderProducts({ order, onImageClick }) {
  if (!order.items?.length) {
    return (
      <p className="text-sm text-[#999188]">No product details</p>
    );
  }

  return (
    <div className="space-y-3">
      {order.items.map((item, index) => (
        <div
          key={item.id || index}
          className="flex items-center gap-3 min-w-0"
        >
          {item.product_image ? (
            <button
              type="button"
              onClick={() =>
                onImageClick({
                  src: item.product_image,
                  name: item.product_name,
                })
              }
              className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl overflow-hidden border border-[#e7e0d6] bg-white"
              title="View product image"
            >
              <img
                src={item.product_image}
                alt={item.product_name || "Product"}
                className="w-full h-full object-cover"
              />
            </button>
          ) : (
            <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl border border-[#e7e0d6] bg-[#f7f4ef] flex items-center justify-center">
              <ImageIcon size={19} className="text-[#b5aaa0]" />
            </div>
          )}

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#20201f] break-words">
              {item.product_name || "Product"}
            </p>
            <p className="text-xs text-[#77736d] mt-1">
              {formatPrice(item.price)} × {item.quantity}
            </p>
            <p className="text-xs font-medium text-[#b66a4b] mt-1">
              Subtotal:{" "}
              {formatPrice(Number(item.price) * Number(item.quantity))}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function OrderStatusSelect({ order, updatingId, updateStatus }) {
  return (
    <div>
      <select
        value={order.status}
        disabled={
          updatingId === order.id || order.status === "Cancelled"
        }
        onChange={(e) => updateStatus(order.id, e.target.value)}
        className="w-full sm:w-auto max-w-full border border-[#e7e0d6] rounded-lg px-3 py-2.5 text-xs bg-white text-[#20201f] outline-none focus:border-[#b66a4b] disabled:opacity-50"
      >
        {statuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      {updatingId === order.id && (
        <p className="text-[10px] text-[#b66a4b] mt-1">
          Updating...
        </p>
      )}
    </div>
  );
}

function OrderCard({ order, updatingId, updateStatus, onImageClick }) {
  return (
    <article className="border border-[#e7e0d6] rounded-2xl p-4 sm:p-5 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-[#999188]">Order ID</p>
          <h3 className="font-semibold text-[#20201f] mt-1">
            #ORD-{order.id}
          </h3>
        </div>

        <span
          className={`inline-flex px-3 py-1.5 rounded-full border text-xs font-medium ${getStatusStyle(
            order.status
          )}`}
        >
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
        <div className="min-w-0">
          <p className="text-xs text-[#999188]">Customer</p>
          <p className="text-sm font-semibold text-[#20201f] mt-1 break-words">
            {order.full_name}
          </p>
          <p className="text-xs text-[#77736d] mt-1 break-all">
            {order.email}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#999188]">Order Date</p>
          <p className="text-sm text-[#20201f] mt-1 flex items-center gap-2">
            <CalendarDays size={14} className="text-[#b66a4b]" />
            {formatDate(order.created_at)}
          </p>
        </div>
      </div>

      <div className="border-t border-[#eee9e1] mt-4 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#999188] mb-3">
          Purchased Products
        </p>
        <OrderProducts order={order} onImageClick={onImageClick} />
      </div>

      <div className="border-t border-[#eee9e1] mt-4 pt-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#999188]">Order Total</p>
          <p className="text-lg font-semibold text-[#20201f] mt-1">
            {formatPrice(order.total_amount)}
          </p>
        </div>

        <div className="w-[48%] max-w-[190px]">
          <p className="text-xs text-[#999188] mb-2">Update Status</p>
          <OrderStatusSelect
            order={order}
            updatingId={updatingId}
            updateStatus={updateStatus}
          />
        </div>
      </div>
    </article>
  );
}

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);

  const [activeTab, setActiveTab] = useState("orders");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [returnLoading, setReturnLoading] = useState(true);
  const [error, setError] = useState("");
  const [returnError, setReturnError] = useState("");

  const [updatingId, setUpdatingId] = useState(null);
  const [reviewingId, setReviewingId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  async function fetchOrders() {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("orders/");
      setOrders(response.data);
    } catch (error) {
      console.error("Error loading orders:", error);

      setError(
        error.response?.status === 403
          ? "You do not have permission to view orders."
          : "Unable to load orders. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function fetchReturnRequests() {
    try {
      setReturnLoading(true);
      setReturnError("");

      const response = await API.get("return-requests/");
      setReturnRequests(response.data);
    } catch (error) {
      console.error("Error loading return requests:", error);

      setReturnError(
        error.response?.status === 403
          ? "You do not have permission to view return requests."
          : "Unable to load return requests."
      );
    } finally {
      setReturnLoading(false);
    }
  }

  async function refreshAll() {
    await Promise.all([fetchOrders(), fetchReturnRequests()]);
  }

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function updateStatus(orderId, newStatus) {
    const previousOrder = orders.find((order) => order.id === orderId);

    if (!previousOrder || previousOrder.status === newStatus) return;

    try {
      setUpdatingId(orderId);

      await API.patch(`orders/${orderId}/`, {
        status: newStatus,
      });

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      showSuccess("Order status updated successfully.");
    } catch (error) {
      console.error("Error updating order:", error);

      showError(
        error.response?.data?.detail ||
          "Unable to update order status. Please try again."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function reviewReturnRequest(request, decision) {
    const isApprove = decision === "approve";

    const result = await Swal.fire({
      title: isApprove
        ? "Approve Return Request?"
        : "Reject Return Request?",
      text: isApprove
        ? "You are approving this customer's return request."
        : "You are rejecting this customer's return request.",
      input: "textarea",
      inputLabel: "Admin Note (Optional)",
      inputPlaceholder: "Write a note for the customer...",
      inputAttributes: {
        maxlength: 1000,
      },
      showCancelButton: true,
      confirmButtonText: isApprove
        ? "Approve Return"
        : "Reject Return",
      cancelButtonText: "Cancel",
      confirmButtonColor: isApprove ? "#16834A" : "#B42318",
      cancelButtonColor: "#77736D",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      setReviewingId(request.id);

      await API.post(
        `return-requests/${request.id}/${decision}/`,
        {
          admin_note: result.value || "",
        }
      );

      showSuccess(
        isApprove
          ? "Return request approved successfully."
          : "Return request rejected successfully."
      );

      await refreshAll();
    } catch (error) {
      console.error("Error reviewing return request:", error);

      showError(
        error.response?.data?.detail ||
          "Unable to update return request. Please try again."
      );
    } finally {
      setReviewingId(null);
    }
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        order.full_name?.toLowerCase().includes(searchValue) ||
        order.email?.toLowerCase().includes(searchValue) ||
        String(order.id).includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      const orderDate = new Date(order.created_at);
      let matchesDate = true;

      if (dateFilter === "Custom") {
        if (startDate) {
          matchesDate =
            matchesDate &&
            orderDate >= new Date(`${startDate}T00:00:00`);
        }

        if (endDate) {
          matchesDate =
            matchesDate &&
            orderDate <= new Date(`${endDate}T23:59:59.999`);
        }
      } else if (dateFilter !== "All") {
        const range = getDateRange(dateFilter);

        if (range) {
          matchesDate =
            orderDate >= range.start && orderDate <= range.end;
        }
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [
    orders,
    search,
    statusFilter,
    dateFilter,
    startDate,
    endDate,
  ]);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "Pending").length,
      shipped: orders.filter((order) => order.status === "Shipped").length,
      delivered: orders.filter((order) => order.status === "Delivered").length,
    };
  }, [orders]);

  const pendingReturns = returnRequests.filter(
    (request) => request.status === "Pending"
  ).length;

  function clearFilters() {
    setSearch("");
    setStatusFilter("All");
    setDateFilter("All");
    setStartDate("");
    setEndDate("");
  }

  const hasFilters =
    search ||
    statusFilter !== "All" ||
    dateFilter !== "All" ||
    startDate ||
    endDate;

  const inputClass =
    "w-full min-w-0 rounded-xl border border-[#e7e0d6] bg-white px-4 py-3 text-sm text-[#20201f] outline-none transition-all focus:border-[#b66a4b] focus:ring-2 focus:ring-[#b66a4b]/10";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f7f4ef]">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-7 sm:py-10 md:py-14">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[#b66a4b] mb-3 sm:mb-4">
              <ShoppingBag size={15} />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[2px] sm:tracking-[3px]">
                Store Administration
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#20201f]">
              Orders<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="text-[#77736d] mt-2 sm:mt-3 text-sm sm:text-base">
              Monitor, manage and track customer orders.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshAll}
            disabled={loading || returnLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[#ded7cd] bg-white px-5 py-3 rounded-full text-sm font-medium text-[#20201f] hover:border-[#b66a4b] hover:text-[#b66a4b] transition disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading || returnLoading ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mt-7 sm:mt-10">
          {[
            {
              label: "Total Orders",
              value: stats.total,
              icon: ShoppingBag,
              iconBg: "bg-[#f3e9df]",
              iconColor: "text-[#b66a4b]",
            },
            {
              label: "Pending Orders",
              value: stats.pending,
              icon: Clock,
              iconBg: "bg-amber-50",
              iconColor: "text-amber-600",
            },
            {
              label: "Shipped Orders",
              value: stats.shipped,
              icon: Truck,
              iconBg: "bg-violet-50",
              iconColor: "text-violet-600",
            },
            {
              label: "Delivered Orders",
              value: stats.delivered,
              icon: CheckCircle2,
              iconBg: "bg-emerald-50",
              iconColor: "text-emerald-600",
            },
            {
              label: "Pending Returns",
              value: pendingReturns,
              icon: RotateCcw,
              iconBg: "bg-orange-50",
              iconColor: "text-orange-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-white border border-[#e7e0d6] rounded-2xl p-4 sm:p-5 lg:p-6 min-w-0"
              >
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${item.iconBg} flex items-center justify-center`}
                >
                  <Icon size={18} className={item.iconColor} />
                </div>

                <p className="text-xs sm:text-sm text-[#77736d] mt-4 sm:mt-5">
                  {item.label}
                </p>

                <h2 className="text-2xl sm:text-3xl font-semibold text-[#20201f] mt-1">
                  {item.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="mt-7 sm:mt-10 bg-white border border-[#e7e0d6] rounded-2xl p-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`flex items-center justify-center gap-2 px-3 sm:px-5 py-3 sm:py-4 rounded-xl text-sm font-semibold transition ${
              activeTab === "orders"
                ? "bg-[#20201f] text-white shadow-sm"
                : "text-[#77736d] hover:bg-[#f7f4ef]"
            }`}
          >
            <ShoppingBag size={17} />
            All Orders
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === "orders"
                  ? "bg-white/15 text-white"
                  : "bg-[#f3e9df] text-[#b66a4b]"
              }`}
            >
              {orders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("returns")}
            className={`flex items-center justify-center gap-2 px-3 sm:px-5 py-3 sm:py-4 rounded-xl text-sm font-semibold transition ${
              activeTab === "returns"
                ? "bg-[#20201f] text-white shadow-sm"
                : "text-[#77736d] hover:bg-[#f7f4ef]"
            }`}
          >
            <RotateCcw size={17} />
            Return Requests
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === "returns"
                  ? "bg-white/15 text-white"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {pendingReturns} Pending
            </span>
          </button>
        </div>

        {/* ALL ORDERS TAB */}
        {activeTab === "orders" && (
          <>
            {/* Filters */}
            <section className="mt-6 sm:mt-8 bg-white border border-[#e7e0d6] rounded-2xl overflow-hidden">
              <div className="p-4 sm:p-6 lg:p-7 border-b border-[#eee9e1]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f3e9df] flex items-center justify-center shrink-0">
                    <SlidersHorizontal size={19} className="text-[#b66a4b]" />
                  </div>

                  <div>
                    <h2 className="font-semibold text-[#20201f]">
                      Find Orders
                    </h2>
                    <p className="text-xs text-[#999188] mt-1">
                      Search and filter your order records.
                    </p>
                  </div>
                </div>

                <div className="relative mt-5 sm:mt-6">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999188]"
                  />

                  <input
                    type="text"
                    placeholder="Search customer, email or order ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 sm:mt-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#77736d] mb-2">
                      Order Status
                    </label>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className={inputClass}
                    >
                      <option value="All">All Statuses</option>
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#77736d] mb-2">
                      Order Date
                    </label>

                    <select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className={inputClass}
                    >
                      <option value="All">All Dates</option>
                      <option value="Today">Today</option>
                      <option value="This Week">This Week</option>
                      <option value="Last Week">Last Week</option>
                      <option value="This Month">This Month</option>
                      <option value="Last Month">Last Month</option>
                      <option value="Custom">Custom Range</option>
                    </select>
                  </div>

                  {dateFilter === "Custom" && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#77736d] mb-2">
                          From Date
                        </label>
                        <input
                          type="date"
                          value={startDate}
                          max={endDate || undefined}
                          onChange={(e) => setStartDate(e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#77736d] mb-2">
                          To Date
                        </label>
                        <input
                          type="date"
                          value={endDate}
                          min={startDate || undefined}
                          onChange={(e) => setEndDate(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-5">
                  <p className="text-sm text-[#77736d]">
                    Showing{" "}
                    <span className="font-semibold text-[#20201f]">
                      {filteredOrders.length}
                    </span>{" "}
                    of {orders.length} orders
                  </p>

                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#b66a4b] hover:text-[#20201f] transition"
                    >
                      <RotateCcw size={15} />
                      Clear All Filters
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Orders List */}
            <section className="mt-6 sm:mt-8 bg-white border border-[#e7e0d6] rounded-2xl overflow-hidden">
              <div className="p-4 sm:p-6 lg:p-7 border-b border-[#eee9e1]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                      Order Directory
                    </p>
                    <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f] mt-2">
                      All Orders
                    </h2>
                  </div>

                  <span className="text-xs text-[#77736d] bg-[#f7f4ef] px-3 py-2 rounded-full shrink-0">
                    {filteredOrders.length} Results
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="py-20 text-center">
                  <RefreshCw
                    size={27}
                    className="mx-auto text-[#b66a4b] animate-spin"
                  />
                  <p className="text-sm text-[#77736d] mt-4">
                    Loading orders...
                  </p>
                </div>
              ) : error ? (
                <div className="py-16 px-5 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto">
                    <XCircle size={25} className="text-red-500" />
                  </div>
                  <h3 className="font-semibold text-[#20201f] mt-4">
                    Unable to load orders
                  </h3>
                  <p className="text-sm text-[#77736d] mt-2">{error}</p>
                  <button
                    type="button"
                    onClick={fetchOrders}
                    className="mt-5 px-6 py-3 bg-[#20201f] text-white rounded-full text-sm hover:bg-[#b66a4b] transition"
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="py-16 px-5 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#f7f4ef] flex items-center justify-center mx-auto">
                    <Package size={26} className="text-[#b66a4b]" />
                  </div>
                  <h3 className="font-semibold text-[#20201f] mt-4">
                    No orders found
                  </h3>
                  <p className="text-sm text-[#77736d] mt-2">
                    {hasFilters
                      ? "Try changing your search or filter settings."
                      : "Customer orders will appear here."}
                  </p>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-5 text-sm font-semibold text-[#b66a4b] hover:text-[#20201f]"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Mobile Order Cards */}
                  <div className="grid grid-cols-1 md:hidden gap-3 p-3 sm:p-4">
                    {filteredOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        updatingId={updatingId}
                        updateStatus={updateStatus}
                        onImageClick={setSelectedImage}
                      />
                    ))}
                  </div>

                  {/* Desktop Orders Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left min-w-[1150px]">
                      <thead>
                        <tr className="bg-[#faf8f4] text-[#77736d] text-xs uppercase tracking-wider">
                          <th className="px-5 py-5 font-semibold">Order ID</th>
                          <th className="px-5 py-5 font-semibold">Customer</th>
                          <th className="px-5 py-5 font-semibold">Date</th>
                          <th className="px-5 py-5 font-semibold">Purchased Products</th>
                          <th className="px-5 py-5 font-semibold">Total</th>
                          <th className="px-5 py-5 font-semibold">Status</th>
                          <th className="px-5 py-5 font-semibold">Update Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredOrders.map((order) => (
                          <tr
                            key={order.id}
                            className="border-t border-[#eee9e1] hover:bg-[#faf8f4] transition-colors"
                          >
                            <td className="px-5 py-5">
                              <span className="font-semibold text-sm text-[#20201f]">
                                #ORD-{order.id}
                              </span>
                            </td>

                            <td className="px-5 py-5">
                              <p className="font-semibold text-sm text-[#20201f]">
                                {order.full_name}
                              </p>
                              <p className="text-xs text-[#999188] mt-1 break-all max-w-[180px]">
                                {order.email}
                              </p>
                            </td>

                            <td className="px-5 py-5">
                              <div className="flex items-center gap-2 text-sm text-[#77736d]">
                                <CalendarDays size={15} />
                                {formatDate(order.created_at)}
                              </div>
                            </td>

                            <td className="px-5 py-5 min-w-[280px]">
                              <OrderProducts
                                order={order}
                                onImageClick={setSelectedImage}
                              />
                            </td>

                            <td className="px-5 py-5">
                              <span className="font-semibold text-sm text-[#20201f]">
                                {formatPrice(order.total_amount)}
                              </span>
                            </td>

                            <td className="px-5 py-5">
                              <span
                                className={`inline-flex px-3 py-1.5 rounded-full border text-xs font-medium ${getStatusStyle(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                            </td>

                            <td className="px-5 py-5">
                              <OrderStatusSelect
                                order={order}
                                updatingId={updatingId}
                                updateStatus={updateStatus}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          </>
        )}

        {/* RETURN REQUESTS TAB */}
        {activeTab === "returns" && (
          <section className="mt-6 sm:mt-8 bg-white border border-[#e7e0d6] rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-6 lg:p-7 border-b border-[#eee9e1]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                    Customer Service
                  </p>

                  <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f] mt-2">
                    Return Requests
                  </h2>

                  <p className="text-sm text-[#999188] mt-2">
                    Review and manage customer return requests.
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-3 py-2 rounded-full font-semibold">
                    {pendingReturns} Pending
                  </span>

                  <button
                    type="button"
                    onClick={fetchReturnRequests}
                    disabled={returnLoading}
                    className="w-10 h-10 rounded-full border border-[#e7e0d6] flex items-center justify-center text-[#77736d] hover:text-[#b66a4b] hover:border-[#b66a4b] transition disabled:opacity-50"
                    title="Refresh return requests"
                  >
                    <RefreshCw
                      size={16}
                      className={returnLoading ? "animate-spin" : ""}
                    />
                  </button>
                </div>
              </div>
            </div>

            {returnLoading ? (
              <div className="py-16 text-center">
                <RefreshCw
                  size={26}
                  className="mx-auto text-[#b66a4b] animate-spin"
                />
                <p className="text-sm text-[#77736d] mt-4">
                  Loading return requests...
                </p>
              </div>
            ) : returnError ? (
              <div className="py-14 px-5 text-center">
                <XCircle size={28} className="mx-auto text-red-500" />
                <p className="text-sm text-[#77736d] mt-4">{returnError}</p>
                <button
                  type="button"
                  onClick={fetchReturnRequests}
                  className="mt-5 px-6 py-3 bg-[#20201f] text-white rounded-full text-sm hover:bg-[#b66a4b] transition"
                >
                  Try Again
                </button>
              </div>
            ) : returnRequests.length === 0 ? (
              <div className="py-16 px-5 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#f7f4ef] flex items-center justify-center mx-auto">
                  <RotateCcw size={26} className="text-[#b66a4b]" />
                </div>

                <h3 className="font-semibold text-[#20201f] mt-4">
                  No return requests yet
                </h3>

                <p className="text-sm text-[#77736d] mt-2">
                  Customer return requests will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#eee9e1]">
                {returnRequests.map((request) => {
                  const relatedOrder = orders.find(
                    (order) =>
                      String(order.id) === String(request.order)
                  );

                  const isPending = request.status === "Pending";

                  return (
                    <div
                      key={request.id}
                      className="p-4 sm:p-6 lg:p-7 hover:bg-[#fcfbf9] transition-colors"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-semibold text-[#20201f]">
                              Return #{request.id}
                            </span>

                            <span
                              className={`inline-flex px-3 py-1.5 rounded-full border text-xs font-semibold ${getReturnStatusStyle(
                                request.status
                              )}`}
                            >
                              {request.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-[#f3e9df] flex items-center justify-center shrink-0">
                                <User size={17} className="text-[#b66a4b]" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] uppercase tracking-wider text-[#999188] font-semibold">
                                  Customer
                                </p>
                                <p className="text-sm font-semibold text-[#20201f] mt-1 break-words">
                                  {relatedOrder?.full_name || "Customer"}
                                </p>
                                <p className="text-xs text-[#999188] mt-1 break-all">
                                  {relatedOrder?.email || ""}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-xl bg-[#f3e9df] flex items-center justify-center shrink-0">
                                <ShoppingBag size={17} className="text-[#b66a4b]" />
                              </div>

                              <div>
                                <p className="text-[10px] uppercase tracking-wider text-[#999188] font-semibold">
                                  Order Number
                                </p>
                                <p className="text-sm font-semibold text-[#20201f] mt-1">
                                  #ORD-{request.order}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-xl bg-[#f3e9df] flex items-center justify-center shrink-0">
                                <CalendarDays size={17} className="text-[#b66a4b]" />
                              </div>

                              <div>
                                <p className="text-[10px] uppercase tracking-wider text-[#999188] font-semibold">
                                  Request Date
                                </p>
                                <p className="text-sm font-medium text-[#20201f] mt-1">
                                  {formatDate(request.created_at)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-5 sm:mt-6 bg-[#f7f4ef] rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <FileText size={16} className="text-[#b66a4b]" />
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#77736d]">
                                Customer's Return Reason
                              </p>
                            </div>

                            <p className="text-sm text-[#20201f] leading-6 whitespace-pre-wrap break-words">
                              {request.reason}
                            </p>
                          </div>

                          {request.admin_note && (
                            <div className="mt-4 border border-[#e7e0d6] rounded-xl p-4">
                              <p className="text-xs font-semibold text-[#b66a4b] mb-2">
                                Admin Note
                              </p>
                              <p className="text-sm text-[#77736d] leading-6 whitespace-pre-wrap break-words">
                                {request.admin_note}
                              </p>
                            </div>
                          )}

                          {relatedOrder && (
                            <p className="text-xs text-[#999188] mt-4">
                              Order Total:{" "}
                              {formatPrice(relatedOrder.total_amount)}
                            </p>
                          )}
                        </div>

                        {isPending ? (
                          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 lg:w-44 shrink-0">
                            <button
                              type="button"
                              disabled={reviewingId === request.id}
                              onClick={() =>
                                reviewReturnRequest(request, "approve")
                              }
                              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-full text-xs font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
                            >
                              <CheckCircle2 size={16} />
                              {reviewingId === request.id
                                ? "Please wait..."
                                : "Approve Return"}
                            </button>

                            <button
                              type="button"
                              disabled={reviewingId === request.id}
                              onClick={() =>
                                reviewReturnRequest(request, "reject")
                              }
                              className="w-full inline-flex items-center justify-center gap-2 border border-red-200 text-red-600 px-5 py-3 rounded-full text-xs font-semibold hover:bg-red-50 transition disabled:opacity-50"
                            >
                              <XCircle size={16} />
                              Reject Return
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs text-[#999188] bg-[#f7f4ef] px-4 py-3 rounded-xl shrink-0">
                            Request Reviewed
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Fullscreen Product Image Preview */}
        {selectedImage && (
          <div
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition"
              aria-label="Close image preview"
            >
              <X size={25} />
            </button>

            <div
              className="max-w-5xl max-h-[90vh] w-full flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selectedImage.src}
                alt={selectedImage.name}
                className="max-w-full max-h-[78vh] object-contain rounded-lg"
              />
              <p className="text-white text-sm font-medium text-center break-words">
                {selectedImage.name}
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-[#ded7cd] flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#999188]">
          <p>ShopEase Order Administration</p>
          <p>Every order, carefully managed.</p>
        </div>
      </div>
    </div>
  );
}
