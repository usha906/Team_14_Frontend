import { createContext, useContext, useEffect, useState } from "react";

// Same note as CartContext: WishlistItem entity exists in the backend but
// no controller yet exposes it. Local state now, swap for /api/wishlist later.
const WishlistContext = createContext(null);

function readStored() {
  try {
    const raw = localStorage.getItem("qc_wishlist");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(readStored);

  useEffect(() => {
    localStorage.setItem("qc_wishlist", JSON.stringify(items));
  }, [items]);

  const toggle = (product) => {
    setItems((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      return [...prev, product];
    });
  };

  const isWishlisted = (productId) => items.some((p) => p.id === productId);

  return (
    <WishlistContext.Provider value={{ items, toggle, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
