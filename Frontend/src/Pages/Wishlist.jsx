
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
    <main className="bg-[#FAF8F5] min-h-[70vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="mb-10">
          <p className="text-sm text-[#B66A4B] font-medium mb-2">
            YOUR COLLECTION
          </p>

          <h1 className="text-3xl sm:text-4xl font-semibold text-[#20201F]">
            My Wishlist
          </h1>

          <p className="text-[#77736D] mt-3">
            Your favorite products, all in one place.
          </p>
        </div>

        {loading ? (
          <p className="text-center py-16 text-[#77736D]">
            Loading wishlist...
          </p>
        ) : wishlist.length === 0 ? (
          <div className="bg-white border border-[#EAE5DD] rounded-2xl py-16 px-6 text-center">
            <Heart
              size={42}
              className="mx-auto text-[#B66A4B] mb-4"
              strokeWidth={1.5}
            />

            <h2 className="text-xl font-semibold text-[#20201F]">
              Your wishlist is empty
            </h2>

            <p className="text-[#77736D] mt-2 mb-6">
              Save products you love and find them here.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-[#B66A4B] text-white px-6 py-3 rounded-full font-medium hover:bg-[#99563B] transition"
            >
              <ShoppingBag size={18} />
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map((item) => {
              const product = item.product;

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl overflow-hidden border border-[#EAE5DD]"
                >
                  <Link
                    to={`/products/${product.id}`}
                    className="block aspect-4/5 bg-[#F3F0EB] overflow-hidden"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#B8AFA4]">
                        <ShoppingBag size={40} />
                      </div>
                    )}
                  </Link>

                  <div className="p-4">
                    <Link to={`/products/${product.id}`}>
                      <h3 className="font-medium text-[#20201F] hover:text-[#B66A4B] transition">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-[#B66A4B] font-semibold mt-2">
                      ₹{Number(product.price).toFixed(2)}
                    </p>

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock < 1}
                        className="flex-1 bg-[#B66A4B] text-white rounded-full py-2.5 text-sm font-medium hover:bg-[#99563B] transition disabled:opacity-50"
                      >
                        {product.stock < 1
                          ? "Out of Stock"
                          : "Add to Cart"}
                      </button>

                      <button
                        onClick={() => removeFromWishlist(item.id)}
                        className="w-11 h-11 flex items-center justify-center border border-[#EAE5DD] rounded-full text-[#77736D] hover:text-red-600 hover:border-red-200 transition"
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 size={18} />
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
