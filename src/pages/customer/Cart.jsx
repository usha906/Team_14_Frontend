import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./customer.css";
import "./cart.css";

const DELIVERY_FEE = 9;

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  const total = subtotal + (items.length ? DELIVERY_FEE : 0);

  if (items.length === 0) {
    return (
      <div>
        <Navbar />
        <div className="container qc-empty-block">
          <div className="qc-empty-icon">🧺</div>
          <h1 className="qc-page-title">Your cart is empty</h1>
          <p>Add a few fresh things and they'll show up here.</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: 18 }}>
            Start shopping
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container qc-page">
        <h1 className="qc-page-title">Your cart</h1>

        <div className="qc-cart-layout">
          <div className="qc-cart-items">
            {items.map((item) => (
              <div className="qc-cart-row" key={item.productId}>
                <div className="qc-cart-thumb">
                  {item.image ? <img src={item.image} alt={item.name} /> : "🥬"}
                </div>
                <div className="qc-cart-row-info">
                  <span className="qc-cart-vendor">{item.vendorBusinessName}</span>
                  <strong>{item.name}</strong>
                  <span className="qc-cart-unit-price">₹{item.price.toFixed(2)} / {item.unit}</span>
                </div>
                <div className="qc-qty-stepper">
                  <button onClick={() => updateQty(item.productId, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQty(item.productId, item.quantity + 1)}>+</button>
                </div>
                <div className="qc-cart-line-total">₹{(item.price * item.quantity).toFixed(2)}</div>
                <button className="qc-cart-remove" onClick={() => removeItem(item.productId)} aria-label="Remove item">
                  ✕
                </button>
              </div>
            ))}
          </div>

          <aside className="qc-cart-summary card">
            <h2>Order summary</h2>
            <div className="qc-summary-row">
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
            <button className="btn btn-primary btn-block" onClick={() => navigate("/checkout")}>
              Proceed to checkout
            </button>
            <Link to="/products" className="qc-continue-link">
              ← Continue shopping
            </Link>
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  );
}
