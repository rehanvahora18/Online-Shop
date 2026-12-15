
import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import { useProducts } from "../context/ProductContext";
import { useCategories } from "../context/CategoryContext";

function Products() {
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

  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  // URL se category automatically select karo
  useEffect(() => {
    const selectedCategory = searchParams.get("category");

    if (selectedCategory) {
      const matchedCategory = categories.find(
        (item) =>
          item.name.toLowerCase() === selectedCategory.toLowerCase()
      );

      setCategory(matchedCategory ? matchedCategory.name : "All");
    } else {
      setCategory("All");
    }
  }, [searchParams, categories]);

  const categoryOptions = [
    "All",
    ...categories.map((item) => item.name),
  ];

  // Search, category and sorting
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [products, search, category, sort]);

  // Category change hone par URL update karo
  const handleCategoryChange = (e) => {
    const selected = e.target.value;

    setCategory(selected);

    const newParams = new URLSearchParams(searchParams);

    if (selected === "All") {
      newParams.delete("category");
    } else {
      newParams.set("category", selected);
    }

    setSearchParams(newParams);
  };

  // Filters clear karo
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
    setSearchParams({});
  };

  const hasActiveFilters =
    search !== "" || category !== "All" || sort !== "default";

  return (
    <main className="min-h-screen bg-[#F7F4EF] text-[#20201F]">

      {/* PAGE HERO */}
      <section className="relative overflow-hidden bg-[#EEE9E1]">

        <div className="absolute -right-20 -top-32 w-96 h-96 rounded-full border border-[#D9D1C6]/70" />
        <div className="absolute -right-5 -top-20 w-64 h-64 rounded-full border border-[#D9D1C6]/70" />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-12 sm:py-16 lg:py-24">

          <div className="max-w-2xl">

            <div className="flex items-center gap-3 mb-5 sm:mb-6">
              <span className="w-8 h-px bg-[#B66A4B]" />

              <p className="text-[9px] sm:text-xs uppercase tracking-[2px] sm:tracking-[3px] font-semibold text-[#B66A4B]">
                The ShopEase collection
              </p>
            </div>

            <h1 className="text-[clamp(2.8rem,8vw,6rem)] font-medium tracking-[-0.055em] leading-[1.02]">
              Find your
              <br />
              next{" "}
              <span className="font-serif italic text-[#B66A4B]">
                favourite.
              </span>
            </h1>

            <p className="text-xs sm:text-base text-[#77736D] leading-6 sm:leading-7 mt-5 sm:mt-6 max-w-lg">
              Explore our collection of thoughtfully selected products.
              Discover quality, style and everyday essentials in one place.
            </p>

            <div className="flex items-center gap-3 mt-6 sm:mt-8 text-xs text-[#77736D]">
              <ShoppingBag size={16} className="text-[#B66A4B]" />
              <span>Explore. Discover. Shop.</span>
            </div>

          </div>
        </div>
      </section>

      {/* PRODUCTS CONTENT */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-10 sm:py-14 lg:py-20">

        {/* SECTION TITLE */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-9">

          <div>
            <p className="text-[9px] sm:text-[10px] uppercase tracking-[2px] sm:tracking-[3px] text-[#B66A4B] font-semibold">
              Made for your lifestyle
            </p>

            <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.04em] mt-2 sm:mt-3">
              All products<span className="text-[#B66A4B]">.</span>
            </h2>
          </div>

          {!productsLoading && !productsError && (
            <p className="text-xs sm:text-sm text-[#918A80]">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "product" : "products"} found
            </p>
          )}

        </div>

        {/* FILTER PANEL */}
        <div className="bg-white border border-[#EAE5DD] rounded-xl sm:rounded-2xl p-3 sm:p-5 mb-7 sm:mb-9">

          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <SlidersHorizontal size={16} className="text-[#B66A4B]" />

            <span className="text-[10px] sm:text-xs uppercase tracking-[1px] sm:tracking-[1.5px] font-semibold">
              Refine your search
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto] gap-2.5 sm:gap-3">

            {/* SEARCH */}
            <div className="relative sm:col-span-2 lg:col-span-1">

              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A09A91]"
              />

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 sm:h-12 bg-[#F7F4EF] border border-transparent rounded-xl pl-11 pr-4 text-xs sm:text-sm text-[#20201F] placeholder:text-[#A09A91] outline-none focus:border-[#B66A4B] focus:bg-white transition"
              />

            </div>

            {/* CATEGORY */}
            <select
              value={category}
              onChange={handleCategoryChange}
              className="w-full h-11 sm:h-12 bg-[#F7F4EF] border border-transparent rounded-xl px-3 sm:px-4 text-xs sm:text-sm text-[#55514C] outline-none focus:border-[#B66A4B] focus:bg-white transition cursor-pointer"
            >
              {categoryOptions.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Categories" : item}
                </option>
              ))}
            </select>

            {/* SORT */}
            <div className="relative">

              <ArrowUpDown
                size={15}
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-[#A09A91] pointer-events-none"
              />

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full h-11 sm:h-12 bg-[#F7F4EF] border border-transparent rounded-xl pl-9 sm:pl-10 pr-2 sm:pr-4 text-xs sm:text-sm text-[#55514C] outline-none focus:border-[#B66A4B] focus:bg-white transition cursor-pointer appearance-none"
              >
                <option value="default">Default Sorting</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>

            </div>

            {/* CLEAR FILTERS */}
            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="h-11 sm:h-12 px-4 sm:px-5 rounded-xl border border-[#EAE5DD] text-xs sm:text-sm font-semibold text-[#77736D] hover:bg-[#20201F] hover:text-white hover:border-[#20201F] disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              <X size={15} />
              Clear
            </button>

          </div>

          {/* ACTIVE FILTERS */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-[#F0ECE6]">

              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#A09A91]">
                Active filters:
              </span>

              {search && (
                <span className="max-w-full break-all text-[10px] sm:text-xs bg-[#F7F4EF] text-[#77736D] px-3 py-1.5 rounded-full">
                  Search: {search}
                </span>
              )}

              {category !== "All" && (
                <span className="text-[10px] sm:text-xs bg-[#F7F4EF] text-[#77736D] px-3 py-1.5 rounded-full">
                  {category}
                </span>
              )}

              {sort !== "default" && (
                <span className="text-[10px] sm:text-xs bg-[#F7F4EF] text-[#77736D] px-3 py-1.5 rounded-full">
                  {sort === "low" ? "Price: Low to High" : "Price: High to Low"}
                </span>
              )}

            </div>
          )}

        </div>

        {/* CATEGORY LOADING / ERROR */}
        {categoriesLoading ? (
          <p className="mb-6 text-xs text-[#918A80]">
            Loading categories...
          </p>
        ) : categoriesError ? (
          <div className="mb-7 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-red-600">
            <span>{categoriesError}</span>

            <button
              onClick={retryCategories}
              className="font-semibold underline underline-offset-4"
            >
              Retry
            </button>
          </div>
        ) : null}

        {/* PRODUCTS */}
        {productsLoading ? (

          <div className="flex justify-center items-center py-20 sm:py-24">
            <div className="h-9 w-9 border-[3px] border-[#E8D9CE] border-t-[#B66A4B] rounded-full animate-spin" />

            <span className="ml-4 text-xs sm:text-sm text-[#77736D]">
              Loading products...
            </span>
          </div>

        ) : productsError ? (

          <div className="py-16 sm:py-20 px-4 text-center bg-white rounded-2xl border border-[#EAE5DD]">

            <div className="w-14 h-14 rounded-full bg-[#F7F4EF] flex items-center justify-center mx-auto text-[#B66A4B]">
              <ShoppingBag size={23} />
            </div>

            <p className="text-xs sm:text-sm text-red-600 mt-5">
              {productsError}
            </p>

            <button
              onClick={retryProducts}
              className="mt-5 bg-[#20201F] text-white px-6 sm:px-7 py-3 rounded-full text-xs sm:text-sm font-semibold hover:bg-[#B66A4B] transition"
            >
              Try Again
            </button>

          </div>

        ) : (

          <>
            {filteredProducts.length > 0 ? (

              <>

                {/* RESPONSIVE PRODUCT GRID */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-7">

                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}

                </div>

                {/* RESULTS INFO */}
                <div className="mt-8 sm:mt-12 pt-5 sm:pt-6 border-t border-[#E5DED4] flex flex-col sm:flex-row justify-between items-center gap-3">

                  <p className="text-[10px] sm:text-xs text-[#918A80]">
                    Showing {filteredProducts.length} of {products.length} products
                  </p>

                  <p className="text-[10px] sm:text-xs text-[#918A80] flex items-center gap-2">
                    <span className="w-5 h-px bg-[#B66A4B]" />
                    Find something you'll love
                  </p>

                </div>

              </>

            ) : (

              <div className="py-16 sm:py-20 px-5 text-center bg-white rounded-xl sm:rounded-2xl border border-[#EAE5DD]">

                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#F7F4EF] flex items-center justify-center mx-auto text-[#B66A4B]">
                  <Search size={25} strokeWidth={1.5} />
                </div>

                <h2 className="text-xl sm:text-2xl font-medium tracking-tight mt-5 sm:mt-6">
                  {products.length === 0
                    ? "No products available yet"
                    : "Nothing found."}
                </h2>

                <p className="text-xs sm:text-sm text-[#918A80] mt-3 max-w-sm mx-auto leading-6">
                  {products.length === 0
                    ? "Products will appear here once they are added."
                    : "We couldn't find any products matching your search. Try changing your filters."}
                </p>

                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="mt-6 sm:mt-7 inline-flex items-center gap-2 bg-[#20201F] text-white px-5 sm:px-6 py-3 rounded-full text-xs sm:text-sm font-semibold hover:bg-[#B66A4B] transition"
                  >
                    Clear all filters
                    <ArrowUpRight size={16} />
                  </button>
                )}

              </div>

            )}
          </>

        )}

      </section>
    </main>
  );
}

export default Products;
