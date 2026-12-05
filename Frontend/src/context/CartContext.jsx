
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import API from "../api/axios";
import { showError, showWarning } from "../utils/notify";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [cartId, setCartId] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchCart() {
    const token = localStorage.getItem("token");

    if (!token) {
      setCart([]);
      setCartId(null);
      return;
    }

    try {
      setLoading(true);

      const profileResponse = await API.get("accounts/profile/");
      const userId = profileResponse.data.user_id;

      let cartResponse = await API.get("carts/");
      let userCart = cartResponse.data[0];

      if (!userCart) {
        const newCartResponse = await API.post("carts/", {
          user: userId,
        });

        userCart = newCartResponse.data;
      }

      setCartId(userCart.id);

      const [itemsResponse, productsResponse] = await Promise.all([
        API.get("cart-items/"),
        API.get("products/"),
      ]);

      const formattedCart = itemsResponse.data.map((item) => {
        const product = productsResponse.data.find(
          (product) => product.id === item.product
        );

        return {
          ...product,
          id: item.product,
          quantity: item.quantity,
          cartItemId: item.id,
        };
      });

      setCart(formattedCart);
    } catch (error) {
      console.error("Error loading cart:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCart();

    window.addEventListener("auth-change", fetchCart);

    return () => {
      window.removeEventListener("auth-change", fetchCart);
    };
  }, []);

  async function addToCart(product, quantity = 1) {
    if (!localStorage.getItem("token")) {
      showWarning("Please login before adding products to your cart.");
      return;
    }

    try {
      const existing = cart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        await API.patch(`cart-items/${existing.cartItemId}/`, {
          quantity: existing.quantity + quantity,
        });
      } else {
        await API.post("cart-items/", {
          cart: cartId,
          product: product.id,
          quantity: quantity,
        });
      }

      await fetchCart();
    } catch (error) {
      console.error("Error adding product to cart:", error);
      showError("Unable to add product to cart.");
    }
  }

  async function updateQuantity(id, quantity) {
    if (quantity < 1) return;

    const item = cart.find((product) => product.id === id);

    if (!item) return;

    try {
      await API.patch(`cart-items/${item.cartItemId}/`, {
        quantity,
      });

      await fetchCart();
    } catch (error) {
      console.error("Error updating quantity:", error);
      showError("Unable to update quantity.");
    }
  }

  async function removeFromCart(id) {
    const item = cart.find((product) => product.id === id);

    if (!item) return;

    try {
      await API.delete(`cart-items/${item.cartItemId}/`);

      setCart((previousCart) =>
        previousCart.filter((product) => product.id !== id)
      );
    } catch (error) {
      console.error("Error removing product:", error);
      showError("Unable to remove product.");
    }
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
