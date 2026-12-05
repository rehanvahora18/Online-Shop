
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  ShieldCheck,
  Headphones,
  Sparkles,
  MoveRight,
} from "lucide-react";
import ProductCard from "../components/ProductCard";
import { useProducts } from "../context/ProductContext";
import { useCategories } from "../context/CategoryContext";

function Home() {
  const {
    products,
    loading: productsLoading,
    error: productsError,
    retryProducts,
  } = useProducts();

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
    retryCategories,
  } = useCategories();

  return (
    <main className="bg-[#F7F4EF] text-[#20201F] overflow-hidden">

      {/* HERO */}
      <section className="relative">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-8 pb-16 lg:pt-12 lg:pb-24">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-center">

            <div className="max-w-xl py-5 lg:py-12">
              <div className="inline-flex items-center gap-2 border border-[#D9D1C6] rounded-full px-4 py-2 mb-8">
                <Sparkles size={14} className="text-[#B66A4B]" />
                <span className="text-[10px] sm:text-xs uppercase tracking-[2px] font-semibold text-[#77736D]">
                  The art of better shopping
                </span>
              </div>

              <h1 className="text-[clamp(3.2rem,7vw,6.5rem)] leading-[0.98] font-medium tracking-[-0.065em]">
                Discover
                <br />
                more. <span className="font-serif italic text-[#B66A4B]">Love</span>
                <br />
                every detail.
              </h1>

              <p className="text-[#77736D] text-base sm:text-lg leading-8 mt-7 max-w-md">
                Thoughtfully selected products, timeless style and
                everyday essentials. Find the little things that
                make a big difference.
              </p>

              <div className="flex flex-wrap items-center gap-5 mt-9">
                <Link
                  to="/products"
                 className="group inline-flex items-center gap-4 !bg-[#20201F] !text-white px-7 py-4 rounded-full text-sm font-semibold hover:!bg-[#B66A4B] hover:!text-white transition-all duration-300"
                >
                  Explore Collection
                  <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </Link>

                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#55514C] hover:text-[#B66A4B] transition"
                >
                  Discover more <MoveRight size={17} />
                </Link>
              </div>

              <div className="flex items-center gap-8 mt-14 pt-7 border-t border-[#D9D1C6] max-w-md">
                <div>
                  <p className="text-2xl font-semibold tracking-tight">Quality</p>
                  <p className="text-[10px] uppercase tracking-[1.5px] text-[#918A80] mt-1">First approach</p>
                </div>
                <div className="w-px h-10 bg-[#D9D1C6]" />
                <div>
                  <p className="text-2xl font-semibold tracking-tight">Curated</p>
                  <p className="text-[10px] uppercase tracking-[1.5px] text-[#918A80] mt-1">For everyday life</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -top-5 -right-3 sm:right-0 w-28 h-28 rounded-full border border-[#D9D1C6] -z-0" />

              <div className="relative z-10 overflow-hidden rounded-t-[48%] rounded-b-2xl">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
                  alt="ShopEase curated shopping collection"
                  className="w-full h-[420px] sm:h-[540px] lg:h-[650px] object-cover hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                <div className="absolute bottom-7 left-7 sm:bottom-10 sm:left-10 text-white">
                  <p className="text-[10px] uppercase tracking-[3px] text-white/75">
                    ShopEase Selection
                  </p>
                  <p className="text-2xl sm:text-3xl font-medium mt-2">
                    A little more you.
                  </p>
                </div>
              </div>

              <div className="absolute -bottom-5 -left-3 sm:-left-8 z-20 bg-white p-4 sm:p-5 shadow-[0_12px_40px_rgba(32,32,31,0.12)] rounded-xl max-w-[190px]">
                <p className="text-[9px] uppercase tracking-[2px] text-[#A09A91]">
                  The everyday edit
                </p>
                <p className="text-sm font-semibold mt-2">
                  Made for your lifestyle.
                </p>
                <div className="flex items-center gap-2 text-[#B66A4B] mt-3">
                  <span className="w-7 h-px bg-[#B66A4B]" />
                  <span className="text-[10px] uppercase tracking-wider font-semibold">Shop better</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* BENEFITS STRIP */}
      <section className="bg-white border-y border-[#EAE5DD]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-7 lg:py-9 grid grid-cols-1 sm:grid-cols-3 gap-7">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#F7F4EF] flex items-center justify-center text-[#B66A4B]">
              <Truck size={21} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Reliable Delivery</h3>
              <p className="text-xs text-[#918A80] mt-1">Delivered to your doorstep</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#F7F4EF] flex items-center justify-center text-[#B66A4B]">
              <ShieldCheck size={21} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Quality Products</h3>
              <p className="text-xs text-[#918A80] mt-1">Carefully selected products</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#F7F4EF] flex items-center justify-center text-[#B66A4B]">
              <Headphones size={21} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Customer Support</h3>
              <p className="text-xs text-[#918A80] mt-1">We're here to help</p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10 lg:mb-14">
          <div>
            <p className="text-[10px] uppercase tracking-[3px] text-[#B66A4B] font-semibold">
              Find your favourites
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl tracking-[-0.045em] font-medium mt-3">
              Explore by <span className="font-serif italic text-[#B66A4B]">category.</span>
            </h2>
            <p className="text-sm text-[#918A80] mt-3">
              A collection for every mood and moment.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold hover:text-[#B66A4B] transition"
          >
            View all products <ArrowUpRight size={17} />
          </Link>
        </div>

        {categoriesLoading ? (
          <div className="flex justify-center items-center py-16">
            <div className="h-9 w-9 border-[3px] border-[#E8D9CE] border-t-[#B66A4B] rounded-full animate-spin" />
            <span className="ml-4 text-sm text-[#77736D]">Loading categories...</span>
          </div>
        ) : categoriesError ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#EAE5DD]">
            <p className="text-sm text-red-600">{categoriesError}</p>
            <button
              onClick={retryCategories}
              className="mt-5 bg-[#20201F] text-white px-6 py-3 rounded-full text-sm hover:bg-[#B66A4B] transition"
            >
              Try Again
            </button>
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7">
            {categories.map((category, index) => (
             <Link
                  to={`/products?category=${encodeURIComponent(category.name)}`}
                  key={category.id}
                  className={`group relative overflow-hidden rounded-2xl bg-[#EAE5DD] ${
                  index === 0 ? "sm:col-span-2 lg:col-span-1" : ""
                }`}
          >
                <div className="aspect-[4/4.5] sm:aspect-[4/3] lg:aspect-[4/5] overflow-hidden">
                  <img
                    src={
                      category.image ||
                      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800"
                    }
                    alt={category.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent group-hover:from-black/75 transition-all duration-500" />

                <div className="absolute top-5 left-5">
                  <span className="text-[10px] uppercase tracking-[2px] text-white/80 border border-white/40 rounded-full px-3 py-2 backdrop-blur-sm">
                    0{index + 1}
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <h3 className="text-2xl sm:text-3xl font-medium tracking-tight">
                    {category.name}
                  </h3>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-white/80 uppercase tracking-[1.5px]">
                      Explore collection
                    </span>
                    <span className="w-10 h-10 rounded-full bg-white text-[#20201F] flex items-center justify-center group-hover:bg-[#B66A4B] group-hover:text-white transition">
                      <ArrowUpRight size={19} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-[#77736D] py-12 bg-white rounded-2xl">
            No categories available yet.
          </p>
        )}
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-white py-20 lg:py-28 border-y border-[#EAE5DD]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10 lg:mb-14">
            <div>
              <p className="text-[10px] uppercase tracking-[3px] text-[#B66A4B] font-semibold">
                Handpicked for you
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl tracking-[-0.045em] font-medium mt-3">
                The <span className="font-serif italic text-[#B66A4B]">selection.</span>
              </h2>
              <p className="text-sm text-[#918A80] mt-3">
                Discover pieces worth adding to your everyday.
              </p>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold hover:text-[#B66A4B] transition"
            >
              View all products <ArrowUpRight size={17} />
            </Link>
          </div>

          {productsLoading ? (
            <div className="flex justify-center items-center py-16">
              <div className="h-9 w-9 border-[3px] border-[#E8D9CE] border-t-[#B66A4B] rounded-full animate-spin" />
              <span className="ml-4 text-sm text-[#77736D]">Loading products...</span>
            </div>
          ) : productsError ? (
            <div className="text-center py-12 bg-[#F7F4EF] rounded-2xl">
              <p className="text-sm text-red-600">{productsError}</p>
              <button
                onClick={retryProducts}
                className="mt-5 bg-[#20201F] text-white px-6 py-3 rounded-full text-sm hover:bg-[#B66A4B] transition"
              >
                Try Again
              </button>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7">
              {products.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-[#77736D] py-12 bg-[#F7F4EF] rounded-2xl">
              No products available yet.
            </p>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/products"
              className="inline-flex items-center gap-3 border border-[#20201F] text-[#20201F] px-8 py-4 rounded-full text-sm font-semibold hover:bg-[#20201F] hover:text-white transition-all duration-300"
            >
              Discover the collection <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* BRAND PROMOTION */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
        <div className="relative overflow-hidden bg-[#20201F] rounded-[24px] lg:rounded-[32px]">
          <div className="absolute -right-24 -top-32 w-96 h-96 rounded-full border border-white/10" />
          <div className="absolute -right-10 -top-20 w-64 h-64 rounded-full border border-white/10" />

          <div className="relative z-10 px-7 py-14 sm:px-12 sm:py-16 lg:px-20 lg:py-24 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
            <div className="max-w-2xl">
              <p className="text-[10px] uppercase tracking-[3px] text-[#D59A7D] font-semibold">
                Your next favourite is waiting
              </p>

              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.05em] leading-[1.05] text-white mt-5">
                Good finds.
                <br />
                <span className="font-serif italic text-[#D59A7D]">
                  Great feelings.
                </span>
              </h2>

              <p className="text-sm sm:text-base leading-7 text-white/55 mt-6 max-w-lg">
                Make every purchase feel special. Explore our collection
                and discover products you'll love to bring home.
              </p>
            </div>

            <Link
              to="/products"
              className="group shrink-0 inline-flex items-center gap-5 bg-[#F7F4EF] text-[#20201F] px-7 py-4 rounded-full text-sm font-semibold hover:bg-[#B66A4B] hover:text-white transition-all duration-300"
            >
              Start exploring
              <span className="w-8 h-8 rounded-full bg-[#20201F] text-white flex items-center justify-center group-hover:bg-white group-hover:text-[#B66A4B] transition">
                <ArrowUpRight size={17} />
              </span>
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}

export default Home;
