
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
  const [saving, setSaving] = useState(false);

  // Additional product images
  const [galleryProduct, setGalleryProduct] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const [galleryLoading, setGalleryLoading] = useState(false);

  // Direct image uploads
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState("");
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryFilePreviews, setGalleryFilePreviews] = useState([]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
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

      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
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

    if (window.confirm(`Are you sure you want to ${action} this product?`)) {
      try {
        await updateProduct(product.id, {
          is_active: !product.is_active,
        });
      } catch (error) {
        showError("Unable to update product status.");
      }
    }
  }

  // Fetch latest product images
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

  // Upload or replace the main product image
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

  // Upload multiple additional image files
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

  // Add an additional image by URL (existing option)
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

      // Refresh gallery
      const response = await API.get(
        `products/${galleryProduct.id}/`
      );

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

  // Delete an additional image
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

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeProducts = products.filter(
    (product) => product.is_active
  ).length;

  const inactiveProducts = products.length - activeProducts;

  const lowStockProducts = products.filter(
    (product) => Number(product.stock) <= 5
  ).length;

  const inputClass =
    "w-full bg-white border border-[#e7e0d6] rounded-xl px-4 py-3.5 text-sm text-[#20201f] outline-none transition-all placeholder:text-[#aaa39b] focus:border-[#b66a4b] focus:ring-2 focus:ring-[#b66a4b]/10";

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-10 md:py-14">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[#b66a4b] mb-4">
              <Package size={15} />
              <p className="text-xs font-semibold uppercase tracking-[3px]">
                Store Administration
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#20201f]">
              Products<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="text-[#77736d] mt-3 text-sm sm:text-base">
              Manage your products, inventory and availability.
            </p>
          </div>

          <button
            onClick={() => {
              setForm({
                ...emptyForm,
                category: categories[0]?.name || "",
              });
              setEditId(null);
              setShowForm(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center justify-center gap-3 bg-[#20201f] !text-white px-6 py-3.5 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition-all duration-300"
          >
            <Plus size={18} />
            Add New Product
            <ArrowUpRight size={16} />
          </button>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {[
            {
              label: "Total Products",
              value: products.length,
              icon: Package,
            },
            {
              label: "Active Products",
              value: activeProducts,
              icon: Power,
            },
            {
              label: "Inactive Products",
              value: inactiveProducts,
              icon: Boxes,
            },
            {
              label: "Low Stock Items",
              value: lowStockProducts,
              icon: AlertCircle,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-white border border-[#e7e0d6] rounded-2xl p-6"
              >
                <div className="w-11 h-11 rounded-xl bg-[#f3e9df] flex items-center justify-center">
                  <Icon size={21} className="text-[#b66a4b]" />
                </div>

                <p className="text-sm text-[#77736d] mt-5">
                  {item.label}
                </p>

                <h2 className="text-3xl font-semibold text-[#20201f] mt-1">
                  {item.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Product Form */}
        {showForm && (
          <div className="bg-white border border-[#e7e0d6] rounded-2xl mt-10 overflow-hidden">
            <div className="flex items-center justify-between p-6 sm:p-8 border-b border-[#eee9e1]">
              <div>
                <p className="text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                  Product Details
                </p>

                <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f] mt-2">
                  {editId ? "Edit Product" : "Add New Product"}
                </h2>

                <p className="text-sm text-[#77736d] mt-1">
                  Enter the information for your store product.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setForm(emptyForm);
                  setEditId(null);
                }}
                className="w-10 h-10 rounded-full bg-[#f7f4ef] flex items-center justify-center text-[#77736d] hover:bg-[#eee5da] hover:text-[#20201f] transition"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-5"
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
                  <div className="mt-4 flex items-center gap-4">
                    <img
                      src={form.image}
                      alt="Product preview"
                      className="w-20 h-20 object-cover rounded-xl border border-[#e7e0d6]"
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

              <div className="md:col-span-2 flex flex-col-reverse sm:flex-row gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyForm);
                    setEditId(null);
                  }}
                  className="px-7 py-3.5 rounded-full border border-[#ded7cd] text-[#77736d] text-sm font-medium hover:bg-[#f7f4ef] transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={categories.length === 0 || saving}
                  className="flex-1 bg-[#20201f] !text-white px-7 py-3.5 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50 disabled:cursor-not-allowed"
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

        {/* Product List */}
        <section className="mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                Inventory
              </p>

              <h2 className="text-2xl font-semibold text-[#20201f] mt-2">
                All Products
              </h2>

              <p className="text-sm text-[#77736d] mt-2">
                {products.length} products in your inventory.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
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
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-2xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#eee9e1] flex items-center justify-between">
              <h3 className="font-semibold text-[#20201f]">
                Product Inventory
              </h3>

              <span className="text-xs text-[#77736d] bg-[#f7f4ef] px-3 py-1.5 rounded-full">
                {filteredProducts.length} Results
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-16 px-5 text-center">
                <div className="w-14 h-14 bg-[#f7f4ef] rounded-2xl flex items-center justify-center mx-auto">
                  <Package size={25} className="text-[#b66a4b]" />
                </div>

                <h3 className="text-lg font-semibold text-[#20201f] mt-5">
                  {search ? "No matching products" : "No products available"}
                </h3>

                <p className="text-sm text-[#77736d] mt-2">
                  {search
                    ? "Try searching with another product name or category."
                    : "Add your first product to start building your inventory."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[950px]">
                  <thead>
                    <tr className="bg-[#faf8f4] text-[#77736d] text-xs uppercase tracking-wider">
                      <th className="px-6 py-5 font-semibold">Product</th>
                      <th className="px-6 py-5 font-semibold">Category</th>
                      <th className="px-6 py-5 font-semibold">Price</th>
                      <th className="px-6 py-5 font-semibold">Stock</th>
                      <th className="px-6 py-5 font-semibold">Status</th>
                      <th className="px-6 py-5 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="border-t border-[#eee9e1] hover:bg-[#faf8f4] transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            {(product.uploaded_image || product.image) ? (
                              <img
                                src={product.uploaded_image || product.image}
                                alt={product.name}
                                className="w-12 h-12 rounded-xl object-cover bg-[#f7f4ef] border border-[#eee9e1]"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-[#f3e9df] flex items-center justify-center">
                                <Package size={20} className="text-[#b66a4b]" />
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-sm text-[#20201f]">
                                {product.name}
                              </p>
                              <p className="text-xs text-[#aaa39b] mt-1">
                                Product #{product.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-[#77736d]">
                          {product.category || "Not assigned"}
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-[#20201f]">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </td>

                        <td className="px-6 py-4">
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

                        <td className="px-6 py-4">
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

                        <td className="px-6 py-4">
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
            )}
          </div>
        </section>

        {/* Product Image Gallery Modal */}
        {galleryProduct && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">

              {/* Modal Header */}
              <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-5 sm:p-6 border-b border-[#eee9e1]">
                <div>
                  <p className="text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                    Product Gallery
                  </p>

                  <h2 className="text-xl font-semibold text-[#20201f] mt-2">
                    {galleryProduct.name}
                  </h2>

                  <p className="text-xs text-[#77736d] mt-1">
                    Add and manage additional product images.
                  </p>
                </div>

                <button
                  onClick={() => setGalleryProduct(null)}
                  className="w-10 h-10 rounded-full bg-[#f7f4ef] flex items-center justify-center text-[#77736d] hover:bg-[#eee5da] transition"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="p-5 sm:p-6">

                {/* Main Product Image */}
                <div className="mb-6">
                  <p className="text-sm font-semibold text-[#20201f] mb-3">
                    Main Product Image
                  </p>

                  {(galleryProduct.uploaded_image || galleryProduct.image) ? (
                    <div className="flex items-center gap-4 bg-[#faf8f4] p-3 rounded-xl border border-[#e7e0d6]">
                      <img
                        src={galleryProduct.uploaded_image || galleryProduct.image}
                        alt={galleryProduct.name}
                        className="w-20 h-20 object-contain rounded-lg bg-white"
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
                    <p className="text-sm text-[#77736d]">
                      No main image added.
                    </p>
                  )}
                </div>

                {/* Upload Main Product Image */}
                <div className="mb-6 bg-[#faf8f4] border border-[#e7e0d6] rounded-xl p-4 sm:p-5">
                  <h3 className="font-semibold text-[#20201f] mb-3">
                    Upload Main Image From Computer
                  </h3>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setMainImageFile(file);
                      setMainImagePreview(file ? URL.createObjectURL(file) : "");
                    }}
                    className={inputClass}
                  />
                  {mainImagePreview && (
                    <img
                      src={mainImagePreview}
                      alt="Main image preview"
                      className="mt-4 w-24 h-24 object-contain rounded-xl border border-[#e7e0d6] bg-white p-2"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleMainImageUpload}
                    disabled={!mainImageFile || imageLoading}
                    className="mt-4 bg-[#20201f] !text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50"
                  >
                    {imageLoading ? "Uploading..." : "Upload Main Image"}
                  </button>
                </div>

                {/* Upload Multiple Gallery Images */}
                <div className="mb-6 bg-[#faf8f4] border border-[#e7e0d6] rounded-xl p-4 sm:p-5">
                  <h3 className="font-semibold text-[#20201f] mb-3">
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
                    className={inputClass}
                  />
                  {galleryFilePreviews.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
                      {galleryFilePreviews.map((preview, index) => (
                        <div key={`${preview.name}-${index}`} className="min-w-0">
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
                    className="mt-4 bg-[#20201f] !text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50"
                  >
                    {imageLoading ? "Uploading..." : `Upload ${galleryFiles.length || ""} Images`}
                  </button>
                </div>

                {/* Add Image Form (URL option retained) */}
                <form
                  onSubmit={handleAddImage}
                  className="bg-[#faf8f4] border border-[#e7e0d6] rounded-xl p-4 sm:p-5"
                >
                  <h3 className="font-semibold text-[#20201f] mb-4">
                    Add Additional Image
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
                      <div className="flex items-center gap-3">
                        <img
                          src={imageUrl}
                          alt="New image preview"
                          className="w-16 h-16 object-contain rounded-lg border border-[#e7e0d6] bg-white"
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
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[#20201f]">
                      Additional Images
                    </h3>

                    <span className="text-xs text-[#77736d] bg-[#f7f4ef] px-3 py-1.5 rounded-full">
                      {galleryImages.length} Images
                    </span>
                  </div>

                  {galleryLoading ? (
                    <p className="text-sm text-[#77736d] py-8 text-center">
                      Loading images...
                    </p>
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
                        Add images using the form above.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {galleryImages.map((image) => (
                        <div
                          key={image.id}
                          className="border border-[#e7e0d6] rounded-xl overflow-hidden bg-white"
                        >
                          <div className="h-32 bg-[#faf8f4] flex items-center justify-center p-2">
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
                                className="text-[#b66a4b] hover:text-[#20201f]"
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
              <div className="p-5 border-t border-[#eee9e1] flex justify-end">
                <button
                  onClick={() => setGalleryProduct(null)}
                  className="px-6 py-3 rounded-full bg-[#20201f] !text-white text-sm font-medium hover:bg-[#b66a4b] transition"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-14 pt-6 border-t border-[#ded7cd] flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#999188]">
          <p>ShopEase Product Administration</p>
          <p>Keep your inventory organized and up to date.</p>
        </div>
      </div>
    </div>
  );
}

export default ProductManagement;
