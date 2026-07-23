import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { orderApi } from "../../api/orderApi";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./customer.css";
import "./checkout.css";

const DELIVERY_FEE = 9;
const SLOTS = ["Today, 4:00 PM – 5:00 PM", "Today, 6:00 PM – 7:00 PM", "Tomorrow, 9:00 AM – 10:00 AM"];
const PAYMENT_METHODS = [
  { id: "UPI", label: "UPI" },
  { id: "CARD", label: "Credit / Debit Card" },
  { id: "COD", label: "Cash on Delivery" },
];

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    label: "Home",
    line1: "",
    city: "",
    pincode: "",
    phone: "",
  });
  const [slot, setSlot] = useState(SLOTS[0]);
  const [payment, setPayment] = useState("COD"); // default to COD — no extra input needed
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);

  const total = subtotal + DELIVERY_FEE;

  if (items.length === 0) {
    return (
      <div>
        <Navbar />
        <div className="container qc-empty-block">
          <div className="qc-empty-icon">🧾</div>
          <h1 className="qc-page-title">Nothing to check out</h1>
          <p>Your cart is empty — add items before checking out.</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: 18 }}>
            Browse products
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const validate = () => {
    const next = {};
    if (!address.line1.trim()) next.line1 = "Address is required";
    if (!address.city.trim()) next.city = "City is required";
    if (!/^\d{6}$/.test(address.pincode)) next.pincode = "Enter a valid 6-digit pincode";
    if (!/^[6-9]\d{9}$/.test(address.phone)) next.phone = "Enter a valid 10-digit phone number";
    // Validate payment-specific fields - actually, user requested not to validate these, just mock them
    // if (payment === "UPI" && !upiId.trim()) next.upiId = "Enter your UPI ID (e.g. name@upi)";
    // if (payment === "CARD" && cardNumber.replace(/\s/g, "").length < 16) next.cardNumber = "Enter a valid 16-digit card number";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onPlaceOrder = async () => {
    if (!validate()) return;
    if (!user) {
      alert("Please login to place an order.");
      return navigate("/login");
    }
    
    // Group items by vendorId
    const itemsByVendor = {};
    for (const item of items) {
      const vId = item.vendorId || 1;
      if (!itemsByVendor[vId]) itemsByVendor[vId] = [];
      itemsByVendor[vId].push(item);
    }

    setPlacing(true);
    try {
      // Place a separate order for each vendor
      for (const [vId, vItems] of Object.entries(itemsByVendor)) {
        const orderRequest = {
          vendorId: parseInt(vId),
          deliveryAddress: {
            addressLine1: address.line1,
            addressLine2: "",
            landmark: "",
            city: address.city,
            state: "State", // User didn't input state
            pincode: address.pincode,
            country: "India",
            addressType: "HOME"
          },
          paymentMethod: payment,
          items: vItems.map(item => ({
            productId: item.productId,
            quantity: item.quantity
          }))
        };
        await orderApi.placeOrder(orderRequest);
      }
      
      clearCart();
      // Navigate to the general Orders page since multiple orders may have been placed
      navigate("/orders");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to place order.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="container qc-page">
        <h1 className="qc-page-title">Checkout</h1>

        <div className="qc-checkout-layout">
          <div className="qc-checkout-main">
            <section className="card qc-checkout-section">
              <h2>Delivery address</h2>
              <div className="qc-field-grid">
                <div className="field">
                  <label>Address line</label>
                  <input
                    value={address.line1}
                    onChange={(e) => setAddress((a) => ({ ...a, line1: e.target.value }))}
                    placeholder="Flat / House no, Street"
                  />
                  {errors.line1 && <span className="field-error">{errors.line1}</span>}
                </div>
                <div className="field">
                  <label>City</label>
                  <input
                    value={address.city}
                    onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
                    placeholder="Chicago"
                  />
                  {errors.city && <span className="field-error">{errors.city}</span>}
                </div>
                <div className="field">
                  <label>Pincode</label>
                  <input
                    value={address.pincode}
                    onChange={(e) => setAddress((a) => ({ ...a, pincode: e.target.value }))}
                    placeholder="600001"
                    maxLength={6}
                  />
                  {errors.pincode && <span className="field-error">{errors.pincode}</span>}
                </div>
                <div className="field">
                  <label>Contact phone</label>
                  <input
                    value={address.phone}
                    onChange={(e) => setAddress((a) => ({ ...a, phone: e.target.value }))}
                    placeholder="98765 43210"
                    maxLength={10}
                  />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
              </div>
            </section>

            <section className="card qc-checkout-section">
              <h2>Delivery slot</h2>
              <div className="qc-slot-list">
                {SLOTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`qc-slot-chip ${slot === s ? "active" : ""}`}
                    onClick={() => setSlot(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </section>

            <section className="card qc-checkout-section">
              <h2>Payment method</h2>
              <div className="qc-payment-list">
                {PAYMENT_METHODS.map((m) => (
                  <label key={m.id} className={`qc-payment-option ${payment === m.id ? "active" : ""}`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === m.id}
                      onChange={() => setPayment(m.id)}
                    />
                    {m.label}
                  </label>
                ))}
              </div>

              {/* UPI ID input */}
              {payment === "UPI" && (
                <div className="field" style={{ marginTop: 16 }}>
                  <label style={{ fontWeight: 600, fontSize: 14 }}>UPI ID <span style={{ color: "#e53e3e" }}>*</span></label>
                  <input
                    type="text"
                    placeholder="yourname@upi  or  yourname@okaxis"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    style={{
                      width: "100%", padding: "10px 14px",
                      border: errors.upiId ? "1.5px solid #e53e3e" : "1.5px solid var(--line)",
                      borderRadius: "var(--radius-sm)", fontSize: 14,
                      fontFamily: "var(--font-body)", boxSizing: "border-box",
                      marginTop: 6, outline: "none",
                    }}
                  />
                  {errors.upiId && (
                    <span style={{ color: "#e53e3e", fontSize: 12, marginTop: 4, display: "block" }}>
                      {errors.upiId}
                    </span>
                  )}
                  <p style={{ fontSize: 13, color: "var(--forest-600)", fontWeight: 600, marginTop: 10, background: "var(--forest-100)", padding: "10px 14px", borderRadius: "var(--radius-sm)" }}>
                    🚀 Note: UPI payment gateway integration is coming soon! Please use Cash on Delivery for now.
                  </p>
                </div>
              )}

              {/* Card number input */}
              {payment === "CARD" && (
                <div className="field" style={{ marginTop: 16 }}>
                  <label style={{ fontWeight: 600, fontSize: 14 }}>Card Number</label>
                  <input
                    type="text"
                    placeholder="1234  5678  9012  3456"
                    value={cardNumber}
                    onChange={(e) => {
                      // auto-format: add space every 4 digits
                      const val = e.target.value.replace(/\D/g, "").slice(0, 16);
                      setCardNumber(val.replace(/(\d{4})(?=\d)/g, "$1 "));
                    }}
                    maxLength={19}
                    style={{
                      width: "100%", padding: "10px 14px",
                      border: errors.cardNumber ? "1.5px solid #e53e3e" : "1.5px solid var(--line)",
                      borderRadius: "var(--radius-sm)", fontSize: 14,
                      fontFamily: "monospace", boxSizing: "border-box",
                      marginTop: 6, outline: "none", letterSpacing: "0.1em",
                    }}
                  />
                  {errors.cardNumber && (
                    <span style={{ color: "#e53e3e", fontSize: 12, marginTop: 4, display: "block" }}>
                      {errors.cardNumber}
                    </span>
                  )}
                  <p style={{ fontSize: 13, color: "var(--forest-600)", fontWeight: 600, marginTop: 10, background: "var(--forest-100)", padding: "10px 14px", borderRadius: "var(--radius-sm)" }}>
                    🚀 Note: Credit/Debit Card gateway integration is coming soon! Please use Cash on Delivery for now.
                  </p>
                </div>
              )}

              {/* COD note */}
              {payment === "COD" && (
                <p style={{ marginTop: 14, fontSize: 13, color: "var(--ink-400)", background: "var(--cream-050)", padding: "10px 14px", borderRadius: "var(--radius-sm)" }}>
                  💵 Pay in cash when your order is delivered to your door.
                </p>
              )}
            </section>
          </div>

          <aside className="qc-cart-summary card">
            <h2>Order summary</h2>
            {items.map((item) => (
              <div className="qc-summary-row" key={item.productId}>
                <span>{item.name} × {item.quantity}</span>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="qc-summary-row" style={{ marginTop: 10 }}>
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="qc-summary-row">
              <span>Delivery fee</span>
              <span>₹{DELIVERY_FEE.toFixed(2)}</span>
            </div>
            <div className="qc-summary-row qc-summary-total">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            {payment !== "COD" ? (
              <button className="btn btn-primary btn-block" disabled style={{ background: "var(--slate-400)", borderColor: "var(--slate-400)", cursor: "not-allowed" }}>
                Feature Coming Soon
              </button>
            ) : (
              <button className="btn btn-primary btn-block" onClick={onPlaceOrder} disabled={placing}>
                {placing ? "Placing order…" : "Place order"}
              </button>
            )}
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  );
}
