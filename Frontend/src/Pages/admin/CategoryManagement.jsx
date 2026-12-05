
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Tags,
  Search,
  ArrowUpRight,
  Layers3,
  FolderOpen,
  ImagePlus,
} from "lucide-react";
import { useCategories } from "../../context/CategoryContext";
import { showError } from "../../utils/notify";

function CategoryManagement() {
  const { categories, addCategory, updateCategory, deleteCategory } =
    useCategories();

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  // Preview URL cleanup
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  async function handleSubmit(e) {
    e.preventDefault();

    const categoryData = {
      name: name.trim(),
      description: description.trim(),
      image: imageFile,
    };

    try {
      setSaving(true);

      if (editId) {
        await updateCategory(editId, categoryData);
      } else {
        await addCategory(categoryData);
      }

      closeForm();
    } catch (error) {
      showError(
        error.response?.data
          ? JSON.stringify(error.response.data)
          : error.message || "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(category) {
    setEditId(category.id);
    setName(category.name);
    setDescription(category.description || "");
    setImageFile(null);
    setImagePreview(category.image || "");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this category?")) {
      deleteCategory(id).catch((error) => {
        showError(
          error.response?.data
            ? JSON.stringify(error.response.data)
            : "Unable to delete category."
        );
      });
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditId(null);
    setName("");
    setDescription("");
    setImageFile(null);
    setImagePreview("");
  }

  function openNewForm() {
    closeForm();
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filteredCategories = categories.filter((category) =>
    `${category.name} ${category.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const inputClass =
    "w-full rounded-xl border border-[#e7e0d6] bg-white px-4 py-3.5 text-sm text-[#20201f] outline-none transition-all placeholder:text-[#aaa39b] focus:border-[#b66a4b] focus:ring-2 focus:ring-[#b66a4b]/10";

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-10 md:py-14">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[#b66a4b] mb-4">
              <Tags size={15} />
              <p className="text-xs font-semibold uppercase tracking-[3px]">
                Store Administration
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#20201f]">
              Categories<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="text-[#77736d] mt-3 text-sm sm:text-base">
              Organize your products into meaningful collections.
            </p>
          </div>

          <button
            onClick={openNewForm}
            className="inline-flex items-center justify-center gap-3 bg-[#20201f] text-white px-6 py-3.5 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition-all duration-300"
          >
            <Plus size={18} />
            Add New Category
            <ArrowUpRight size={16} />
          </button>
        </div>

        {/* Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-10">
          <div className="bg-white border border-[#e7e0d6] rounded-2xl p-6">
            <div className="w-11 h-11 rounded-xl bg-[#f3e9df] flex items-center justify-center">
              <Tags size={21} className="text-[#b66a4b]" />
            </div>

            <p className="text-sm text-[#77736d] mt-5">
              Total Categories
            </p>

            <h2 className="text-3xl font-semibold text-[#20201f] mt-1">
              {categories.length}
            </h2>
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-2xl p-6">
            <div className="w-11 h-11 rounded-xl bg-[#eeeae2] flex items-center justify-center">
              <Layers3 size={21} className="text-[#b66a4b]" />
            </div>

            <p className="text-sm text-[#77736d] mt-5">
              Matching Categories
            </p>

            <h2 className="text-3xl font-semibold text-[#20201f] mt-1">
              {filteredCategories.length}
            </h2>
          </div>
        </div>

        {/* Category Form */}
        {showForm && (
          <div className="bg-white border border-[#e7e0d6] rounded-2xl mt-10 overflow-hidden">
            <div className="flex items-center justify-between p-6 sm:p-8 border-b border-[#eee9e1]">
              <div>
                <p className="text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                  Category Details
                </p>

                <h2 className="text-xl sm:text-2xl font-semibold text-[#20201f] mt-2">
                  {editId ? "Edit Category" : "Create New Category"}
                </h2>

                <p className="text-sm text-[#77736d] mt-1">
                  Add a name, description and category image.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="w-10 h-10 rounded-full bg-[#f7f4ef] flex items-center justify-center text-[#77736d] hover:bg-[#eee5da] hover:text-[#20201f] transition"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">

              {/* Category Name */}
              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Category Name *
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Electronics, Fashion, Home Decor"
                  required
                  minLength={2}
                  className={inputClass}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a short description for this category..."
                  rows="4"
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* Category Image */}
              <div>
                <label className="block text-sm font-medium text-[#353330] mb-2">
                  Category Image
                </label>

                <label className="flex flex-col items-center justify-center w-full min-h-40 border-2 border-dashed border-[#ded7cd] rounded-xl bg-[#faf8f4] cursor-pointer hover:border-[#b66a4b] transition overflow-hidden">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Category preview"
                      className="w-full h-56 object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center py-8">
                      <ImagePlus
                        size={30}
                        className="text-[#b66a4b]"
                      />
                      <p className="text-sm font-medium text-[#353330] mt-3">
                        Click to upload category image
                      </p>
                      <p className="text-xs text-[#999188] mt-1">
                        PNG, JPG or WEBP
                      </p>
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {imagePreview && (
                  <div className="flex items-center justify-between mt-3">
                    <p className="text-xs text-[#77736d]">
                      {imageFile
                        ? imageFile.name
                        : "Current category image"}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview("");
                      }}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove preview
                    </button>
                  </div>
                )}

                <p className="text-xs text-[#999188] mt-2">
                  Recommended: Use a clear landscape or portrait image related to this category.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-7 py-3.5 rounded-full border border-[#ded7cd] text-[#77736d] text-sm font-medium hover:bg-[#f7f4ef] transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || name.trim().length < 2}
                  className="flex-1 bg-[#20201f] text-white px-7 py-3.5 rounded-full text-sm font-medium hover:bg-[#b66a4b] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving
                    ? "Saving..."
                    : editId
                    ? "Update Category"
                    : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Category List */}
        <section className="mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[2px] text-[#b66a4b] font-semibold">
                Collections
              </p>

              <h2 className="text-2xl font-semibold text-[#20201f] mt-2">
                All Categories
              </h2>

              <p className="text-sm text-[#77736d] mt-2">
                Manage and organize your store collections.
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
                placeholder="Search categories..."
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <div className="bg-white border border-[#e7e0d6] rounded-2xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#eee9e1] flex items-center justify-between">
              <h3 className="font-semibold text-[#20201f]">
                Category Directory
              </h3>

              <span className="text-xs text-[#77736d] bg-[#f7f4ef] px-3 py-1.5 rounded-full">
                {filteredCategories.length} Results
              </span>
            </div>

            {filteredCategories.length === 0 ? (
              <div className="py-16 px-5 text-center">
                <div className="w-14 h-14 bg-[#f7f4ef] rounded-2xl flex items-center justify-center mx-auto">
                  <FolderOpen size={25} className="text-[#b66a4b]" />
                </div>

                <h3 className="text-lg font-semibold text-[#20201f] mt-5">
                  {search ? "No matching categories" : "No categories yet"}
                </h3>

                <p className="text-sm text-[#77736d] mt-2">
                  {search
                    ? "Try searching with another category name."
                    : "Create your first category to organize your products."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[750px]">
                  <thead>
                    <tr className="bg-[#faf8f4] text-[#77736d] text-xs uppercase tracking-wider">
                      <th className="px-6 py-5 font-semibold">ID</th>
                      <th className="px-6 py-5 font-semibold">Image</th>
                      <th className="px-6 py-5 font-semibold">Category</th>
                      <th className="px-6 py-5 font-semibold">Description</th>
                      <th className="px-6 py-5 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCategories.map((category) => (
                      <tr
                        key={category.id}
                        className="border-t border-[#eee9e1] hover:bg-[#faf8f4] transition-colors"
                      >
                        <td className="px-6 py-5">
                          <span className="text-xs font-medium text-[#999188]">
                            #{category.id}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="w-14 h-14 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-[#f3e9df] flex items-center justify-center">
                              <ImagePlus
                                size={20}
                                className="text-[#b66a4b]"
                              />
                            </div>
                          )}
                        </td>

                        <td className="px-6 py-5">
                          <span className="text-sm font-semibold text-[#20201f]">
                            {category.name}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-[#77736d] max-w-sm">
                          {category.description || "No description provided"}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(category)}
                              className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#77736d] flex items-center justify-center hover:bg-[#e8effa] hover:text-[#426b9e] transition"
                              title="Edit category"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(category.id)}
                              className="w-9 h-9 rounded-lg bg-[#f3f0eb] text-[#b34e43] flex items-center justify-center hover:bg-[#f9e8e6] transition"
                              title="Delete category"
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

        {/* Footer */}
        <div className="mt-14 pt-6 border-t border-[#ded7cd] flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#999188]">
          <p>ShopEase Category Administration</p>
          <p>Keep your product collections organized.</p>
        </div>
      </div>
    </div>
  );
}

export default CategoryManagement;
