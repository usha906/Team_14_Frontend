import { createContext, useContext, useEffect, useMemo, useState } from "react";

/**
 * NOTE: the uploaded backend modules don't yet expose Cart/Order endpoints
 * for customers (only Product/Category browsing and Vendor-side order
 * management exist so far). This context runs entirely on local state so
 * the UI is fully usable now — swap the internals for real
 * `/api/cart` and `/api/orders` calls as soon as those controllers exist,
 * without touching any component that consumes this context.
 */
const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = localStorage.getItem("qc_cart");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    localStorage.setItem("qc_cart", JSON.stringify(items));
  }, [items]);

  const addItem = (product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.discountPrice ?? product.price,
          unit: product.unit,
          image: product.images?.find((im) => im.isPrimary)?.imageUrl || product.images?.[0]?.imageUrl,
          vendorId: product.vendorId,
          vendorBusinessName: product.vendorBusinessName,
          quantity: qty,
        },
      ];
    });
  };

  const updateQty = (productId, quantity) => {
    if (quantity < 1) return removeItem(productId);
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)));
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items]
  );
  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clearCart, subtotal, itemCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
