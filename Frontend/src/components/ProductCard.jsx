
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ShoppingBag,
  Heart,
} from "lucide-react";

import { useWishlist } from "../context/WishlistContext";

function ProductCard({ product }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const liked = isWishlisted(product.id);

  return (
    <article className="group min-w-0 bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-[#EAE5DD] hover:border-[#D9C2B3] hover:shadow-[0_18px_45px_rgba(32,32,31,0.09)] transition-all duration-500">

      {/* Product Image */}
      <div className="relative">

        <Link
          to={`/products/${product.id}`}
          className="block relative overflow-hidden bg-[#F3F0EB] aspect-[4/5]"
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 sm:group-hover:scale-110 transition-transform duration-700 ease-out"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#A6A098]">
              <ShoppingBag
                size={32}
                strokeWidth={1}
                className="sm:w-10 sm:h-10"
              />
            </div>
          )}

          {/* Category Label */}
          {product.category && (
            <span className="absolute top-2 left-2 sm:top-4 sm:left-4 max-w-[70%] truncate bg-white/90 backdrop-blur-sm text-[#77736D] text-[8px] sm:text-[10px] font-semibold uppercase tracking-[1px] sm:tracking-[1.5px] px-2 sm:px-3 py-1.5 sm:py-2 rounded-full">
              {product.category}
            </span>
          )}

          {/* Quick View */}
          <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white text-[#20201F] flex items-center justify-center shadow-md opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <ArrowUpRight size={17} />
          </div>
        </Link>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={
            liked ? "Remove from wishlist" : "Add to wishlist"
          }
          aria-pressed={liked}
          className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 shadow-md flex items-center justify-center text-[#B66A4B] hover:scale-110 active:scale-95 transition"
        >
          <Heart
            size={17}
            className="sm:w-[19px] sm:h-[19px]"
            fill={liked ? "currentColor" : "none"}
            strokeWidth={1.8}
          />
        </button>
      </div>

      {/* Product Information */}
      <div className="p-2.5 sm:p-4 lg:p-5">

        <Link to={`/products/${product.id}`}>
          <h3 className="text-[#20201F] font-semibold text-xs sm:text-sm lg:text-base tracking-tight line-clamp-1 group-hover:text-[#B66A4B] transition-colors duration-300">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center justify-between mt-2 sm:mt-4 gap-1 sm:gap-3">

          <div className="min-w-0">
            <p className="text-[8px] sm:text-[10px] uppercase tracking-[1px] sm:tracking-[1.5px] text-[#A09A91] mb-0.5 sm:mb-1">
              Price
            </p>

            <span className="text-sm sm:text-lg lg:text-xl font-bold tracking-tight text-[#20201F] whitespace-nowrap">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </span>
          </div>

          <Link
            to={`/products/${product.id}`}
            aria-label={`View ${product.name}`}
            className="shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 !bg-[#20201F] !text-white w-8 h-8 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-full hover:!bg-[#B66A4B] hover:!text-white active:scale-95 transition-all duration-300"
          >
            <ShoppingBag size={14} className="sm:w-4 sm:h-4" />

            <span className="text-xs font-semibold hidden sm:inline">
              View
            </span>
          </Link>

        </div>
      </div>
    </article>
  );
}

export default ProductCard;
