
import { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Power,
  Package,
  Search,
  Image as ImageIcon,
  ArrowUpRight,
  Boxes,
  IndianRupee,
  AlertCircle,
  Images,
  ExternalLink,
  Filter,
  RefreshCw,
} from "lucide-react";

import { useProducts } from "../../context/ProductContext";
import { useCategories } from "../../context/CategoryContext";
import { showError } from "../../utils/notify";
import API from "../../api/axios";

function ProductManagement() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useProducts();

  const { categories } = useCategories();

  const emptyForm = {
    name: "",
    description: "",
    category: "",
    price: "",
    stock: "",
    image: "",
  };

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [saving, setSaving] = useState(false);

  // Product gallery
  const [galleryProduct, setGalleryProduct] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const [galleryLoading, setGalleryLoading] = useState(false);

  // Image uploads
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState("");
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryFilePreviews, setGalleryFilePreviews] = useState([]);

  const inputClass =
    "w-full min-w-0 bg-white border border-[#e7e0d6] rounded-xl px-4 py-3 text-sm text-[#20201f] outline-none transition-all placeholder:text-[#aaa39b] focus:border-[#b66a4b] focus:ring-2 focus:ring-[#b66a4b]/10";

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
  }

  function openAddForm() {
    setForm({
      ...emptyForm,
      category: categories[0]?.name || "",
    });
    setEditId(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const productData = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      setSaving(true);

      if (editId) {
        await updateProduct(editId, productData);
      } else {
        await addProduct(productData);
      }

      resetForm();
    } catch (error) {
      showError(
        error.response?.data
          ? JSON.stringify(error.response.data)
          : error.message || "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(product) {
    setForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "",
      price: product.price || "",
      stock: product.stock ?? 0,
      image: product.image || "",
    });

    setEditId(product.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this product?")) {
      deleteProduct(id);
    }
  }

  async function handleToggleStatus(product) {
    const action = product.is_active ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this product?`)) {
      return;
    }

    try {
      await updateProduct(product.id, {
        is_active: !product.is_active,
      });
    } catch (error) {
      showError("Unable to update product status.");
    }
  }

  // Open product image gallery
  async function openGallery(product) {
    setGalleryProduct(product);
    setGalleryImages([]);
    setImageUrl("");
    setImageAlt("");
    setMainImageFile(null);
    setMainImagePreview("");
    setGalleryFiles([]);
    setGalleryFilePreviews([]);
    setGalleryLoading(true);

    try {
      const response = await API.get(`products/${product.id}/`);
      setGalleryProduct(response.data);
      setGalleryImages(response.data.additional_images || []);
    } catch (error) {
      showError("Unable to load product images.");
      setGalleryProduct(null);
    } finally {
      setGalleryLoading(false);
    }
  }

  function closeGallery() {
    setGalleryProduct(null);
    setGalleryImages([]);
    setMainImageFile(null);
    setMainImagePreview("");
    setGalleryFiles([]);
    setGalleryFilePreviews([]);
    setImageUrl("");
    setImageAlt("");
  }

  // Upload main product image
  async function handleMainImageUpload() {
    if (!mainImageFile || !galleryProduct) return;

    try {
      setImageLoading(true);

      const data = new FormData();
      data.append("uploaded_image", mainImageFile);

      const response = await API.patch(
        `products/${galleryProduct.id}/`,
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setGalleryProduct(response.data);
      setMainImageFile(null);
      setMainImagePreview("");
    } catch (error) {
      showError(
        error.response?.data
          ? JSON.stringify(error.response.data)
          : "Unable to upload main image."
      );
    } finally {
      setImageLoading(false);
    }
  }

  // Upload multiple gallery images
  async function handleGalleryFileUpload() {
    if (!galleryFiles.length || !galleryProduct) return;

    try {
      setImageLoading(true);

      for (let index = 0; index < galleryFiles.length; index += 1) {
        const data = new FormData();

        data.append("product", galleryProduct.id);
        data.append("uploaded_image", galleryFiles[index]);
        data.append("alt_text", galleryFiles[index].name);
        data.append("sort_order", galleryImages.length + index + 1);

        await API.post("product-images/", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      const response = await API.get(`products/${galleryProduct.id}/`);

      setGalleryProduct(response.data);
      setGalleryImages(response.data.additional_images || []);
      setGalleryFiles([]);
      setGalleryFilePreviews([]);
    } catch (error) {
      showError(
        error.response?.data
          ? JSON.stringify(error.response.data)
          : "Unable to upload gallery images."
      );
    } finally {
      setImageLoading(false);
    }
  }

  // Add image using URL
  async function handleAddImage(e) {
    e.preventDefault();

    if (!imageUrl.trim()) {
      showError("Please enter an image URL.");
      return;
    }

    try {
      setImageLoading(true);

      const nextOrder = galleryImages.length + 1;

      await API.post("product-images/", {
        product: galleryProduct.id,
        image: imageUrl.trim(),
        alt_text: imageAlt.trim(),
        sort_order: nextOrder,
      });

      const response = await API.get(
        `products/${galleryProduct.id}/`
      );

      setGalleryProduct(response.data);
      setGalleryImages(response.data.additional_images || []);
      setImageUrl("");
      setImageAlt("");
    } catch (error) {
      showError(
        error.response?.data
          ? JSON.stringify(error.response.data)
          : "Unable to add image."
      );
    } finally {
      setImageLoading(false);
    }
  }

  // Delete gallery image
  async function handleDeleteImage(imageId) {
    if (!window.confirm("Are you sure you want to delete this image?")) {
      return;
    }

    try {
      setImageLoading(true);

      await API.delete(`product-images/${imageId}/`);

      setGalleryImages((previousImages) =>
        previousImages.filter((image) => image.id !== imageId)
      );
    } catch (error) {
      showError("Unable to delete image.");
    } finally {
      setImageLoading(false);
    }
  }

  // Product filtering and sorting
  const filteredProducts = products
    .filter((product) => {
      const searchText =
        `${product.name || ""} ${product.category || ""}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" ||
        product.category === categoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "name-asc") {
        return (a.name || "").localeCompare(b.name || "");
      }

      if (sortBy === "name-desc") {
        return (b.name || "").localeCompare(a.name || "");
      }

      if (sortBy === "price-low") {
        return Number(a.price) - Number(b.price);
      }

      if (sortBy === "price-high") {
        return Number(b.price) - Number(a.price);
      }

      if (sortBy === "stock-low") {
        return Number(a.stock) - Number(b.stock);
      }

      return Number(b.id) - Number(a.id);
    });

  const activeProducts = products.filter(
    (product) => product.is_active
  ).length;

  const inactiveProducts = products.length - activeProducts;

  const lowStockProducts = products.filter(
    (product) => Number(product.stock) <= 5
  ).length;

  const overviewCards = [
    {
      label: "Total Products",
      value: products.length,
      icon: Package,
      color: "text-[#b66a4b]",
      bg: "bg-[#f3e9df]",
    },
    {
      label: "Active Products",
      value: activeProducts,
      icon: Power,
      color: "text-[#397344]",
      bg: "bg-[#e7f2e8]",
    },
    {
      label: "Inactive Products",
      value: inactiveProducts,
      icon: Boxes,
      color: "text-[#77736d]",
      bg: "bg-[#f3f0eb]",
    },
    {
      label: "Low Stock Items",
      value: lowStockProducts,
      icon: AlertCircle,
      color: "text-[#b34e43]",
      bg: "bg-[#f9e8e6]",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7f4ef]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-7 sm:py-10 lg:py-14">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[#b66a4b] mb-3 sm:mb-4">
              <Package size={15} />
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[2px] sm:tracking-[3px]">
                Store Administration
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#20201f]">
              Products<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="text-[#77736d] mt-2 sm:mt-3 text-sm sm:text-base">
              Manage your products, inventory and availability.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 sm:gap-3 bg-[#20201f] !text-white px-5 sm:px-6 py-3 sm:py-3.5 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition-all duration-300"
          >
            <Plus size={18} />
            Add New Product
            <ArrowUpRight size={16} />
          </button>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-7 sm:mt-10">
          {overviewCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-white border border-[#e7e0d6] rounded-xl sm:rounded-2xl p-3.5 sm:p-5 lg:p-6"
              >
                <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl ${item.bg} flex items-center justify-center`}>
                  <Icon size={19} className={item.color} />
                </div>

                <p className="text-[11px] sm:text-sm text-[#77736d] mt-3 sm:mt-5">
                  {item.label}
                </p>

                <h2 className="text-2xl sm:text-3xl font-semibold text-[#20201f] mt-1">
                  {item.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Add / Edit Product Form */}
        {showForm && (
          <div className="bg-white border border-[#e7e0d6] rounded-2xl mt-7 sm:mt-10 overflow-hidden shadow-sm">
            <div className="flex items-start justify-between gap-4 p-4 sm:p-6 lg:p-8 border-b border-[#eee9e1]">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                  Product Details
                </p>

                <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f] mt-2">
                  {editId ? "Edit Product" : "Add New Product"}
                </h2>

                <p className="text-xs sm:text-sm text-[#77736d] mt-1">
                  Enter the information for your store product.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full bg-[#f7f4ef] flex items-center justify-center text-[#77736d] hover:bg-[#eee5da] hover:text-[#20201f] transition"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
            >
              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Product Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select Category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Price (₹) *
                </label>
                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999188]"
                  />
                  <input
                    name="price"
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    required
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Stock Quantity *
                </label>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="Enter available stock"
                  required
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Product Image URL
                </label>
                <div className="relative">
                  <ImageIcon
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999188]"
                  />
                  <input
                    name="image"
                    type="url"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/product-image.jpg"
                    className={`${inputClass} pl-11`}
                  />
                </div>

                {form.image && (
                  <div className="mt-4 flex items-center gap-3">
                    <img
                      src={form.image}
                      alt="Product preview"
                      className="w-20 h-20 object-cover rounded-xl border border-[#e7e0d6] bg-[#faf8f4]"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <p className="text-xs text-[#77736d]">
                      Image preview
                    </p>
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Product Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Write a description for your product..."
                  rows="4"
                  className={`${inputClass} resize-y`}
                />
              </div>

              {categories.length === 0 && (
                <div className="md:col-span-2 bg-[#fbf3e9] border border-[#ead8c5] rounded-xl p-4 text-sm text-[#98623f]">
                  Please add a category before adding products.
                </div>
              )}

              <div className="md:col-span-2 flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-[#ded7cd] text-[#77736d] text-sm font-medium hover:bg-[#f7f4ef] transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={categories.length === 0 || saving}
                  className="w-full sm:flex-1 bg-[#20201f] !text-white px-7 py-3.5 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving
                    ? "Saving..."
                    : editId
                    ? "Update Product"
                    : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Product Inventory */}
        <section className="mt-9 sm:mt-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5 sm:mb-6">
            <div>
              <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                Inventory
              </p>

              <h2 className="text-2xl font-semibold text-[#20201f] mt-2">
                All Products
              </h2>

              <p className="text-sm text-[#77736d] mt-2">
                {products.length} products in your inventory.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full lg:max-w-[720px]">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999188]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className={`${inputClass} pl-11`}
                />
              </div>

              <div className="relative">
                <Filter
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999188] pointer-events-none"
                />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className={`${inputClass} pl-9 pr-3`}
                >
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={inputClass}
              >
                <option value="newest">Newest First</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="stock-low">Stock: Low to High</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-5 lg:p-6 border-b border-[#eee9e1] flex items-center justify-between gap-3">
              <h3 className="font-semibold text-sm sm:text-base text-[#20201f]">
                Product Inventory
              </h3>

              <div className="flex items-center gap-2">
                {(search || categoryFilter !== "all" || sortBy !== "newest") && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setCategoryFilter("all");
                      setSortBy("newest");
                    }}
                    className="text-xs text-[#b66a4b] hover:text-[#20201f] flex items-center gap-1"
                  >
                    <RefreshCw size={12} />
                    Reset
                  </button>
                )}

                <span className="text-xs text-[#77736d] bg-[#f7f4ef] px-3 py-1.5 rounded-full whitespace-nowrap">
                  {filteredProducts.length} Results
                </span>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-14 sm:py-16 px-5 text-center">
                <div className="w-14 h-14 bg-[#f7f4ef] rounded-2xl flex items-center justify-center mx-auto">
                  <Package size={25} className="text-[#b66a4b]" />
                </div>

                <h3 className="text-lg font-semibold text-[#20201f] mt-5">
                  {search || categoryFilter !== "all"
                    ? "No matching products"
                    : "No products available"}
                </h3>

                <p className="text-sm text-[#77736d] mt-2 max-w-sm mx-auto">
                  {search || categoryFilter !== "all"
                    ? "Try changing your search or category filter."
                    : "Add your first product to start building your inventory."}
                </p>

                {(search || categoryFilter !== "all") && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setCategoryFilter("all");
                    }}
                    className="mt-4 text-sm font-medium text-[#b66a4b] hover:text-[#20201f]"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Mobile Product Cards */}
                <div className="grid grid-cols-1 sm:hidden gap-3 p-3">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      className="border border-[#eee9e1] rounded-xl p-3 bg-white"
                    >
                      <div className="flex items-start gap-3">
                        {product.uploaded_image || product.image ? (
                          <img
                            src={product.uploaded_image || product.image}
                            alt={product.name}
                            className="w-20 h-20 shrink-0 rounded-xl object-cover bg-[#f7f4ef] border border-[#eee9e1]"
                          />
                        ) : (
                          <div className="w-20 h-20 shrink-0 rounded-xl bg-[#f3e9df] flex items-center justify-center">
                            <Package size={25} className="text-[#b66a4b]" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-sm text-[#20201f] break-words">
                            {product.name}
                          </h4>

                          <p className="text-xs text-[#999188] mt-1">
                            Product #{product.id}
                          </p>

                          <p className="text-base font-semibold text-[#b66a4b] mt-2">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                        <div className="bg-[#faf8f4] rounded-lg p-2.5 min-w-0">
                          <p className="text-[#999188]">Category</p>
                          <p className="font-medium text-[#353330] mt-1 truncate">
                            {product.category || "Not assigned"}
                          </p>
                        </div>

                        <div className="bg-[#faf8f4] rounded-lg p-2.5">
                          <p className="text-[#999188]">Stock</p>
                          <p
                            className={`font-semibold mt-1 ${
                              Number(product.stock) <= 5
                                ? "text-[#b66a4b]"
                                : "text-[#353330]"
                            }`}
                          >
                            {product.stock}
                            {Number(product.stock) <= 5 && " · Low Stock"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-[#eee9e1]">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold ${
                            product.is_active
                              ? "bg-[#e7f2e8] text-[#397344]"
                              : "bg-[#f9e8e6] text-[#b34e43]"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {product.is_active ? "Active" : "Inactive"}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openGallery(product)}
                            className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#b66a4b] flex items-center justify-center"
                            title="Manage images"
                            aria-label="Manage images"
                          >
                            <Images size={16} />
                          </button>

                          <button
                            onClick={() => handleEdit(product)}
                            className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#426b9e] flex items-center justify-center"
                            title="Edit product"
                            aria-label="Edit product"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(product)}
                            className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#397344] flex items-center justify-center"
                            title={product.is_active ? "Deactivate" : "Activate"}
                            aria-label={product.is_active ? "Deactivate product" : "Activate product"}
                          >
                            <Power size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(product.id)}
                            className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#b34e43] flex items-center justify-center"
                            title="Delete product"
                            aria-label="Delete product"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tablet and Desktop Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left min-w-[850px]">
                    <thead>
                      <tr className="bg-[#faf8f4] text-[#77736d] text-xs uppercase tracking-wider">
                        <th className="px-5 lg:px-6 py-5 font-semibold">Product</th>
                        <th className="px-5 lg:px-6 py-5 font-semibold">Category</th>
                        <th className="px-5 lg:px-6 py-5 font-semibold">Price</th>
                        <th className="px-5 lg:px-6 py-5 font-semibold">Stock</th>
                        <th className="px-5 lg:px-6 py-5 font-semibold">Status</th>
                        <th className="px-5 lg:px-6 py-5 font-semibold">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="border-t border-[#eee9e1] hover:bg-[#faf8f4] transition-colors"
                        >
                          <td className="px-5 lg:px-6 py-4">
                            <div className="flex items-center gap-3 lg:gap-4">
                              {product.uploaded_image || product.image ? (
                                <img
                                  src={product.uploaded_image || product.image}
                                  alt={product.name}
                                  className="w-12 h-12 rounded-xl object-cover bg-[#f7f4ef] border border-[#eee9e1] shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 shrink-0 rounded-xl bg-[#f3e9df] flex items-center justify-center">
                                  <Package size={20} className="text-[#b66a4b]" />
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="font-semibold text-sm text-[#20201f]">
                                  {product.name}
                                </p>
                                <p className="text-xs text-[#aaa39b] mt-1">
                                  Product #{product.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 lg:px-6 py-4 text-sm text-[#77736d]">
                            {product.category || "Not assigned"}
                          </td>

                          <td className="px-5 lg:px-6 py-4 text-sm font-semibold text-[#20201f] whitespace-nowrap">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </td>

                          <td className="px-5 lg:px-6 py-4">
                            <span
                              className={`text-sm font-medium ${
                                Number(product.stock) <= 5
                                  ? "text-[#b66a4b]"
                                  : "text-[#353330]"
                              }`}
                            >
                              {product.stock}
                            </span>

                            {Number(product.stock) <= 5 && (
                              <p className="text-[10px] text-[#b66a4b] mt-1">
                                Low stock
                              </p>
                            )}
                          </td>

                          <td className="px-5 lg:px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                                product.is_active
                                  ? "bg-[#e7f2e8] text-[#397344]"
                                  : "bg-[#f9e8e6] text-[#b34e43]"
                              }`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {product.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-5 lg:px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openGallery(product)}
                                className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#b66a4b] flex items-center justify-center hover:bg-[#fbefe5] transition"
                                title="Manage product images"
                              >
                                <Images size={16} />
                              </button>

                              <button
                                onClick={() => handleEdit(product)}
                                className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#77736d] flex items-center justify-center hover:bg-[#e8effa] hover:text-[#426b9e] transition"
                                title="Edit product"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => handleToggleStatus(product)}
                                className={`w-9 h-9 rounded-lg flex items-center justify-center transition ${
                                  product.is_active
                                    ? "bg-[#f3f0eb] text-[#b66a4b] hover:bg-[#fbefe5]"
                                    : "bg-[#f3f0eb] text-[#397344] hover:bg-[#e7f2e8]"
                                }`}
                                title={product.is_active ? "Deactivate" : "Activate"}
                              >
                                <Power size={16} />
                              </button>

                              <button
                                onClick={() => handleDelete(product.id)}
                                className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#b34e43] flex items-center justify-center hover:bg-[#f9e8e6] transition"
                                title="Delete product"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Product Image Gallery Modal */}
        {galleryProduct && (
          <div
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-2 sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeGallery();
              }
            }}
          >
            <div className="bg-white w-full max-w-3xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white z-10 flex items-start justify-between gap-3 p-4 sm:p-6 border-b border-[#eee9e1]">
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                    Product Gallery
                  </p>

                  <h2 className="text-lg sm:text-xl font-semibold text-[#20201f] mt-2 break-words">
                    {galleryProduct.name}
                  </h2>

                  <p className="text-xs text-[#77736d] mt-1">
                    Add and manage additional product images.
                  </p>
                </div>

                <button
                  onClick={closeGallery}
                  className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full bg-[#f7f4ef] flex items-center justify-center text-[#77736d] hover:bg-[#eee5da] transition"
                  aria-label="Close gallery"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="p-4 sm:p-6">
                {/* Main Product Image */}
                <div className="mb-6">
                  <p className="text-sm font-semibold text-[#20201f] mb-3">
                    Main Product Image
                  </p>

                  {(galleryProduct.uploaded_image || galleryProduct.image) ? (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 bg-[#faf8f4] p-3 rounded-xl border border-[#e7e0d6]">
                      <img
                        src={galleryProduct.uploaded_image || galleryProduct.image}
                        alt={galleryProduct.name}
                        className="w-full sm:w-24 h-40 sm:h-24 object-contain rounded-lg bg-white"
                      />

                      <div>
                        <p className="text-sm font-medium text-[#20201f]">
                          Primary Image
                        </p>
                        <p className="text-xs text-[#77736d] mt-1">
                          This is the main image displayed first in the gallery.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-[#77736d] bg-[#faf8f4] rounded-xl p-4">
                      No main image added.
                    </p>
                  )}
                </div>

                {/* Upload Main Product Image */}
                <div className="mb-5 sm:mb-6 bg-[#faf8f4] border border-[#e7e0d6] rounded-xl p-4 sm:p-5">
                  <h3 className="font-semibold text-sm sm:text-base text-[#20201f] mb-3">
                    Upload Main Image From Computer
                  </h3>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setMainImageFile(file);
                      setMainImagePreview(
                        file ? URL.createObjectURL(file) : ""
                      );
                    }}
                    className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-[#f3e9df] file:px-3 file:py-2 file:text-xs file:font-medium file:text-[#8f553c]`}
                  />

                  {mainImagePreview && (
                    <div className="mt-4 flex items-center gap-3">
                      <img
                        src={mainImagePreview}
                        alt="Main image preview"
                        className="w-20 h-20 object-contain rounded-xl border border-[#e7e0d6] bg-white p-2"
                      />
                      <p className="text-xs text-[#77736d] break-all">
                        {mainImageFile?.name}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleMainImageUpload}
                    disabled={!mainImageFile || imageLoading}
                    className="w-full sm:w-auto mt-4 bg-[#20201f] !text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {imageLoading ? "Uploading..." : "Upload Main Image"}
                  </button>
                </div>

                {/* Upload Multiple Gallery Images */}
                <div className="mb-5 sm:mb-6 bg-[#faf8f4] border border-[#e7e0d6] rounded-xl p-4 sm:p-5">
                  <h3 className="font-semibold text-sm sm:text-base text-[#20201f] mb-3">
                    Upload Additional Images From Computer
                  </h3>

                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setGalleryFiles(files);

                      setGalleryFilePreviews(
                        files.map((file) => ({
                          name: file.name,
                          url: URL.createObjectURL(file),
                        }))
                      );
                    }}
                    className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-[#f3e9df] file:px-3 file:py-2 file:text-xs file:font-medium file:text-[#8f553c]`}
                  />

                  {galleryFilePreviews.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
                      {galleryFilePreviews.map((preview, index) => (
                        <div
                          key={`${preview.name}-${index}`}
                          className="min-w-0"
                        >
                          <img
                            src={preview.url}
                            alt={preview.name}
                            className="w-full h-20 object-contain rounded-lg border border-[#e7e0d6] bg-white p-1"
                          />
                          <p className="text-[10px] text-[#77736d] truncate mt-1">
                            {preview.name}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleGalleryFileUpload}
                    disabled={!galleryFiles.length || imageLoading}
                    className="w-full sm:w-auto mt-4 bg-[#20201f] !text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {imageLoading
                      ? "Uploading..."
                      : `Upload ${galleryFiles.length || ""} Images`}
                  </button>
                </div>

                {/* Add Image Using URL */}
                <form
                  onSubmit={handleAddImage}
                  className="bg-[#faf8f4] border border-[#e7e0d6] rounded-xl p-4 sm:p-5"
                >
                  <h3 className="font-semibold text-sm sm:text-base text-[#20201f] mb-4">
                    Add Additional Image Using URL
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#353330] mb-2">
                        Image URL *
                      </label>

                      <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://example.com/product-image.jpg"
                        required
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#353330] mb-2">
                        Image Description (Optional)
                      </label>

                      <input
                        type="text"
                        value={imageAlt}
                        onChange={(e) => setImageAlt(e.target.value)}
                        placeholder="Example: Side View"
                        className={inputClass}
                      />
                    </div>

                    {imageUrl && (
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={imageUrl}
                          alt="New image preview"
                          className="w-16 h-16 shrink-0 object-contain rounded-lg border border-[#e7e0d6] bg-white"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        <p className="text-xs text-[#77736d]">
                          Image preview
                        </p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={imageLoading || !imageUrl.trim()}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#20201f] !text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50"
                    >
                      <Plus size={17} />
                      {imageLoading ? "Please wait..." : "Add Image"}
                    </button>
                  </div>
                </form>

                {/* Existing Additional Images */}
                <div className="mt-7">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h3 className="font-semibold text-[#20201f]">
                      Additional Images
                    </h3>

                    <span className="text-xs text-[#77736d] bg-[#f7f4ef] px-3 py-1.5 rounded-full whitespace-nowrap">
                      {galleryImages.length} Images
                    </span>
                  </div>

                  {galleryLoading ? (
                    <div className="py-10 text-center">
                      <p className="text-sm text-[#77736d]">
                        Loading images...
                      </p>
                    </div>
                  ) : galleryImages.length === 0 ? (
                    <div className="text-center py-10 border border-dashed border-[#ded7cd] rounded-xl">
                      <ImageIcon
                        size={28}
                        className="mx-auto text-[#b66a4b]"
                      />
                      <p className="text-sm font-medium text-[#20201f] mt-3">
                        No additional images
                      </p>
                      <p className="text-xs text-[#77736d] mt-1">
                        Add images using the options above.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                      {galleryImages.map((image) => (
                        <div
                          key={image.id}
                          className="min-w-0 border border-[#e7e0d6] rounded-xl overflow-hidden bg-white"
                        >
                          <div className="h-28 sm:h-32 bg-[#faf8f4] flex items-center justify-center p-2">
                            <img
                              src={image.uploaded_image || image.image}
                              alt={image.alt_text || galleryProduct.name}
                              className="w-full h-full object-contain"
                            />
                          </div>

                          <div className="p-3">
                            <p className="text-xs text-[#77736d] truncate mb-2">
                              {image.alt_text || "Product Image"}
                            </p>

                            <div className="flex items-center justify-between">
                              <a
                                href={image.uploaded_image || image.image}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#b66a4b] hover:text-[#20201f] p-2"
                                title="Open image"
                              >
                                <ExternalLink size={16} />
                              </a>

                              <button
                                onClick={() => handleDeleteImage(image.id)}
                                disabled={imageLoading}
                                className="text-[#b34e43] hover:bg-[#f9e8e6] p-2 rounded-lg transition disabled:opacity-50"
                                title="Delete image"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-white p-4 sm:p-5 border-t border-[#eee9e1] flex justify-end">
                <button
                  onClick={closeGallery}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#20201f] !text-white text-sm font-medium hover:bg-[#b66a4b] transition"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-10 sm:mt-14 pt-6 border-t border-[#ded7cd] flex flex-col sm:flex-row justify-between gap-2 sm:gap-3 text-xs text-[#999188]">
          <p>ShopEase Product Administration</p>
          <p>Keep your inventory organized and up to date.</p>
        </div>
      </div>
    </div>
  );
}

export default ProductManagement;
