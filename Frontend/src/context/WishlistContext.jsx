
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import API from "../api/axios";
import { showError, showWarning } from "../utils/notify";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchWishlist() {
    if (!localStorage.getItem("token")) {
      setWishlist([]);
      return;
    }

    try {
      setLoading(true);

      const response = await API.get("wishlist/");
      setWishlist(response.data);
    } catch (error) {
      console.error("Error loading wishlist:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWishlist();

    window.addEventListener("auth-change", fetchWishlist);

    return () => {
      window.removeEventListener("auth-change", fetchWishlist);
    };
  }, []);

  function isWishlisted(productId) {
    return wishlist.some(
      (item) => item.product.id === productId
    );
  }

  async function addToWishlist(product) {
    if (!localStorage.getItem("token")) {
      showWarning("Please login to add products to your wishlist.");
      return;
    }

    if (isWishlisted(product.id)) return;

    try {
      const response = await API.post("wishlist/", {
        product_id: product.id,
      });

      setWishlist((previous) => [
        ...previous,
        response.data,
      ]);
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      showError("Unable to add product to wishlist.");
    }
  }

  async function removeFromWishlist(wishlistItemId) {
    try {
      await API.delete(`wishlist/${wishlistItemId}/`);

      setWishlist((previous) =>
        previous.filter((item) => item.id !== wishlistItemId)
      );
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      showError("Unable to remove product from wishlist.");
    }
  }

  async function toggleWishlist(product) {
    const existing = wishlist.find(
      (item) => item.product.id === product.id
    );

    if (existing) {
      await removeFromWishlist(existing.id);
    } else {
      await addToWishlist(product);
    }
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        fetchWishlist,
        isWishlisted,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
