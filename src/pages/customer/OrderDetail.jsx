import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { orderApi } from "../../api/orderApi";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./customer.css";
import "./orders.css";

const STAGE_LABEL = {
  PLACED: "Order placed",
  ACCEPTED: "Accepted by vendor",
  PACKED: "Packed & ready",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
};

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const STAGES = ["PENDING", "ACCEPTED", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"];

  useEffect(() => {
    orderApi.getOrderById(id)
      .then(res => setOrder(res.data?.data || res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container qc-page">Loading...</div>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div>
        <Navbar />
        <div className="container qc-empty-block">
          <p>Order not found.</p>
          <Link to="/orders" className="btn btn-primary" style={{ marginTop: 16 }}>
            Back to orders
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const currentIndex = STAGES.indexOf(order.status);

  return (
    <div>
      <Navbar />
      <div className="container qc-page">
        <Link to="/orders" className="qc-back-link">← All orders</Link>
        <div className="qc-order-detail-head">
          <h1 className="qc-page-title" style={{ marginBottom: 4 }}>Order #{order.id}</h1>
          <span className="qc-order-date">
            Placed {new Date(order.placedAt).toLocaleString()}
          </span>
        </div>

        <div className="card qc-tracker">
          {STAGES.map((stage, i) => (
            <div className={`qc-tracker-step ${i <= currentIndex ? "done" : ""}`} key={stage}>
              <span className="qc-tracker-dot" />
              <span className="qc-tracker-label">{STAGE_LABEL[stage]}</span>
              {i < STAGES.length - 1 && <span className="qc-tracker-line" />}
            </div>
          ))}
        </div>

        <div className="qc-order-detail-grid">
          <div className="card qc-checkout-section">
            <h2>Items</h2>
            {order.items.map((item) => (
              <div className="qc-summary-row" key={item.productId}>
                <span>{item.productName} × {item.quantity}</span>
                <span>₹{(item.subtotal || 0).toFixed(2)}</span>
              </div>
            ))}
            <div className="qc-summary-row qc-summary-total">
              <span>Total</span>
              <span>₹{(order.totalAmount || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="card qc-checkout-section">
            <h2>Delivery details</h2>
            <p>{order.deliveryAddress?.addressLine1}, {order.deliveryAddress?.city} – {order.deliveryAddress?.pincode}</p>
            <p style={{ marginTop: 6 }}>Payment: Cash on Delivery (simulated)</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
