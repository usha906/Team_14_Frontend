import { useEffect, useState } from "react";
import { orderApi } from "../../api/orderApi";

export default function VendorOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = () => {
    setLoading(true);
    orderApi.getVendorOrders()
      .then(res => {
        const data = res.data?.data?.content || res.data?.content || [];
        setOrders(data);
      })
      .catch(err => setError("Failed to load orders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleAction = (id, action, status) => {
    let promise;
    if (action === "accept") promise = orderApi.acceptOrder(id);
    else if (action === "reject") {
      const reason = prompt("Enter rejection reason:");
      if (!reason) return;
      promise = orderApi.rejectOrder(id, reason);
    }
    else if (action === "status") promise = orderApi.updateOrderStatus(id, status);

    if (promise) {
      promise.then(() => fetchOrders()).catch(err => alert("Action failed"));
    }
  };

  if (loading) return <div className="qc-page">Loading orders...</div>;
  if (error) return <div className="qc-page" style={{ color: "red" }}>{error}</div>;

  return (
    <div className="qc-page">
      <h1 className="qc-page-title" style={{ marginBottom: 24 }}>Manage Orders</h1>
      
      {orders.length === 0 ? (
        <div className="qc-vendor-card" style={{ padding: 32, textAlign: "center" }}>
          No orders found.
        </div>
      ) : (
        <div className="qc-vendor-card" style={{ padding: 0 }}>
          <table className="qc-vendor-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td><strong>#{o.id}</strong></td>
                  <td>{o.customerName}</td>
                  <td>{o.items.length} items</td>
                  <td>₹{(o.totalAmount || 0).toFixed(2)}</td>
                  <td>
                    <span className={`qc-status-badge qc-status-${o.status.toLowerCase()}`}>
                      {o.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      {o.status === "PENDING" && (
                        <>
                          <button 
                            className="qc-btn-accept" 
                            style={{ background: "var(--forest-500)", color: "white", padding: "4px 8px", borderRadius: 4, border: "none", cursor: "pointer" }}
                            onClick={() => handleAction(o.id, "accept")}
                          >Accept</button>
                          <button 
                            className="qc-btn-reject" 
                            style={{ background: "var(--tomato-600)", color: "white", padding: "4px 8px", borderRadius: 4, border: "none", cursor: "pointer" }}
                            onClick={() => handleAction(o.id, "reject")}
                          >Reject</button>
                        </>
                      )}
                      {o.status === "ACCEPTED" && (
                        <button 
                          style={{ background: "var(--forest-500)", color: "white", padding: "4px 8px", borderRadius: 4, border: "none", cursor: "pointer" }}
                          onClick={() => handleAction(o.id, "status", "PACKED")}
                        >Mark Packed</button>
                      )}
                      {/* For now, just listing available actions based on backend allowed transitions */}
                    </div>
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
