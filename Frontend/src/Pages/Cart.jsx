
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import {
  Trash2,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  PackageCheck,
} from "lucide-react";
import { showConfirm } from "../utils/notify";

function Cart() {
  const { cart, updateQuantity, removeFromCart } = useCart();

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const formatPrice = (price) =>
    Number(price).toLocaleString("en-IN");

  async function handleRemove(item) {
    const confirmed = await showConfirm(
      "Remove product?",
      `Are you sure you want to remove ${item.name} from your cart?`,
      "Yes, Remove"
    );

    if (confirmed) {
      removeFromCart(item.id);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F4EF] text-[#20201F]">

      {/* PAGE HEADER */}
      <section className="bg-[#EEE9E1]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-10 sm:py-16">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-8 h-px bg-[#B66A4B]" />
            <p className="text-[10px] uppercase tracking-[2px] sm:tracking-[3px] font-semibold text-[#B66A4B]">
              Your shopping journey
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.055em]">
                Your shopping{" "}
                <span className="font-serif italic text-[#B66A4B]">
                  bag.
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-[#77736D] mt-3 sm:mt-4">
                Review your selections before making them yours.
              </p>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#55514C] hover:text-[#B66A4B] transition"
            >
              Continue shopping <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* CART CONTENT */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-8 sm:py-12 lg:py-16">

        {cart.length === 0 ? (
          /* EMPTY CART */
          <div className="bg-white border border-[#EAE5DD] rounded-2xl text-center px-5 py-16 sm:py-28">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F7F4EF] flex items-center justify-center mx-auto text-[#B66A4B]">
              <ShoppingBag size={30} strokeWidth={1.4} />
            </div>

            <p className="text-[10px] uppercase tracking-[3px] font-semibold text-[#B66A4B] mt-7">
              Nothing here yet
            </p>

            <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-3">
              Your bag is waiting.
            </h2>

            <p className="text-sm text-[#918A80] mt-4 max-w-sm mx-auto leading-7">
              Looks like you haven't added anything yet.
              Explore our collection and find something you'll love.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center gap-3 !bg-[#20201F] !text-white px-6 sm:px-7 py-3.5 sm:py-4 rounded-full mt-8 text-sm font-semibold hover:!bg-[#B66A4B] hover:!text-white transition"
            >
              <ArrowLeft size={17} />
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_0.85fr] gap-7 sm:gap-8 lg:gap-12 items-start">

            {/* CART ITEMS */}
            <div className="min-w-0">
              <div className="flex items-center justify-between border-b border-[#DDD5CA] pb-4 sm:pb-5 mb-5 sm:mb-6">
                <h2 className="text-base sm:text-lg font-semibold">
                  Shopping items
                </h2>

                <span className="text-xs text-[#918A80]">
                  {cart.length} {cart.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="space-y-4 sm:space-y-5">
                {cart.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-[#EAE5DD] rounded-xl sm:rounded-2xl p-3 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5"
                  >
                    {/* PRODUCT IMAGE */}
                    <Link
                      to={`/products/${item.id}`}
                      className="shrink-0 w-full sm:w-32"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-52 sm:w-32 sm:h-36 object-cover rounded-lg sm:rounded-xl bg-[#F7F4EF]"
                        />
                      ) : (
                        <div className="w-full h-52 sm:w-32 sm:h-36 rounded-lg sm:rounded-xl bg-[#F7F4EF] flex items-center justify-center text-[#A09A91]">
                          <ShoppingBag size={30} />
                        </div>
                      )}
                    </Link>

                    {/* PRODUCT DETAILS */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-[2px] text-[#B66A4B] font-semibold">
                          {item.category || "Collection"}
                        </p>

                        <Link to={`/products/${item.id}`}>
                          <h3 className="text-base sm:text-xl font-semibold tracking-tight mt-2 hover:text-[#B66A4B] transition break-words">
                            {item.name}
                          </h3>
                        </Link>

                        <p className="text-base font-semibold mt-3">
                          ₹{formatPrice(item.price)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between flex-wrap gap-3 mt-5 sm:mt-6">
                        {/* QUANTITY */}
                        <div className="flex items-center border border-[#EAE5DD] rounded-full p-1">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F7F4EF] transition"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="w-9 text-center text-sm font-semibold tabular-nums">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F7F4EF] transition"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        {/* REMOVE */}
                        <button
                          onClick={() => handleRemove(item)}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-[#A09A91] hover:text-red-600 transition py-2"
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* ITEM TOTAL */}
                    <div className="sm:text-right sm:min-w-[105px] sm:border-l sm:border-[#F0ECE6] sm:pl-5 border-t sm:border-t-0 border-[#F0ECE6] pt-3 sm:pt-0 flex sm:flex-col justify-between items-center sm:items-end">
                      <p className="text-[10px] uppercase tracking-[1.5px] text-[#A09A91]">
                        Item total
                      </p>

                      <p className="text-base font-semibold">
                        ₹{formatPrice(Number(item.price) * item.quantity)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <Link
                to="/products"
                className="inline-flex items-center gap-2 mt-7 sm:mt-8 text-sm font-semibold text-[#77736D] hover:text-[#B66A4B] transition"
              >
                <ArrowLeft size={17} />
                Continue shopping
              </Link>
            </div>

            {/* ORDER SUMMARY */}
            <aside className="w-full min-w-0 lg:sticky lg:top-28">
              <div className="bg-white border border-[#EAE5DD] rounded-2xl p-5 sm:p-8">
                <p className="text-[10px] uppercase tracking-[2.5px] text-[#B66A4B] font-semibold">
                  Almost yours
                </p>

                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight mt-3">
                  Order Summary
                </h2>

                <div className="mt-6 sm:mt-8 space-y-5">
                  <div className="flex justify-between items-center text-sm gap-3">
                    <span className="text-[#77736D]">
                      Subtotal
                    </span>
                    <span className="font-semibold">
                      ₹{formatPrice(total)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm gap-3">
                    <span className="text-[#77736D]">
                      Delivery
                    </span>
                    <span className="font-semibold text-green-700">
                      Free
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#EAE5DD] mt-7 pt-6">
                  <div className="flex justify-between items-center gap-3">
                    <span className="font-semibold">
                      Total amount
                    </span>
                    <span className="text-xl sm:text-2xl font-bold tracking-tight">
                      ₹{formatPrice(total)}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#A09A91] mt-2">
                    Final amount will be confirmed at checkout.
                  </p>
                </div>

                <Link
                  to="/checkout"
                  className="group w-full mt-7 sm:mt-8 !bg-[#20201F] !text-white py-4 px-4 sm:px-5 rounded-full flex items-center justify-center gap-3 text-sm font-semibold hover:!bg-[#B66A4B] hover:!text-white transition-all duration-300"
                >
                  Proceed to Checkout
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="mt-6 sm:mt-7 pt-5 sm:pt-6 border-t border-[#EAE5DD] space-y-4">
                  <div className="flex items-center gap-3 text-[#77736D]">
                    <Truck size={18} className="text-[#B66A4B] shrink-0" />
                    <span className="text-xs">
                      Reliable home delivery
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[#77736D]">
                    <ShieldCheck size={18} className="text-[#B66A4B] shrink-0" />
                    <span className="text-xs">
                      Secure shopping experience
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[#77736D]">
                    <PackageCheck size={18} className="text-[#B66A4B] shrink-0" />
                    <span className="text-xs">
                      Carefully handled orders
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-center text-[11px] text-[#A09A91] mt-5">
                Thank you for shopping with ShopEase.
              </p>
            </aside>

          </div>
        )}
      </section>
    </main>
  );
}

export default Cart;
