
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ArrowRight,
  ArrowUpRight,
  ShoppingBag,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Truck,
  XCircle,
  RefreshCw,
  ShieldCheck,
  RotateCcw,
  MapPin,
  Download,
} from "lucide-react";
import Swal from "sweetalert2";
import API from "../api/axios";
import jsPDF from "jspdf";
import {
  showError,
  showSuccess,
  showConfirm,
} from "../utils/notify";

const trackingSteps = [
  { status: "Pending", label: "Order Placed", icon: ShoppingBag },
  { status: "Processing", label: "Processing", icon: Package },
  { status: "Shipped", label: "Shipped", icon: Truck },
  { status: "Delivered", label: "Delivered", icon: CheckCircle2 },
];


// Convert product image into a format that PDF can use
async function getImageData(imagePath) {
  if (!imagePath) return null;

  try {
    const backendOrigin = API.defaults.baseURL.replace(/\/api\/?$/, "");

    const imageUrl = /^https?:\/\//i.test(imagePath)
      ? imagePath
      : new URL(imagePath, backendOrigin).href;

    const response = await fetch(imageUrl);

    if (!response.ok) return null;

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    return await new Promise((resolve) => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0);

        URL.revokeObjectURL(objectUrl);

        resolve(canvas.toDataURL("image/jpeg", 0.9));
      };

      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(null);
      };

      image.src = objectUrl;
    });
  } catch (error) {
    console.error("Unable to load product image:", error);
    return null;
  }
}


// Generate and download invoice PDF
async function downloadInvoice(order) {
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 15;
  let y = 20;

  const qtyX = 137;
  const priceX = 166;
  const totalX = pageWidth - margin - 2;

  const addText = (text, x, positionY, options = {}) => {
    doc.text(String(text ?? ""), x, positionY, options);
  };

  const money = (value) =>
    `Rs. ${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const itemsSubtotal = (order.items || []).reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const subtotal =
    Number(order.subtotal_amount) > 0
      ? Number(order.subtotal_amount)
      : itemsSubtotal;

  const discount = Number(order.discount_amount || 0);

  const finalTotal =
    order.total_amount !== undefined && order.total_amount !== null
      ? Number(order.total_amount)
      : subtotal - discount;

  // Invoice Header
  doc.setFillColor(32, 32, 31);
  doc.rect(0, 0, pageWidth, 43, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);

  addText("ShopEase", margin, 19);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  addText("ONLINE SHOPPING", margin, 27);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);

  addText("INVOICE", pageWidth - margin, 19, {
    align: "right",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  addText(`#ORD-${order.id}`, pageWidth - margin, 28, {
    align: "right",
  });

  // Customer Details
  y = 55;

  doc.setTextColor(32, 32, 31);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);

  addText("BILL TO", margin, y);
  addText("ORDER DETAILS", pageWidth / 2 + 5, y);

  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  const customerLines = [
    order.full_name,
    order.email,
    order.phone,
    order.address,
    [order.city, order.pincode].filter(Boolean).join(" - "),
  ].filter(Boolean);

  customerLines.forEach((line, index) => {
    addText(line, margin, y + index * 5);
  });

  addText(
    `Order Date: ${new Date(order.created_at).toLocaleDateString("en-IN")}`,
    pageWidth / 2 + 5,
    y
  );

  addText(
    `Status: ${order.status || "N/A"}`,
    pageWidth / 2 + 5,
    y + 5
  );

  if (order.coupon_code) {
    addText(
      `Coupon: ${order.coupon_code}`,
      pageWidth / 2 + 5,
      y + 10
    );
  }

  y += Math.max(customerLines.length * 5, 16) + 12;

  // Products Table Header
  function drawTableHeader() {
    doc.setFillColor(243, 240, 235);

    doc.rect(
      margin,
      y - 6,
      pageWidth - margin * 2,
      11,
      "F"
    );

    doc.setTextColor(32, 32, 31);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);

    addText("PRODUCT", margin + 2, y + 1);

    addText("QTY", qtyX, y + 1, {
      align: "center",
    });

    addText("PRICE", priceX, y + 1, {
      align: "right",
    });

    addText("TOTAL", totalX, y + 1, {
      align: "right",
    });

    y += 13;
    doc.setFont("helvetica", "normal");
  }

  drawTableHeader();

  // Products with Photos
  for (const item of order.items || []) {
    const productName = doc.splitTextToSize(
      item.product_name || "Product",
      85
    );

    const rowHeight = Math.max(17, productName.length * 4 + 8);

    if (y + rowHeight > pageHeight - 45) {
      doc.addPage();
      y = 20;
      drawTableHeader();
    }

    const imageData = await getImageData(item.product_image);

    if (imageData) {
      try {
        const format = imageData.startsWith("data:image/png")
          ? "PNG"
          : "JPEG";

        doc.addImage(
          imageData,
          format,
          margin + 1,
          y - 5,
          15,
          15
        );
      } catch (error) {
        console.warn("Could not add product image:", error);
      }
    } else {
      doc.setDrawColor(220, 214, 204);
      doc.rect(margin + 1, y - 5, 15, 15);

      doc.setFontSize(6);
      addText("No image", margin + 2, y + 4);
    }

    doc.setTextColor(32, 32, 31);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    addText(productName, margin + 20, y + 1);

    addText(item.quantity, qtyX, y + 1, {
      align: "center",
    });

    addText(money(item.price), priceX, y + 1, {
      align: "right",
    });

    const itemTotal =
      Number(item.price || 0) * Number(item.quantity || 0);

    addText(money(itemTotal), totalX, y + 1, {
      align: "right",
    });

    y += rowHeight;

    doc.setDrawColor(235, 231, 224);

    doc.line(
      margin,
      y - 2,
      pageWidth - margin,
      y - 2
    );
  }

  // Price Summary
  y += 5;

  if (y > pageHeight - 45) {
    doc.addPage();
    y = 25;
  }

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(32, 32, 31);

  const summaryLabelX = totalX - 65;

  addText("Subtotal", summaryLabelX, y);

  addText(money(subtotal), totalX, y, {
    align: "right",
  });

  y += 7;

  if (discount > 0) {
    addText("Discount", summaryLabelX, y);

    addText(`- ${money(discount)}`, totalX, y, {
      align: "right",
    });

    y += 7;
  }

  doc.setDrawColor(32, 32, 31);

  doc.line(
    totalX - 70,
    y - 3,
    totalX,
    y - 3
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  addText("TOTAL", summaryLabelX, y + 5);

  addText(money(finalTotal), totalX, y + 5, {
    align: "right",
  });

  // Footer
  y += 20;

  if (y > pageHeight - 15) {
    doc.addPage();
    y = 25;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(120, 115, 109);

  addText(
    "Thank you for shopping with ShopEase!",
    pageWidth / 2,
    y,
    { align: "center" }
  );

  doc.save(`ShopEase-Invoice-ORD-${order.id}.pdf`);
}


function Myorders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  async function fetchOrders() {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("orders/");
      setOrders(response.data);
    } catch (error) {
      console.error("Error loading orders:", error);

      const message =
        error.response?.data?.detail ||
        "Unable to load your orders. Please try again.";

      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  function getStatusStyle(status) {
    const styles = {
      Pending: {
        color: "text-amber-700",
        background: "bg-amber-50",
        border: "border-amber-200",
        icon: Clock3,
      },
      Processing: {
        color: "text-blue-700",
        background: "bg-blue-50",
        border: "border-blue-200",
        icon: RefreshCw,
      },
      Shipped: {
        color: "text-violet-700",
        background: "bg-violet-50",
        border: "border-violet-200",
        icon: Truck,
      },
      Delivered: {
        color: "text-green-700",
        background: "bg-green-50",
        border: "border-green-200",
        icon: CheckCircle2,
      },
      Cancelled: {
        color: "text-red-700",
        background: "bg-red-50",
        border: "border-red-200",
        icon: XCircle,
      },
    };

    return styles[status] || {
      color: "text-[#77736D]",
      background: "bg-[#F3F0EB]",
      border: "border-[#E5DED5]",
      icon: Package,
    };
  }

  async function cancelOrder(orderId) {
    const confirmed = await showConfirm(
      "Cancel this order?",
      "Are you sure you want to cancel this order? This action cannot be undone.",
      "Yes, Cancel Order"
    );

    if (!confirmed) return;

    try {
      setActionLoading(orderId);

      const response = await API.post(
        `orders/${orderId}/cancel/`
      );

      showSuccess(
        response.data.message ||
        "Order cancelled successfully."
      );

      await fetchOrders();
    } catch (error) {
      console.error("Cancel order error:", error);

      showError(
        error.response?.data?.detail ||
        "Unable to cancel your order. Please try again."
      );
    } finally {
      setActionLoading(null);
    }
  }

  async function requestReturn(orderId) {
    const result = await Swal.fire({
      title: "Request a Return",
      text: "Please tell us why you want to return this order.",
      input: "textarea",
      inputPlaceholder: "Enter your return reason...",

      inputAttributes: {
        "aria-label": "Return reason",
        maxlength: 1000,
      },

      showCancelButton: true,
      confirmButtonText: "Submit Request",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#B66A4B",
      cancelButtonColor: "#77736D",
      reverseButtons: true,

      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return "Please enter a return reason.";
        }

        if (value.trim().length < 5) {
          return "Please provide at least 5 characters.";
        }
      },
    });

    if (!result.isConfirmed) return;

    try {
      setActionLoading(orderId);

      const response = await API.post(
        `orders/${orderId}/request-return/`,
        {
          reason: result.value.trim(),
        }
      );

      showSuccess(
        response.data.message ||
        "Return request submitted successfully."
      );

      await fetchOrders();
    } catch (error) {
      console.error("Return request error:", error);

      showError(
        error.response?.data?.detail ||
        error.response?.data?.reason?.[0] ||
        "Unable to submit return request."
      );
    } finally {
      setActionLoading(null);
    }
  }

  function getTrackingIndex(status) {
    return trackingSteps.findIndex(
      (step) => step.status === status
    );
  }

  const totalSpent = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (sum, order) => sum + Number(order.total_amount || 0),
      0
    );

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const activeOrders = orders.filter(
    (order) =>
      !["Delivered", "Cancelled"].includes(order.status)
  ).length;

  return (
    <div className="bg-[#F7F4EF] min-h-screen overflow-x-hidden">

      {/* Header */}
      <section className="bg-[#20201F] text-white px-4 sm:px-8 py-12 sm:py-20">
        <div className="max-w-7xl mx-auto">

          <p className="text-[#C58B70] text-xs font-semibold uppercase tracking-[3px] mb-4">
            Your Account
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">

            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight">
                My Orders<span className="text-[#C58B70]">.</span>
              </h1>

              <p className="text-white/55 mt-4 text-sm sm:text-base">
                Every order, every detail, all in one place.
              </p>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-3 !bg-white !text-[#20201F] px-6 py-4 rounded-full text-sm font-semibold hover:!bg-[#C58B70] hover:!text-white transition-all duration-300 w-full sm:w-auto"
            >
              Continue Shopping <ArrowUpRight size={17} />
            </Link>

          </div>
        </div>
      </section>


      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-14">

        {loading ? (

          <div className="py-28 text-center">
            <div className="w-12 h-12 border-4 border-[#E5DED5] border-t-[#B66A4B] rounded-full animate-spin mx-auto" />

            <p className="text-sm text-[#77736D] mt-5">
              Loading your orders...
            </p>
          </div>

        ) : error ? (

          <div className="bg-white border border-[#EAE5DD] rounded-2xl text-center py-16 sm:py-20 px-5">

            <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <Package size={28} />
            </div>

            <h2 className="text-2xl font-semibold mt-6">
              Something went wrong
            </h2>

            <p className="text-[#77736D] mt-3 text-sm">
              {error}
            </p>

            <button
              onClick={fetchOrders}
              className="mt-7 inline-flex items-center justify-center gap-2 bg-[#20201F] text-white px-7 py-3 rounded-full text-sm font-semibold hover:bg-[#B66A4B] transition-colors"
            >
              <RefreshCw size={15} /> Try Again
            </button>

          </div>

        ) : (

          <>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-10">

              <div className="bg-white border border-[#EAE5DD] rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[1.5px] text-[#99938A] font-semibold">
                    Total Orders
                  </p>
                  <ShoppingBag size={20} className="text-[#B66A4B]" />
                </div>

                <p className="text-3xl font-bold mt-4 text-[#20201F]">
                  {orders.length}
                </p>

                <p className="text-xs text-[#99938A] mt-2">
                  Orders placed so far
                </p>
              </div>


              <div className="bg-white border border-[#EAE5DD] rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[1.5px] text-[#99938A] font-semibold">
                    In Progress
                  </p>
                  <Truck size={20} className="text-[#B66A4B]" />
                </div>

                <p className="text-3xl font-bold mt-4 text-[#20201F]">
                  {activeOrders}
                </p>

                <p className="text-xs text-[#99938A] mt-2">
                  Orders being processed
                </p>
              </div>


              <div className="bg-white border border-[#EAE5DD] rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[1.5px] text-[#99938A] font-semibold">
                    Delivered
                  </p>
                  <CheckCircle2 size={20} className="text-green-700" />
                </div>

                <p className="text-3xl font-bold mt-4 text-[#20201F]">
                  {deliveredOrders}
                </p>

                <p className="text-xs text-[#99938A] mt-2">
                  Successfully delivered
                </p>
              </div>

            </div>


            {/* Orders Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 sm:mb-7">

              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-[#20201F]">
                  Order History
                </h2>

                <p className="text-sm text-[#99938A] mt-2">
                  Review your purchases and their latest status.
                </p>
              </div>

              <p className="text-xs text-[#77736D] bg-white border border-[#EAE5DD] rounded-full px-4 py-2">
                {orders.length} {orders.length === 1 ? "Order" : "Orders"}
              </p>

            </div>


            {orders.length === 0 ? (

              <div className="bg-white border border-[#EAE5DD] rounded-2xl text-center py-16 sm:py-24 px-5">

                <div className="w-20 h-20 rounded-full bg-[#F3F0EB] flex items-center justify-center mx-auto">
                  <Package size={34} strokeWidth={1.3} className="text-[#B66A4B]" />
                </div>

                <p className="text-xs uppercase tracking-[2px] text-[#B66A4B] font-semibold mt-7">
                  Your journey starts here
                </p>

                <h2 className="text-2xl sm:text-3xl font-semibold mt-3">
                  No orders yet
                </h2>

                <p className="text-sm text-[#77736D] mt-3 max-w-md mx-auto leading-6">
                  You haven't placed any orders yet. Explore our collection and find something you'll love.
                </p>

                <Link
                  to="/products"
                  className="inline-flex items-center justify-center gap-3 bg-[#20201F] text-white px-7 py-4 rounded-full mt-8 text-sm font-semibold hover:bg-[#B66A4B] transition-colors w-full sm:w-auto"
                >
                  Start Shopping <ArrowRight size={17} />
                </Link>

              </div>

            ) : (

              <div className="space-y-5 sm:space-y-6">

                {orders.map((order) => {

                  const statusStyle = getStatusStyle(order.status);
                  const StatusIcon = statusStyle.icon;
                  const trackingIndex = getTrackingIndex(order.status);
                  const returnRequest = order.return_request;

                  return (

                    <article
                      key={order.id}
                      className="bg-white border border-[#EAE5DD] rounded-2xl overflow-hidden hover:border-[#D9C2B3] transition-colors duration-300"
                    >

                      {/* Order Header */}
                      <div className="p-4 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5">

                        <div className="flex flex-wrap gap-x-6 sm:gap-x-10 gap-y-4">

                          <div>
                            <p className="text-[10px] uppercase tracking-[1.5px] text-[#99938A] font-semibold">
                              Order Number
                            </p>

                            <p className="font-bold text-[#20201F] mt-2">
                              #ORD-{order.id}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase tracking-[1.5px] text-[#99938A] font-semibold">
                              Order Date
                            </p>

                            <p className="flex items-center gap-2 text-sm font-medium text-[#20201F] mt-2">
                              <CalendarDays size={15} className="text-[#B66A4B] shrink-0" />

                              {new Date(order.created_at).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                          </div>

                        </div>

                        <span
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold w-fit ${statusStyle.color} ${statusStyle.background} ${statusStyle.border}`}
                        >
                          <StatusIcon size={15} />
                          {order.status}
                        </span>

                      </div>


                      <div className="h-px bg-[#EEE9E2]" />


                      {/* Order Tracking */}
                      <div className="p-4 sm:p-7 bg-[#FCFBF9]">

                        <div className="flex items-center gap-2 mb-6 sm:mb-7">
                          <MapPin size={17} className="text-[#B66A4B]" />

                          <h3 className="text-sm font-semibold text-[#20201F]">
                            Order Tracking
                          </h3>
                        </div>


                        {order.status === "Cancelled" ? (

                          <div className="flex items-start sm:items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-4">

                            <XCircle size={23} className="text-red-600 shrink-0" />

                            <div>
                              <p className="text-sm font-semibold text-red-700">
                                Order Cancelled
                              </p>

                              <p className="text-xs text-red-600 mt-1">
                                This order is no longer being processed.
                              </p>
                            </div>

                          </div>

                        ) : (

                          <div className="overflow-x-auto pb-2">
                            <div className="grid grid-cols-4 gap-2 min-w-[420px]">

                              {trackingSteps.map((step, index) => {

                                const StepIcon = step.icon;
                                const completed = index <= trackingIndex;

                                return (

                                  <div
                                    key={step.status}
                                    className="relative flex flex-col items-center text-center"
                                  >

                                    <div
                                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-2 transition-colors ${
                                        completed
                                          ? "bg-[#B66A4B] border-[#B66A4B] text-white"
                                          : "bg-white border-[#DDD6CC] text-[#AAA198]"
                                      }`}
                                    >
                                      <StepIcon size={19} />
                                    </div>

                                    <p
                                      className={`text-[10px] sm:text-xs mt-3 font-semibold ${
                                        completed
                                          ? "text-[#20201F]"
                                          : "text-[#AAA198]"
                                      }`}
                                    >
                                      {step.label}
                                    </p>

                                    {index < trackingSteps.length - 1 && (

                                      <div
                                        className={`absolute top-5 sm:top-6 left-[calc(50%+22px)] sm:left-[calc(50%+26px)] w-[calc(100%-24px)] h-[3px] ${
                                          index < trackingIndex
                                            ? "bg-[#B66A4B]"
                                            : "bg-[#E5DED5]"
                                        }`}
                                      />

                                    )}

                                  </div>

                                );
                              })}

                            </div>
                          </div>

                        )}


                        {order.status !== "Cancelled" && (

                          <p className="text-xs text-[#77736D] text-center mt-5 sm:mt-6">
                            {order.status === "Delivered"
                              ? "Your order has been successfully delivered."
                              : `Your order is currently ${order.status.toLowerCase()}.`}
                          </p>

                        )}

                      </div>


                      <div className="h-px bg-[#EEE9E2]" />


                      {/* Order Items */}
                      <div className="p-4 sm:p-7">

                        <p className="text-[10px] uppercase tracking-[1.5px] text-[#99938A] font-semibold mb-5">
                          Items in this order
                        </p>

                        <div className="space-y-4">

                          {order.items?.map((item) => (

                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-2 sm:gap-4"
                            >

                              <div className="flex items-center gap-3 min-w-0">

                                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F3F0EB] flex items-center justify-center shrink-0">
                                  <Package size={19} className="text-[#B66A4B]" />
                                </div>

                                <div className="min-w-0">

                                  <p className="text-sm font-semibold text-[#20201F] line-clamp-2">
                                    {item.product_name}
                                  </p>

                                  <p className="text-xs text-[#99938A] mt-1">
                                    Qty: {item.quantity}
                                  </p>

                                </div>

                              </div>

                              <p className="text-xs sm:text-sm font-semibold text-[#20201F] whitespace-nowrap shrink-0">
                                ₹{(
                                  Number(item.price) * item.quantity
                                ).toLocaleString("en-IN")}
                              </p>

                            </div>

                          ))}

                        </div>


                        {/* Price Breakdown */}
                        <div className="border-t border-[#EEE9E2] mt-6 sm:mt-7 pt-5">

                          <div className="w-full sm:max-w-sm sm:ml-auto space-y-3">

                            {order.subtotal_amount !== undefined && (

                              <div className="flex justify-between gap-3 text-sm text-[#77736D]">

                                <span>Subtotal</span>

                                <span className="whitespace-nowrap">
                                  ₹{Number(order.subtotal_amount).toLocaleString("en-IN")}
                                </span>

                              </div>

                            )}


                            {Number(order.discount_amount) > 0 && (

                              <div className="flex justify-between gap-3 text-sm text-green-700">

                                <span className="min-w-0">
                                  Discount {order.coupon_code ? `(${order.coupon_code})` : ""}
                                </span>

                                <span className="whitespace-nowrap">
                                  - ₹{Number(order.discount_amount).toLocaleString("en-IN")}
                                </span>

                              </div>

                            )}


                            <div className="border-t border-[#EEE9E2] pt-4 flex justify-between items-center gap-3">

                              <span className="font-semibold text-[#20201F]">
                                Total Amount
                              </span>

                              <span className="text-lg sm:text-xl font-bold text-[#20201F] whitespace-nowrap">
                                ₹{Number(order.total_amount).toLocaleString("en-IN")}
                              </span>

                            </div>

                          </div>

                        </div>


                        {/* Return Request Status */}
                        {returnRequest && (

                          <div className="mt-6 rounded-xl border border-[#EAE5DD] bg-[#FCFBF9] p-4">

                            <div className="flex flex-wrap items-center justify-between gap-3">

                              <div className="flex items-center gap-2">
                                <RotateCcw size={18} className="text-[#B66A4B]" />

                                <p className="text-sm font-semibold text-[#20201F]">
                                  Return Request
                                </p>
                              </div>

                              <span
                                className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                                  returnRequest.status === "Approved"
                                    ? "bg-green-50 text-green-700"
                                    : returnRequest.status === "Rejected"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {returnRequest.status}
                              </span>

                            </div>

                            <p className="text-xs text-[#77736D] mt-3 break-words">
                              Reason: {returnRequest.reason}
                            </p>

                            {returnRequest.admin_note && (

                              <p className="text-xs text-[#77736D] mt-2 break-words">
                                Admin response: {returnRequest.admin_note}
                              </p>

                            )}

                          </div>

                        )}


                        {/* Customer Actions */}
                        <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3 mt-7 pt-5 border-t border-[#EEE9E2]">

                          {/* Download Invoice Button */}
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await downloadInvoice(order);
                              } catch (error) {
                                console.error("Invoice download error:", error);

                                showError(
                                  "Unable to download invoice. Please try again."
                                );
                              }
                            }}
                            className="inline-flex items-center justify-center gap-2 bg-[#20201F] text-white px-5 py-3.5 sm:py-3 rounded-full text-xs font-semibold hover:bg-[#B66A4B] transition w-full sm:w-auto"
                          >
                            <Download size={15} />
                            Download Invoice
                          </button>


                          {/* Cancel Order */}
                          {["Pending", "Processing"].includes(order.status) && (

                            <button
                              type="button"
                              disabled={actionLoading === order.id}
                              onClick={() => cancelOrder(order.id)}
                              className="inline-flex items-center justify-center gap-2 border border-red-200 text-red-600 px-5 py-3.5 sm:py-3 rounded-full text-xs font-semibold hover:bg-red-50 transition disabled:opacity-50 w-full sm:w-auto"
                            >

                              <XCircle size={15} />

                              {actionLoading === order.id
                                ? "Please wait..."
                                : "Cancel Order"}

                            </button>

                          )}


                          {/* Request Return */}
                          {order.status === "Delivered" && !returnRequest && (

                            <button
                              type="button"
                              disabled={actionLoading === order.id}
                              onClick={() => requestReturn(order.id)}
                              className="inline-flex items-center justify-center gap-2 border border-[#D9C2B3] text-[#B66A4B] px-5 py-3.5 sm:py-3 rounded-full text-xs font-semibold hover:bg-[#F8F0EB] transition disabled:opacity-50 w-full sm:w-auto"
                            >

                              <RotateCcw size={15} />

                              {actionLoading === order.id
                                ? "Please wait..."
                                : "Request Return"}

                            </button>

                          )}

                        </div>

                      </div>

                    </article>

                  );
                })}

              </div>

            )}

          </>

        )}

      </div>


      {/* Bottom Trust Strip */}
      <section className="border-t border-[#E5DED5] bg-[#F1EDE6]">

        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-wrap items-center justify-center gap-5 sm:gap-12">

          <div className="flex items-center gap-2 text-xs text-[#77736D]">
            <ShieldCheck size={17} className="text-[#B66A4B]" />
            Secure Shopping
          </div>

          <div className="flex items-center gap-2 text-xs text-[#77736D]">
            <Package size={17} className="text-[#B66A4B]" />
            Order Tracking
          </div>

          <div className="flex items-center gap-2 text-xs text-[#77736D]">
            <CheckCircle2 size={17} className="text-[#B66A4B]" />
            Trusted Experience
          </div>

        </div>

      </section>

    </div>
  );
}

export default Myorders;
