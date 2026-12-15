
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Tags,
  ShoppingBag,
  ArrowUpRight,
  Plus,
  Users,
  IndianRupee,
  Tag,
  TrendingUp,
  Clock3,
  ChevronRight,
  Store,
  Star,
} from "lucide-react";

import { useProducts } from "../../context/ProductContext";
import { useCategories } from "../../context/CategoryContext";
import API from "../../api/axios";

function Dashboard() {
  const { products } = useProducts();
  const { categories } = useCategories();

  const [orders, setOrders] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [customersLoading, setCustomersLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await API.get("orders/");
        setOrders(response.data);
      } catch (error) {
        console.error("Error loading dashboard orders:", error);
      } finally {
        setLoading(false);
      }
    }

    async function fetchCustomers() {
      try {
        const response = await API.get("accounts/customers/");
        setTotalCustomers(response.data.length);
      } catch (error) {
        console.error("Error loading customers:", error);
      } finally {
        setCustomersLoading(false);
      }
    }

    fetchOrders();
    fetchCustomers();
  }, []);

  const totalOrders = orders.length;

  const totalRevenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce(
      (total, order) => total + Number(order.total_amount),
      0
    );

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )
    .slice(0, 5);

  const stats = [
    {
      title: "Total Products",
      value: products.length,
      subtitle: "Products in your store",
      icon: Package,
      link: "/admin/products",
      accent: "bg-[#f3e9df]",
    },
    {
      title: "Categories",
      value: categories.length,
      subtitle: "Organized collections",
      icon: Tags,
      link: "/admin/categories",
      accent: "bg-[#eeeae2]",
    },
    {
      title: "Total Orders",
      value: loading ? "..." : totalOrders,
      subtitle: "Customer purchases",
      icon: ShoppingBag,
      link: "/admin/orders",
      accent: "bg-[#f3e9df]",
    },
    {
      title: "Customers",
      value: customersLoading ? "..." : totalCustomers,
      subtitle: "Registered customers",
      icon: Users,
      link: "/admin/customers",
      accent: "bg-[#eeeae2]",
    },
    {
      title: "Revenue",
      value: loading
        ? "..."
        : `₹${totalRevenue.toLocaleString("en-IN")}`,
      subtitle: "From delivered orders",
      icon: IndianRupee,
      link: "/admin/orders",
      accent: "bg-[#f3e9df]",
    },
  ];

  function getStatusColor(status) {
    switch (status) {
      case "Delivered":
        return "bg-[#e7f2e8] text-[#397344]";
      case "Processing":
        return "bg-[#e8effa] text-[#426b9e]";
      case "Shipped":
        return "bg-[#eee9f8] text-[#7656a5]";
      case "Cancelled":
        return "bg-[#f9e8e6] text-[#b34e43]";
      default:
        return "bg-[#f7f0df] text-[#99762e]";
    }
  }

  const managementItems = [
    {
      title: "Products",
      description: "Add new products, update details and manage inventory.",
      icon: Package,
      link: "/admin/products",
      number: "01",
    },
    {
      title: "Categories",
      description: "Organize your products into meaningful collections.",
      icon: Tags,
      link: "/admin/categories",
      number: "02",
    },
    {
      title: "Orders",
      description: "Review purchases and manage order fulfilment.",
      icon: ShoppingBag,
      link: "/admin/orders",
      number: "03",
    },
    {
      title: "Coupons",
      description: "Create discount offers and manage promotions.",
      icon: Tag,
      link: "/admin/coupons",
      number: "04",
    },
    {
      title: "Customers",
      description: "View your registered customers and their details.",
      icon: Users,
      link: "/admin/customers",
      number: "05",
    },
    {
      title: "Reviews",
      description: "View customer ratings, read feedback and manage inappropriate reviews.",
      icon: Star,
      link: "/admin/reviews",
      number: "06",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f4ef] overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-7 sm:py-10 md:py-14">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-10">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[#b66a4b] mb-3 sm:mb-4">
              <Store size={14} />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[2px] sm:tracking-[3px]">
                Store Administration
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#20201f]">
              Dashboard<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="text-[#77736d] mt-2 sm:mt-3 text-xs sm:text-base leading-6">
              Welcome back. Here's what's happening with your store.
            </p>
          </div>

          <Link
            to="/admin/products"
            className="inline-flex items-center justify-center gap-2 sm:gap-3 !bg-[#20201f] !text-white px-5 sm:px-6 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-medium hover:!bg-[#b66a4b] hover:!text-white transition-all duration-300 group w-full sm:w-fit shrink-0"
          >
            <Plus size={17} />
            Add New Product
            <ArrowUpRight
              size={16}
              className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </Link>
        </div>

        {/* Overview Banner */}
        <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-[#20201f] text-white p-5 sm:p-8 lg:p-10 mb-7 sm:mb-9">
          <div className="absolute -right-16 -top-32 w-80 h-80 rounded-full border border-white/10" />
          <div className="absolute -right-5 -top-20 w-64 h-64 rounded-full border border-white/10" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="min-w-0">
              <p className="text-[#c98a6e] text-[10px] sm:text-xs uppercase tracking-[2px] sm:tracking-[3px] mb-3">
                Your store at a glance
              </p>

              <h2 className="text-xl sm:text-3xl font-medium tracking-tight">
                Manage. Monitor. Grow.
              </h2>

              <p className="text-white/50 text-xs sm:text-sm mt-2 sm:mt-3 max-w-lg leading-6">
                Keep track of your products, customers and orders from one
                central place.
              </p>
            </div>

            <div className="shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-white/10 flex items-center justify-center">
              <TrendingUp size={26} className="text-[#c98a6e]" />
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-4 sm:mb-5">
          <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
            Performance
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f] mt-2">
            Store Overview
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 mb-9 sm:mb-14">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                to={stat.link}
                key={stat.title}
                className="group bg-white border border-[#e7e0d6] rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:border-[#b66a4b]/50 hover:shadow-[0_12px_35px_rgba(32,32,31,0.06)] transition-all duration-300 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl ${stat.accent} flex items-center justify-center shrink-0`}>
                    <Icon size={19} className="text-[#b66a4b]" />
                  </div>

                  <ArrowUpRight
                    size={16}
                    className="text-[#aaa39b] group-hover:text-[#b66a4b] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                  />
                </div>

                <p className="text-xs sm:text-sm text-[#77736d] mt-4 sm:mt-6">
                  {stat.title}
                </p>

                <h3 className="text-xl sm:text-3xl font-semibold text-[#20201f] mt-2 break-words">
                  {stat.value}
                </h3>

                <p className="text-[10px] sm:text-xs text-[#aaa39b] mt-2 leading-4">
                  {stat.subtitle}
                </p>
              </Link>
            );
          })}
        </div>

        {/* Recent Orders */}
        <section className="mb-9 sm:mb-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
            <div>
              <div className="flex items-center gap-2 text-[#b66a4b] mb-2">
                <Clock3 size={14} />
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[2px]">
                  Latest Activity
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f]">
                Recent Orders
              </h2>

              <p className="text-xs sm:text-sm text-[#77736d] mt-2">
                Your latest five customer purchases.
              </p>
            </div>

            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#b66a4b] hover:text-[#20201f] transition-colors w-fit"
            >
              View all orders
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-xl sm:rounded-2xl overflow-hidden">
            {loading ? (
              <div className="py-12 sm:py-16 text-center">
                <div className="w-8 h-8 border-[3px] border-[#e7e0d6] border-t-[#b66a4b] rounded-full animate-spin mx-auto" />
                <p className="text-xs sm:text-sm text-[#77736d] mt-4">
                  Loading recent orders...
                </p>
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="py-12 sm:py-16 px-5 text-center">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#f7f4ef] rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto">
                  <ShoppingBag size={24} className="text-[#b66a4b]" />
                </div>

                <h3 className="text-base sm:text-lg font-semibold text-[#20201f] mt-5">
                  No orders yet
                </h3>

                <p className="text-xs sm:text-sm text-[#77736d] mt-2">
                  Customer orders will appear here once they start shopping.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                  <thead>
                    <tr className="bg-[#faf8f4] text-[#77736d] text-xs uppercase tracking-wider">
                      <th className="px-5 sm:px-6 py-4 sm:py-5 font-semibold">Order ID</th>
                      <th className="px-5 sm:px-6 py-4 sm:py-5 font-semibold">Customer</th>
                      <th className="px-5 sm:px-6 py-4 sm:py-5 font-semibold">Date</th>
                      <th className="px-5 sm:px-6 py-4 sm:py-5 font-semibold">Amount</th>
                      <th className="px-5 sm:px-6 py-4 sm:py-5 font-semibold">Status</th>
                      <th className="px-5 sm:px-6 py-4 sm:py-5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-t border-[#eee9e1] hover:bg-[#faf8f4] transition-colors"
                      >
                        <td className="px-5 sm:px-6 py-4 sm:py-5">
                          <span className="font-semibold text-[#20201f] text-sm">
                            #ORD-{order.id}
                          </span>
                        </td>

                        <td className="px-5 sm:px-6 py-4 sm:py-5">
                          <span className="text-sm font-medium text-[#353330]">
                            {order.full_name}
                          </span>
                        </td>

                        <td className="px-5 sm:px-6 py-4 sm:py-5 text-sm text-[#77736d]">
                          {new Date(order.created_at).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </td>

                        <td className="px-5 sm:px-6 py-4 sm:py-5 text-sm font-semibold text-[#20201f]">
                          ₹{Number(order.total_amount).toLocaleString("en-IN")}
                        </td>

                        <td className="px-5 sm:px-6 py-4 sm:py-5">
                          <span
                            className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="px-5 sm:px-6 py-4 sm:py-5 text-right">
                          <Link
                            to="/admin/orders"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#f7f4ef] text-[#77736d] hover:bg-[#b66a4b] hover:text-white transition-colors"
                            aria-label="View order"
                          >
                            <ChevronRight size={17} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Store Management */}
        <section>
          <div className="mb-5 sm:mb-6">
            <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
              Control Center
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f] mt-2">
              Store Management
            </h2>

            <p className="text-xs sm:text-sm text-[#77736d] mt-2">
              Everything you need to manage your online store.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {managementItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  to={item.link}
                  key={item.title}
                  className="group relative bg-white border border-[#e7e0d6] rounded-xl sm:rounded-2xl p-5 sm:p-7 hover:border-[#b66a4b]/50 hover:shadow-[0_12px_35px_rgba(32,32,31,0.06)] transition-all duration-300"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-[#f3e9df] flex items-center justify-center">
                      <Icon size={21} className="text-[#b66a4b]" />
                    </div>

                    <span className="text-[10px] sm:text-xs tracking-widest text-[#c7bdb0] font-medium">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold text-[#20201f] mt-5 sm:mt-7">
                    {item.title} Management
                  </h3>

                  <p className="text-xs sm:text-sm text-[#77736d] mt-2 leading-6">
                    {item.description}
                  </p>

                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#b66a4b] mt-5 sm:mt-6">
                    Manage
                    <ArrowUpRight
                      size={16}
                      className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Footer Note */}
        <div className="mt-9 sm:mt-14 pt-5 sm:pt-6 border-t border-[#ded7cd] flex flex-col sm:flex-row justify-between gap-2 sm:gap-3 text-[10px] sm:text-xs text-[#999188]">
          <p>ShopEase Administration</p>
          <p>Manage your store with confidence.</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
