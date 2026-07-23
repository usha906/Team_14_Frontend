import { useEffect, useState } from "react";
import api from "../../api/axiosClient";
import "./delivery.css";

export default function DeliveryDashboard() {
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = () => {
    setLoading(true);
    Promise.all([
      api.get("/delivery/orders/available"),
      api.get("/delivery/orders/my-deliveries")
    ])
      .then(([availRes, myRes]) => {
        setAvailableOrders(availRes.data?.content || availRes.data?.data?.content || []);
        setMyDeliveries(myRes.data?.content || myRes.data?.data?.content || []);
      })
      .catch(err => setError("Failed to load orders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const claimOrder = (id) => {
    api.post(`/delivery/orders/${id}/claim`)
      .then(() => fetchOrders())
      .catch(() => alert("Failed to claim order. It might have been claimed by someone else."));
  };

  const deliverOrder = (id) => {
    api.post(`/delivery/orders/${id}/deliver`)
      .then(() => fetchOrders())
      .catch(() => alert("Failed to mark as delivered."));
  };

  if (loading) return <div className="qc-page">Loading available orders...</div>;
  if (error) return <div className="qc-page" style={{ color: "red" }}>{error}</div>;

  return (
    <div className="qc-page">
      <h1 className="qc-page-title" style={{ marginBottom: 24 }}>My Deliveries</h1>
      {myDeliveries.length === 0 ? (
        <div className="qc-delivery-card" style={{ padding: 32, textAlign: "center", marginBottom: 32 }}>
          You have no active deliveries.
        </div>
      ) : (
        <div className="qc-delivery-card" style={{ padding: 0, marginBottom: 32 }}>
          <table className="qc-delivery-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Pickup Location</th>
                <th>Delivery Address</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {myDeliveries.map(o => (
                <tr key={o.id}>
                  <td><strong>#{o.orderNumber}</strong></td>
                  <td>{o.vendorBusinessName}</td>
                  <td>
                    {o.deliveryAddress ? (
                      <>{o.deliveryAddress.addressLine1}, {o.deliveryAddress.city}</>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td>
                    <span className={`qc-status-badge qc-status-${o.status.toLowerCase()}`}>
                      {o.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="qc-btn-accept" 
                      style={{ background: "var(--primary)", color: "white", padding: "4px 8px", borderRadius: 4, border: "none", cursor: "pointer" }}
                      onClick={() => deliverOrder(o.id)}
                    >Mark Delivered</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h1 className="qc-page-title" style={{ marginBottom: 24 }}>Available Orders</h1>
      {availableOrders.length === 0 ? (
        <div className="qc-delivery-card" style={{ padding: 32, textAlign: "center" }}>
          No orders ready for pickup.
        </div>
      ) : (
        <div className="qc-delivery-card" style={{ padding: 0 }}>
          <table className="qc-delivery-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Pickup Location</th>
                <th>Delivery Address</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {availableOrders.map(o => (
                <tr key={o.id}>
                  <td><strong>#{o.orderNumber}</strong></td>
                  <td>{o.vendorBusinessName}</td>
                  <td>
                    {o.deliveryAddress ? (
                      <>{o.deliveryAddress.addressLine1}, {o.deliveryAddress.city}</>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td>
                    <span className={`qc-status-badge qc-status-${o.status.toLowerCase()}`}>
                      {o.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="qc-btn-accept" 
                      style={{ background: "var(--forest-500)", color: "white", padding: "4px 8px", borderRadius: 4, border: "none", cursor: "pointer" }}
                      onClick={() => claimOrder(o.id)}
                    >Claim</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
