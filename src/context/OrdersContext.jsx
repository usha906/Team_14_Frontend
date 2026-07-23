import { createContext, useContext, useEffect, useState } from "react";

// Same pattern as CartContext — no customer-facing Order endpoints exist yet
// in the uploaded backend modules (only VendorOrderController for the vendor
// side). This persists mock orders locally so Checkout → Orders → Tracking
// works end-to-end today; swap `placeOrder`/`orders` for real API calls
// once POST /api/orders exists.
const OrdersContext = createContext(null);

const STAGES = ["PLACED", "ACCEPTED", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"];

function readStored() {
  try {
    const raw = localStorage.getItem("qc_orders");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(readStored);

  useEffect(() => {
    localStorage.setItem("qc_orders", JSON.stringify(orders));
  }, [orders]);

  const placeOrder = ({ items, address, paymentMethod, subtotal, deliveryFee, total }) => {
    const order = {
      id: `QC${Date.now().toString().slice(-8)}`,
      placedAt: new Date().toISOString(),
      status: "PLACED",
      items,
      address,
      paymentMethod,
      subtotal,
      deliveryFee,
      total,
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  };

  const getOrder = (id) => orders.find((o) => o.id === id);

  return (
    <OrdersContext.Provider value={{ orders, placeOrder, getOrder, STAGES }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}
