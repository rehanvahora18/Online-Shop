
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

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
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
    e.target.value = "";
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
      .includes(search.toLowerCase().trim())
  );

  const inputClass =
    "w-full min-w-0 rounded-xl border border-[#e7e0d6] bg-white px-4 py-3 text-sm text-[#20201f] outline-none transition-all placeholder:text-[#aaa39b] focus:border-[#b66a4b] focus:ring-2 focus:ring-[#b66a4b]/10";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7f4ef]">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-7 sm:px-6 sm:py-10 lg:px-12 lg:py-14">

        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-[#b66a4b] sm:mb-4">
              <Tags size={15} />
              <p className="text-[10px] font-semibold uppercase tracking-[2px] sm:text-xs sm:tracking-[3px]">
                Store Administration
              </p>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[#20201f] sm:text-4xl lg:text-5xl">
              Categories<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="mt-2 text-sm text-[#77736d] sm:mt-3 sm:text-base">
              Organize your products into meaningful collections.
            </p>
          </div>

          <button
            onClick={openNewForm}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#20201f] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#b66a4b] sm:w-auto sm:gap-3 sm:px-6"
          >
            <Plus size={18} />
            Add New Category
            <ArrowUpRight size={16} />
          </button>
        </div>

        {/* Overview */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4">
          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3e9df] sm:h-11 sm:w-11">
              <Tags size={20} className="text-[#b66a4b]" />
            </div>

            <p className="mt-4 text-xs text-[#77736d] sm:mt-5 sm:text-sm">
              Total Categories
            </p>

            <h2 className="mt-1 text-2xl font-semibold text-[#20201f] sm:text-3xl">
              {categories.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eeeae2] sm:h-11 sm:w-11">
              <Layers3 size={20} className="text-[#b66a4b]" />
            </div>

            <p className="mt-4 text-xs text-[#77736d] sm:mt-5 sm:text-sm">
              Matching Categories
            </p>

            <h2 className="mt-1 text-2xl font-semibold text-[#20201f] sm:text-3xl">
              {filteredCategories.length}
            </h2>
          </div>
        </div>

        {/* Category Form */}
        {showForm && (
          <div className="mt-7 overflow-hidden rounded-2xl border border-[#e7e0d6] bg-white sm:mt-10">
            <div className="flex items-start justify-between gap-3 border-b border-[#eee9e1] p-4 sm:p-7">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#b66a4b] sm:text-xs">
                  Category Details
                </p>

                <h2 className="mt-2 text-xl font-semibold text-[#20201f] sm:text-2xl">
                  {editId ? "Edit Category" : "Create New Category"}
                </h2>

                <p className="mt-1 text-xs text-[#77736d] sm:text-sm">
                  Add a name, description and category image.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f7f4ef] text-[#77736d] transition hover:bg-[#eee5da] hover:text-[#20201f] sm:h-10 sm:w-10"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-7">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#353330]">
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

              <div>
                <label className="mb-2 block text-sm font-medium text-[#353330]">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a short description for this category..."
                  rows={4}
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#353330]">
                  Category Image
                </label>

                <label className="flex min-h-36 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[#ded7cd] bg-[#faf8f4] transition hover:border-[#b66a4b] sm:min-h-44">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Category preview"
                      className="h-48 w-full object-cover sm:h-56"
                    />
                  ) : (
                    <div className="flex flex-col items-center px-3 py-7 text-center">
                      <ImagePlus size={30} className="text-[#b66a4b]" />

                      <p className="mt-3 text-sm font-medium text-[#353330]">
                        Click to upload category image
                      </p>

                      <p className="mt-1 text-xs text-[#999188]">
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
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="min-w-0 break-all text-xs text-[#77736d]">
                      {imageFile ? imageFile.name : "Current category image"}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview("");
                      }}
                      className="shrink-0 text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove preview
                    </button>
                  </div>
                )}

                <p className="mt-2 text-xs leading-relaxed text-[#999188]">
                  Recommended: Use a clear landscape or portrait image related to this category.
                </p>
              </div>

              {/* Form Buttons */}
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="w-full rounded-full border border-[#ded7cd] px-7 py-3.5 text-sm font-medium text-[#77736d] transition hover:bg-[#f7f4ef] sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || name.trim().length < 2}
                  className="w-full rounded-full bg-[#20201f] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-[#b66a4b] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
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
        <section className="mt-9 sm:mt-12">
          <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#b66a4b] sm:text-xs">
                Collections
              </p>

              <h2 className="mt-2 text-xl font-semibold text-[#20201f] sm:text-2xl">
                All Categories
              </h2>

              <p className="mt-2 text-xs text-[#77736d] sm:text-sm">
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

          <div className="overflow-hidden rounded-2xl border border-[#e7e0d6] bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-[#eee9e1] p-4 sm:p-6">
              <h3 className="text-sm font-semibold text-[#20201f] sm:text-base">
                Category Directory
              </h3>

              <span className="shrink-0 rounded-full bg-[#f7f4ef] px-3 py-1.5 text-[10px] text-[#77736d] sm:text-xs">
                {filteredCategories.length} Results
              </span>
            </div>

            {filteredCategories.length === 0 ? (
              <div className="px-4 py-14 text-center sm:px-5 sm:py-16">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f7f4ef]">
                  <FolderOpen size={25} className="text-[#b66a4b]" />
                </div>

                <h3 className="mt-5 text-base font-semibold text-[#20201f] sm:text-lg">
                  {search ? "No matching categories" : "No categories yet"}
                </h3>

                <p className="mt-2 text-xs text-[#77736d] sm:text-sm">
                  {search
                    ? "Try searching with another category name."
                    : "Create your first category to organize your products."}
                </p>

                {!search && (
                  <button
                    onClick={openNewForm}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#20201f] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#b66a4b]"
                  >
                    <Plus size={16} />
                    Add Category
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Mobile Category Cards */}
                <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:gap-4 sm:p-4 lg:hidden">
                  {filteredCategories.map((category) => (
                    <div
                      key={category.id}
                      className="min-w-0 overflow-hidden rounded-xl border border-[#eee9e1] bg-white"
                    >
                      <div className="flex items-start gap-3 p-3 sm:p-4">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#f3e9df] sm:h-20 sm:w-20">
                            <ImagePlus size={22} className="text-[#b66a4b]" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-medium text-[#999188]">
                            CATEGORY #{category.id}
                          </p>

                          <h4 className="mt-1 break-words text-sm font-semibold text-[#20201f] sm:text-base">
                            {category.name}
                          </h4>

                          <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-[#77736d]">
                            {category.description || "No description provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 border-t border-[#eee9e1] bg-[#faf8f4] p-3">
                        <button
                          onClick={() => handleEdit(category)}
                          className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#e8effa] px-3 text-xs font-medium text-[#426b9e] transition hover:bg-[#dce8f8]"
                          title="Edit category"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(category.id)}
                          className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#f9e8e6] px-3 text-xs font-medium text-[#b34e43] transition hover:bg-[#f4d9d5]"
                          title="Delete category"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[750px] text-left">
                    <thead>
                      <tr className="bg-[#faf8f4] text-xs uppercase tracking-wider text-[#77736d]">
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
                          className="border-t border-[#eee9e1] transition-colors hover:bg-[#faf8f4]"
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
                                className="h-14 w-14 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#f3e9df]">
                                <ImagePlus size={20} className="text-[#b66a4b]" />
                              </div>
                            )}
                          </td>

                          <td className="px-6 py-5">
                            <span className="text-sm font-semibold text-[#20201f]">
                              {category.name}
                            </span>
                          </td>

                          <td className="max-w-sm px-6 py-5 text-sm text-[#77736d]">
                            <p className="line-clamp-2">
                              {category.description || "No description provided"}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEdit(category)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f3f0eb] text-[#77736d] transition hover:bg-[#e8effa] hover:text-[#426b9e]"
                                title="Edit category"
                                aria-label={`Edit ${category.name}`}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => handleDelete(category.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f3f0eb] text-[#b34e43] transition hover:bg-[#f9e8e6]"
                                title="Delete category"
                                aria-label={`Delete ${category.name}`}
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

        {/* Footer */}
        <div className="mt-10 flex flex-col gap-2 border-t border-[#ded7cd] pt-5 text-[10px] text-[#999188] sm:mt-14 sm:flex-row sm:justify-between sm:gap-3 sm:pt-6 sm:text-xs">
          <p>ShopEase Category Administration</p>
          <p>Keep your product collections organized.</p>
        </div>
      </div>
    </div>
  );
}

export default CategoryManagement;
