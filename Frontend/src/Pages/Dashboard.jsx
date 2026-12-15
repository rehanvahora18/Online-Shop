
import { Link } from "react-router-dom";
import {
  User,
  Package,
  ShoppingBag,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Headphones,
} from "lucide-react";

function Dashboard() {
  return (
    <div className="bg-[#F7F4EF] min-h-screen overflow-x-hidden">

      {/* Welcome Hero */}
      <section className="bg-[#20201F] text-white px-4 sm:px-8 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto">
          <p className="text-[#C58B70] text-[10px] sm:text-xs font-semibold uppercase tracking-[2px] sm:tracking-[3px] mb-4 sm:mb-5">
            Your Personal Space
          </p>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-7 sm:gap-8">
            <div>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight">
                Welcome to
                <br />
                ShopEase<span className="text-[#C58B70]">.</span>
              </h1>

              <p className="text-white/55 mt-4 sm:mt-5 text-sm sm:text-base max-w-lg leading-6 sm:leading-7">
                Your shopping journey, orders and account details — all in one place.
              </p>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 sm:gap-3 !bg-white !text-[#20201F] px-5 sm:px-7 py-3 sm:py-4 rounded-full text-xs sm:text-sm font-semibold hover:!bg-[#C58B70] hover:!text-white transition-all duration-300 w-full sm:w-fit"
            >
              Explore Collection <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-9 sm:py-12 lg:py-16">

        {/* Section Heading */}
        <div className="mb-6 sm:mb-8">
          <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#B66A4B] font-semibold">
            Account Overview
          </p>

          <h2 className="text-xl sm:text-3xl font-semibold text-[#20201F] mt-2 sm:mt-3">
            Everything at a glance
          </h2>

          <p className="text-xs sm:text-sm text-[#77736D] mt-2">
            Choose where you would like to go next.
          </p>
        </div>

        {/* Main Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">

          {/* Orders */}
          <Link
            to="/my-orders"
            className="group bg-white border border-[#EAE5DD] rounded-xl sm:rounded-2xl p-5 sm:p-9 hover:border-[#D9C2B3] hover:shadow-[0_18px_45px_rgba(32,32,31,0.07)] transition-all duration-300"
          >
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#F5EEE8] text-[#B66A4B] flex items-center justify-center">
                <Package size={24} className="sm:hidden" strokeWidth={1.5} />
                <Package size={27} className="hidden sm:block" strokeWidth={1.5} />
              </div>

              <ArrowUpRight
                size={20}
                className="text-[#A6A098] group-hover:text-[#B66A4B] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all"
              />
            </div>

            <h3 className="text-xl sm:text-2xl font-semibold text-[#20201F] mt-6 sm:mt-8">
              My Orders
            </h3>

            <p className="text-xs sm:text-sm text-[#77736D] mt-2 sm:mt-3 leading-6 max-w-sm">
              Track your purchases, check order status and revisit your shopping history.
            </p>

            <div className="flex items-center gap-2 mt-6 sm:mt-8 text-xs sm:text-sm font-semibold text-[#B66A4B]">
              View Order History <ArrowRight size={16} />
            </div>
          </Link>

          {/* Shopping */}
          <Link
            to="/products"
            className="group bg-white border border-[#EAE5DD] rounded-xl sm:rounded-2xl p-5 sm:p-9 hover:border-[#D9C2B3] hover:shadow-[0_18px_45px_rgba(32,32,31,0.07)] transition-all duration-300"
          >
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#F5EEE8] text-[#B66A4B] flex items-center justify-center">
                <ShoppingBag size={24} className="sm:hidden" strokeWidth={1.5} />
                <ShoppingBag size={27} className="hidden sm:block" strokeWidth={1.5} />
              </div>

              <ArrowUpRight
                size={20}
                className="text-[#A6A098] group-hover:text-[#B66A4B] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all"
              />
            </div>

            <h3 className="text-xl sm:text-2xl font-semibold text-[#20201F] mt-6 sm:mt-8">
              Explore Products
            </h3>

            <p className="text-xs sm:text-sm text-[#77736D] mt-2 sm:mt-3 leading-6 max-w-sm">
              Discover our collection and find products that fit your style.
            </p>

            <div className="flex items-center gap-2 mt-6 sm:mt-8 text-xs sm:text-sm font-semibold text-[#B66A4B]">
              Start Shopping <ArrowRight size={16} />
            </div>
          </Link>

        </div>

        {/* Profile Section */}
        <div className="mt-9 sm:mt-12">
          <div className="mb-5 sm:mb-6">
            <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#B66A4B] font-semibold">
              Your Account
            </p>

            <h2 className="text-xl sm:text-2xl font-semibold mt-2 text-[#20201F]">
              Account Information
            </h2>
          </div>

          <div className="bg-white border border-[#EAE5DD] rounded-xl sm:rounded-2xl p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#F5EEE8] text-[#B66A4B] flex items-center justify-center shrink-0">
                <User size={26} className="sm:hidden" strokeWidth={1.5} />
                <User size={29} className="hidden sm:block" strokeWidth={1.5} />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-base sm:text-lg font-semibold text-[#20201F]">
                  My Profile
                </h3>

                <p className="text-xs sm:text-sm text-[#77736D] mt-2 leading-6">
                  View and manage your personal information and account details.
                </p>
              </div>

              <span className="text-[11px] sm:text-xs font-medium text-[#99938A] bg-[#F7F4EF] border border-[#EAE5DD] px-4 py-2 rounded-full w-fit">
                Coming Soon
              </span>
            </div>
          </div>
        </div>

        {/* Trust Section */}
        <div className="mt-7 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">

          <div className="flex items-center gap-3 bg-[#F1EDE6] rounded-xl p-4 sm:p-5">
            <ShieldCheck size={22} className="text-[#B66A4B] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-[#20201F]">
                Secure Shopping
              </p>
              <p className="text-[11px] sm:text-xs text-[#77736D] mt-1">
                Your account stays protected
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#F1EDE6] rounded-xl p-4 sm:p-5">
            <Package size={22} className="text-[#B66A4B] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-[#20201F]">
                Order Tracking
              </p>
              <p className="text-[11px] sm:text-xs text-[#77736D] mt-1">
                Stay updated on your orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#F1EDE6] rounded-xl p-4 sm:p-5 sm:col-span-2 lg:col-span-1">
            <Headphones size={22} className="text-[#B66A4B] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-[#20201F]">
                Shopping Experience
              </p>
              <p className="text-[11px] sm:text-xs text-[#77736D] mt-1">
                Simple and convenient shopping
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default Dashboard;
