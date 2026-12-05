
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
    <article className="group bg-white rounded-2xl overflow-hidden border border-[#EAE5DD] hover:border-[#D9C2B3] hover:shadow-[0_18px_45px_rgba(32,32,31,0.09)] transition-all duration-500">

      {/* Product Image */}
      <div className="relative">
        <Link
          to={`/products/${product.id}`}
          className="block relative overflow-hidden bg-[#F3F0EB] aspect-4/5"
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#A6A098]">
              <ShoppingBag size={42} strokeWidth={1} />
            </div>
          )}


             



          {/* Category Label */}
          {product.category && (
            <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-[#77736D] text-[10px] font-semibold uppercase tracking-[1.5px] px-3 py-2 rounded-full">
              {product.category}
            </span>
          )}

          {/* Quick View */}
          <div className="absolute bottom-4 right-4 w-11 h-11 rounded-full bg-white text-[#20201F] flex items-center justify-center shadow-md opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <ArrowUpRight size={19} />
          </div>
        </Link>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={
            liked ? "Remove from wishlist" : "Add to wishlist"
          }
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 shadow-md flex items-center justify-center text-[#B66A4B] hover:scale-110 transition"
        >
          <Heart
            size={19}
            fill={liked ? "currentColor" : "none"}
            strokeWidth={1.8}
          />
        </button>
      </div>

      {/* Product Information */}
      <div className="p-4 sm:p-5">
        <Link to={`/products/${product.id}`}>
          <h3 className="text-[#20201F] font-semibold text-[15px] sm:text-base tracking-tight line-clamp-1 group-hover:text-[#B66A4B] transition-colors duration-300">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center justify-between mt-4 gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[1.5px] text-[#A09A91] mb-1">
              Price
            </p>

            <span className="text-xl font-bold tracking-tight text-[#20201F]">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </span>
          </div>

          <Link
            to={`/products/${product.id}`}
            aria-label={`View ${product.name}`}
            className="flex items-center justify-center gap-2 !bg-[#20201F] !text-white px-3 sm:px-4 py-3 rounded-full hover:!bg-[#B66A4B] hover:!text-white transition-all duration-300"
          >
            <ShoppingBag size={16} />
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
