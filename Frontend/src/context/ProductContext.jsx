
import { createContext, useContext, useEffect, useState } from "react";
import API from "../api/axios";

const ProductContext = createContext();

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchData() {
    setLoading(true);
    setError("");

    try {
      const [categoryResponse, productResponse] = await Promise.all([
        API.get("categories/"),
        API.get("products/"),
      ]);

      setCategories(categoryResponse.data);

      const formattedProducts = productResponse.data.map((product) => {
        const category = categoryResponse.data.find(
          (item) => item.id === product.category
        );

        return {
          ...product,
          category: category ? category.name : "",
          image: product.image || "",
        };
      });

      setProducts(formattedProducts);
    } catch (error) {
      console.error("Error loading products:", error);
      setError(
        "Unable to load products. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function getCategoryId(categoryName) {
    if (!categoryName) return null;

    const category = categories.find(
      (item) =>
        item.name.toLowerCase() === String(categoryName).toLowerCase()
    );

    if (!category) {
      throw new Error("Please select a valid category.");
    }

    return category.id;
  }

  function formatProduct(product) {
    return {
      ...product,
      category:
        categories.find((item) => item.id === product.category)?.name || "",
      image: product.image || "",
    };
  }

  function prepareProduct(product) {
    return {
      name: product.name,
      description: product.description || product.name,
      price: product.price,
      stock: product.stock ?? 0,
      image: product.image || "",
      category: getCategoryId(product.category),
      is_active: product.is_active ?? true,
    };
  }

  async function addProduct(product) {
    try {
      const response = await API.post(
        "products/",
        prepareProduct(product)
      );

      const newProduct = formatProduct(response.data);

      setProducts((previous) => [...previous, newProduct]);
    } catch (error) {
      console.error("Error adding product:", error);
      throw error;
    }
  }

  async function updateProduct(id, updatedProduct) {
    try {
      const patchData = { ...updatedProduct };

      // Convert category name into category ID only when category is updated
      if (Object.prototype.hasOwnProperty.call(patchData, "category")) {
        patchData.category = getCategoryId(patchData.category);
      }

      const response = await API.patch(
        `products/${id}/`,
        patchData
      );

      const updated = formatProduct(response.data);

      setProducts((previous) =>
        previous.map((product) =>
          product.id === id ? updated : product
        )
      );
    } catch (error) {
      console.error("Error updating product:", error);
      throw error;
    }
  }

  async function deleteProduct(id) {
    try {
      await API.delete(`products/${id}/`);

      setProducts((previous) =>
        previous.filter((product) => product.id !== id)
      );
    } catch (error) {
      console.error("Error deleting product:", error);
      throw error;
    }
  }

  return (
    <ProductContext.Provider
      value={{
        products,
        loading,
        error,
        retryProducts: fetchData,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  return useContext(ProductContext);
}
