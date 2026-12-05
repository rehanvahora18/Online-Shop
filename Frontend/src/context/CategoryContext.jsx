import { createContext, useContext, useEffect, useState } from "react";
import API from "../api/axios";

const CategoryContext = createContext();

export function CategoryProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchCategories() {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("categories/");
      setCategories(response.data);
    } catch (error) {
      console.error("Error loading categories:", error);
      setError(
        "Unable to load categories. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  async function addCategory(category) {
    try {
      const formData = new FormData();

      formData.append("name", category.name);
      formData.append("description", category.description || "");
      formData.append("is_active", category.is_active ?? true);

      if (category.image) {
        formData.append("image", category.image);
      }

      const response = await API.post("categories/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setCategories((previous) => [...previous, response.data]);
    } catch (error) {
      console.error("Error adding category:", error);
      throw error;
    }
  }

  async function updateCategory(id, updatedCategory) {
    try {
      const formData = new FormData();

      formData.append("name", updatedCategory.name);
      formData.append("description", updatedCategory.description || "");
      formData.append("is_active", updatedCategory.is_active ?? true);

      if (updatedCategory.image) {
        formData.append("image", updatedCategory.image);
      }

      const response = await API.patch(
        `categories/${id}/`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setCategories((previous) =>
        previous.map((category) =>
          category.id === id ? response.data : category
        )
      );
    } catch (error) {
      console.error("Error updating category:", error);
      throw error;
    }
  }

  async function deleteCategory(id) {
    try {
      await API.delete(`categories/${id}/`);

      setCategories((previous) =>
        previous.filter((category) => category.id !== id)
      );
    } catch (error) {
      console.error("Error deleting category:", error);
      throw error;
    }
  }

  return (
    <CategoryContext.Provider
      value={{
        categories,
        loading,
        error,
        retryCategories: fetchCategories,
        addCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  return useContext(CategoryContext);
}