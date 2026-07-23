import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminApi } from "../../api/adminApi";

/**
 * AdminDashboard — overview page showing platform-wide statistics.
 * Fetches data from GET /admin/dashboard and renders a stats-card grid.
 */
export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .getDashboardStats()
      .then((res) => setStats(res.data))
      .catch((err) =>
        setError(err.message || "Failed to load dashboard statistics.")
      )
      .finally(() => setLoading(false));
  }, []);

  // ── Stat card definitions ────────────────────────────────────────────────
  const statCards = stats
    ? [
        {
          icon: "👥",
          value: stats.totalUsers ?? 0,
          label: "Total Users",
        },
        {
          icon: "🛍️",
          value: stats.totalCustomers ?? 0,
          label: "Customers",
        },
        {
          icon: "🏪",
          value: stats.totalVendors ?? 0,
          label: "Vendors",
        },
        {
          icon: "⏳",
          value: stats.pendingVendorApprovals ?? 0,
          label: "Pending Approvals",
          highlight: (stats.pendingVendorApprovals ?? 0) > 0,
          onClick: () => navigate("/admin/vendor-requests"),
        },
        {
          icon: "📦",
          value: stats.totalActiveProducts ?? 0,
          label: "Active Products",
        },
        {
          icon: "🛒",
          value: stats.totalOrders ?? 0,
          label: "Total Orders",
        },
        {
          icon: "🚚",
          value: stats.pendingOrders ?? 0,
          label: "Pending Orders",
        },
        {
          icon: "✅",
          value: stats.deliveredOrders ?? 0,
          label: "Delivered Orders",
        },
        {
          icon: "💰",
          value: stats.totalPlatformRevenue != null
            ? `₹${Number(stats.totalPlatformRevenue).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
            : "₹0.00",
          label: "Total Revenue",
        },
      ]
    : [];

  // ── Render ───────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="qc-admin-spinner-wrap">
        <div className="qc-admin-spinner" />
        <span className="qc-admin-spinner-text">Loading dashboard…</span>
      </div>
    );
  }

  return (
    <>
      <div className="qc-admin-page-header">
        <h1 className="qc-admin-page-title">Dashboard</h1>
        <p className="qc-admin-page-subtitle">
          Platform-wide overview — all key metrics at a glance.
        </p>
      </div>

      {error && (
        <div
          className="form-error-banner"
          style={{ marginBottom: 24, borderRadius: "var(--radius-sm)" }}
        >
          {error}
        </div>
      )}

      {/* Stats grid */}
      <div className="qc-admin-stats-grid">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            className="qc-admin-stat-card"
            style={{
              cursor: card.onClick ? "pointer" : "default",
              borderColor: card.highlight ? "var(--tomato-600)" : undefined,
            }}
            onClick={card.onClick}
            role={card.onClick ? "button" : undefined}
            tabIndex={card.onClick ? 0 : undefined}
            onKeyDown={
              card.onClick
                ? (e) => e.key === "Enter" && card.onClick()
                : undefined
            }
          >
            <span className="qc-admin-stat-icon">{card.icon}</span>
            <span
              className="qc-admin-stat-value"
              style={{ color: card.highlight ? "var(--tomato-600)" : undefined }}
            >
              {card.value}
            </span>
            <span className="qc-admin-stat-label">{card.label}</span>
            {card.highlight && (
              <span
                style={{
                  fontSize: 11,
                  color: "var(--tomato-600)",
                  fontWeight: 700,
                }}
              >
                Click to review →
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="qc-admin-card" style={{ maxWidth: 540 }}>
        <div className="qc-admin-card-header">
          <span className="qc-admin-card-title">Quick Actions</span>
        </div>
        <div style={{ padding: "20px 24px", display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            className="qc-btn-approve"
            style={{ fontSize: 14, padding: "10px 20px" }}
            onClick={() => navigate("/admin/vendor-requests")}
          >
            📋 Review Vendor Requests
          </button>
          <button
            className="qc-btn-reject"
            style={{ fontSize: 14, padding: "10px 20px", borderRadius: "var(--radius-sm)" }}
            onClick={() => navigate("/admin/vendors")}
          >
            🏪 Manage All Vendors
          </button>
        </div>
      </div>
    </>
  );
}
