
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { showSuccess } from "../utils/notify";

function Wishlist() {
  const { wishlist, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  async function handleAddToCart(product) {
    await addToCart(product);
    showSuccess("Product added to cart.");
  }

  return (
    <main className="bg-[#FAF8F5] min-h-[70vh] py-9 sm:py-12 lg:py-16 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">

        {/* Page Header */}
        <div className="mb-7 sm:mb-10">
          <p className="text-xs sm:text-sm text-[#B66A4B] font-medium mb-2 tracking-wide">
            YOUR COLLECTION
          </p>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#20201F]">
            My Wishlist<span className="text-[#B66A4B]">.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#77736D] mt-3">
            Your favorite products, all in one place.
          </p>

          {!loading && wishlist.length > 0 && (
            <p className="text-xs sm:text-sm text-[#99938A] mt-3">
              {wishlist.length} {wishlist.length === 1 ? "product" : "products"} saved
            </p>
          )}
        </div>


        {/* Loading */}
        {loading ? (

          <div className="py-20 sm:py-24 text-center">
            <div className="w-11 h-11 border-4 border-[#E5DED5] border-t-[#B66A4B] rounded-full animate-spin mx-auto" />

            <p className="text-sm text-[#77736D] mt-5">
              Loading wishlist...
            </p>
          </div>

        ) : wishlist.length === 0 ? (

          /* Empty Wishlist */
          <div className="bg-white border border-[#EAE5DD] rounded-2xl py-14 sm:py-20 px-5 sm:px-6 text-center">

            <div className="w-20 h-20 rounded-full bg-[#F3F0EB] flex items-center justify-center mx-auto mb-5">
              <Heart
                size={36}
                className="text-[#B66A4B]"
                strokeWidth={1.5}
              />
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold text-[#20201F]">
              Your wishlist is empty
            </h2>

            <p className="text-sm sm:text-base text-[#77736D] mt-3 mb-7 max-w-md mx-auto leading-6">
              Save products you love and find them here whenever you want.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 bg-[#B66A4B] text-white px-6 py-3.5 rounded-full text-sm font-medium hover:bg-[#99563B] transition w-full sm:w-auto"
            >
              <ShoppingBag size={18} />
              Explore Products
            </Link>

          </div>

        ) : (

          /* Wishlist Products */
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">

            {wishlist.map((item) => {
              const product = item.product;

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-[#EAE5DD] hover:border-[#D9C2B3] transition-colors duration-300 min-w-0"
                >

                  {/* Product Image */}
                  <Link
                    to={`/products/${product.id}`}
                    className="block aspect-[4/5] bg-[#F3F0EB] overflow-hidden relative"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#B8AFA4]">
                        <ShoppingBag size={32} />
                      </div>
                    )}
                  </Link>


                  {/* Product Details */}
                  <div className="p-3 sm:p-4">

                    <Link to={`/products/${product.id}`}>
                      <h3 className="font-medium text-sm sm:text-base text-[#20201F] hover:text-[#B66A4B] transition line-clamp-2 min-h-[40px] sm:min-h-[48px]">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-[#B66A4B] font-semibold text-sm sm:text-base mt-2">
                      ₹{Number(product.price).toFixed(2)}
                    </p>


                    {/* Product Actions */}
                    <div className="flex items-center gap-2 mt-4">

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock < 1}
                        className="flex-1 min-w-0 bg-[#B66A4B] text-white rounded-full py-2.5 px-2 text-[11px] sm:text-sm font-medium hover:bg-[#99563B] transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {product.stock < 1
                          ? "Out of Stock"
                          : "Add to Cart"}
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFromWishlist(item.id)}
                        className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 flex items-center justify-center border border-[#EAE5DD] rounded-full text-[#77736D] hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition"
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>

                  </div>
                </article>
              );
            })}

          </div>

        )}

      </div>
    </main>
  );
}

export default Wishlist;
