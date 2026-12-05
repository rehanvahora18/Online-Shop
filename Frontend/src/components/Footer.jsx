
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  ShoppingBag,
  MoveUpRight,
} from "lucide-react";

function Footer() {
  return (
    <footer className="bg-[#20201F] text-[#F7F4EF] mt-20">

      {/* Top Brand Section */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-16 pb-12">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pb-14 border-b border-white/10">

          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-3xl font-bold tracking-tight"
            >
              ShopEase<span className="text-[#B66A4B]">.</span>
            </Link>

            <p className="mt-6 max-w-md text-[#B8B3AA] text-sm leading-7">
              Thoughtfully selected products. A better everyday shopping
              experience. Discover quality, simplicity and style with ShopEase.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center gap-3 mt-7 text-sm font-semibold text-[#D69A7E] hover:text-white transition-colors group"
            >
              Explore the collection
              <ArrowRight
                size={17}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 md:pl-12">

            {/* Shopping Links */}
            <div>
              <p className="text-xs uppercase tracking-[2px] text-[#B66A4B] font-semibold mb-6">
                Explore
              </p>

              <div className="flex flex-col gap-4 text-sm text-[#B8B3AA]">
                <Link
                  to="/"
                  className="hover:text-white transition-colors w-fit"
                >
                  Home
                </Link>

                <Link
                  to="/products"
                  className="hover:text-white transition-colors w-fit"
                >
                  Shop All
                </Link>

                <Link
                  to="/cart"
                  className="hover:text-white transition-colors w-fit"
                >
                  Shopping Cart
                </Link>

                <Link
                  to="/my-orders"
                  className="hover:text-white transition-colors w-fit"
                >
                  My Orders
                </Link>
              </div>
            </div>

            {/* Account Links */}
            <div>
              <p className="text-xs uppercase tracking-[2px] text-[#B66A4B] font-semibold mb-6">
                Your Account
              </p>

              <div className="flex flex-col gap-4 text-sm text-[#B8B3AA]">
                <Link
                  to="/login"
                  className="hover:text-white transition-colors w-fit"
                >
                  Sign In
                </Link>

                <Link
                  to="/register"
                  className="hover:text-white transition-colors w-fit"
                >
                  Create Account
                </Link>

                <Link
                  to="/dashboard"
                  className="hover:text-white transition-colors w-fit"
                >
                  My Profile
                </Link>
              </div>
            </div>

          </div>
        </div>

        {/* Brand Statement */}
        <div className="py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[3px] text-[#B66A4B] mb-3">
              The ShopEase Experience
            </p>

            <h3 className="text-2xl sm:text-3xl font-medium tracking-tight">
              A little better, every day.
            </h3>
          </div>

          <Link
            to="/products"
           className="w-fit flex items-center justify-center gap-3 !bg-[#F7F4EF] !text-[#20201F] px-6 py-3.5 rounded-full text-sm font-semibold hover:!bg-[#B66A4B] hover:!text-white transition-all duration-300"
          >
            Start Shopping
            <MoveUpRight size={17} />
          </Link>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-bold tracking-tight"
          >
            <ShoppingBag size={16} className="text-[#B66A4B]" />
            ShopEase<span className="text-[#B66A4B]">.</span>
          </Link>

          <p className="text-xs text-[#89857E] text-center">
            © {new Date().getFullYear()} ShopEase. All rights reserved.
          </p>

          <Link
            to="/products"
            className="text-xs text-[#B8B3AA] hover:text-[#D69A7E] flex items-center gap-1 transition-colors"
          >
            Discover more
            <ArrowUpRight size={13} />
          </Link>

        </div>
      </div>

    </footer>
  );
}

export default Footer;
