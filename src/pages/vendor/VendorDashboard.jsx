import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { vendorApi } from "../../api/vendorApi";

/**
 * VendorDashboard — landing page after vendor login.
 * Shows key shop metrics from GET /vendor/dashboard.
 */
export default function VendorDashboard() {
  const navigate = useNavigate();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState("");

  useEffect(() => {
    vendorApi.getDashboard()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message || "Failed to load dashboard."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="qc-vendor-spinner-wrap">
      <div className="qc-vendor-spinner" />
      <span className="qc-vendor-spinner-text">Loading dashboard…</span>
    </div>
  );

  const cards = data ? [
    { icon: "📦", value: data.totalProducts ?? 0,   label: "Total Products" },
    { icon: "✅", value: data.activeProducts ?? 0,   label: "Active Products" },
    { icon: "⚠️", value: data.lowStockCount ?? 0,    label: "Low Stock Items",
      highlight: (data.lowStockCount ?? 0) > 0 },
    { icon: "🛒", value: data.totalOrders ?? 0,      label: "Total Orders" },
    { icon: "⏳", value: data.pendingOrders ?? 0,    label: "Pending Orders" },
    { icon: "🚚", value: data.deliveredOrders ?? 0,  label: "Delivered Orders" },
    {
      icon: "💰",
      value: `₹${Number(data.totalRevenue ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
      label: "Total Revenue",
    },
    { icon: "⭐", value: data.rating ? data.rating.toFixed(1) : "—", label: "Shop Rating" },
  ] : [];

  return (
    <>
      {error && <div className="qc-vendor-error">{error}</div>}

      <div className="qc-vendor-page-header">
        <h1 className="qc-vendor-page-title">Dashboard</h1>
        <p className="qc-vendor-page-subtitle">Your shop performance at a glance.</p>
      </div>

      <div className="qc-vendor-stats-grid">
        {cards.map((c, i) => (
          <div
            key={i}
            className="qc-vendor-stat-card"
            style={{ borderColor: c.highlight ? "var(--tomato-600)" : undefined }}
          >
            <span className="qc-vendor-stat-icon">{c.icon}</span>
            <span className="qc-vendor-stat-value"
              style={{ color: c.highlight ? "var(--tomato-600)" : undefined }}>
              {c.value}
            </span>
            <span className="qc-vendor-stat-label">{c.label}</span>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="qc-vendor-card" style={{ maxWidth: 500 }}>
        <div className="qc-vendor-card-header">
          <span className="qc-vendor-card-title">Quick Actions</span>
        </div>
        <div style={{ padding: "20px 24px", display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="qc-btn-primary-vendor" onClick={() => navigate("/vendor/shop/add")}>
            ➕ Add New Product
          </button>
          <button className="qc-btn-cancel-vendor" onClick={() => navigate("/vendor/shop")}>
            🛒 Manage My Shop
          </button>
        </div>
      </div>

      {/* Low stock warnings */}
      {data?.lowStockProducts?.length > 0 && (
        <div className="qc-vendor-card" style={{ marginTop: 24 }}>
          <div className="qc-vendor-card-header">
            <span className="qc-vendor-card-title">⚠️ Low Stock Alerts</span>
            <span className="qc-vendor-card-count">{data.lowStockProducts.length} item(s)</span>
          </div>
          <div className="qc-vendor-table-wrapper">
            <table className="qc-vendor-table">
              <thead><tr>
                <th>Product</th><th>Category</th><th>Stock</th><th>Unit</th>
              </tr></thead>
              <tbody>
                {data.lowStockProducts.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.categoryName}</td>
                    <td style={{ color: "var(--tomato-600)", fontWeight: 700 }}>{p.stockQuantity}</td>
                    <td>{p.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
