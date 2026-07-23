import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { shopApi } from "../../api/vendorApi";

/**
 * AdminShops — admin view of all approved vendor shops.
 * Each shop card links to its public product page so the admin can browse
 * the full catalogue as a customer would.
 */
export default function AdminShops() {
  const [shops, setShops]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    shopApi.getAllShops()
      // axiosClient returns ApiResponse body: { success, message, data: [...] }
      .then((res) => setShops(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setError("Failed to load shops. Make sure the backend is running."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="qc-admin-page-header">
        <h1 className="qc-admin-page-title">All Shops</h1>
        <p className="qc-admin-page-subtitle">
          Overview of all approved vendor shops and their product counts.
        </p>
      </div>

      {error && <div style={{ color: "var(--tomato-600)", marginBottom: 20 }}>{error}</div>}

      {loading ? (
        <div className="qc-admin-spinner-wrap">
          <div className="qc-admin-spinner" />
          <span className="qc-admin-spinner-text">Loading shops…</span>
        </div>
      ) : shops.length === 0 ? (
        <div className="qc-admin-empty">
          <span className="qc-admin-empty-icon">🏬</span>
          <span className="qc-admin-empty-title">No Approved Shops Yet</span>
          <span className="qc-admin-empty-desc">
            Approve pending vendor requests to populate this list.
          </span>
          <Link
            to="/admin/vendor-requests"
            style={{
              marginTop: 16, display: "inline-block",
              background: "var(--forest-500)", color: "#fff",
              border: "none", borderRadius: "var(--radius-sm)",
              padding: "10px 20px", fontWeight: 700, fontSize: 14,
              textDecoration: "none",
            }}
          >
            📋 Review Vendor Requests
          </Link>
        </div>
      ) : (
        <div className="qc-admin-card">
          <div className="qc-admin-card-header">
            <span className="qc-admin-card-title">Approved Shops</span>
            <span className="qc-admin-card-count">{shops.length} shop{shops.length !== 1 ? "s" : ""}</span>
          </div>

          <div className="qc-admin-table-wrapper">
            <table className="qc-admin-table" aria-label="All shops">
              <thead>
                <tr>
                  <th>Shop Name</th>
                  <th>Owner</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Products</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shops.map((shop) => (
                  <tr key={shop.id}>
                    <td>
                      <div className="qc-vendor-name-cell">
                        <div className="qc-vendor-avatar" style={{ borderRadius: 10 }}>
                          {shop.businessLogoUrl
                            ? <img src={shop.businessLogoUrl} alt={shop.businessName}
                                   style={{ width: 36, height: 36, borderRadius: 10, objectFit: "cover" }} />
                            : "🏪"}
                        </div>
                        <div>
                          <div className="qc-vendor-name-primary">{shop.businessName}</div>
                          {shop.businessDescription && (
                            <div className="qc-vendor-name-secondary">
                              {shop.businessDescription.length > 50
                                ? shop.businessDescription.slice(0, 50) + "…"
                                : shop.businessDescription}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{shop.fullName}</td>
                    <td>{shop.email}</td>
                    <td>{shop.businessAddress ?? "—"}</td>
                    <td style={{ fontWeight: 700, color: "var(--forest-700)" }}>
                      {shop.totalProducts ?? 0}
                    </td>
                    <td>{shop.rating ? `⭐ ${Number(shop.rating).toFixed(1)}` : "—"}</td>
                    <td>
                      <Link
                        to={`/stores/${shop.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          background: "var(--forest-500)", color: "#fff",
                          border: "none", borderRadius: "var(--radius-sm)",
                          padding: "6px 14px", fontSize: 12, fontWeight: 700,
                          cursor: "pointer", textDecoration: "none", display: "inline-block",
                          transition: "background 0.15s",
                        }}
                      >
                        View Shop →
                      </Link>
                    </td>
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
