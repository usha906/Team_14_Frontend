import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { orderApi } from "../../api/orderApi";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./customer.css";
import "./orders.css";

const STATUS_LABEL = {
  PENDING: "Pending",
  PLACED: "Order placed",
  ACCEPTED: "Accepted by vendor",
  PACKED: "Packed",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  REJECTED: "Rejected",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi.getMyOrders()
      .then(res => {
        const data = res.data?.data?.content || res.data?.content || [];
        setOrders(data);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container qc-page">Loading...</div>
        <Footer />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div>
        <Navbar />
        <div className="container qc-empty-block">
          <div className="qc-empty-icon">📦</div>
          <h1 className="qc-page-title">No orders yet</h1>
          <p>Once you place an order, it'll show up here with live tracking.</p>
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
        <h1 className="qc-page-title">Your orders</h1>
        <div className="qc-order-list">
          {orders.map((o) => (
            <Link to={`/orders/${o.id}`} className="qc-order-row card" key={o.id}>
              <div>
                <strong>#{o.orderNumber || o.id}</strong>
                <span className="qc-order-date">
                  {new Date(o.placedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
              <span className="qc-order-item-count">{o.items.length} item{o.items.length > 1 ? "s" : ""}</span>
              <span className={`qc-order-status qc-status-${o.status.toLowerCase()}`}>
                {STATUS_LABEL[o.status]}
              </span>
              <strong>₹{(o.totalAmount || 0).toFixed(2)}</strong>
            </Link>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
