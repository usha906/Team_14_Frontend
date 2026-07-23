import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { shopApi } from "../../api/vendorApi";
import { useAuth } from "../../context/AuthContext";
import "../vendor/vendor.css";

/**
 * Shops — public page listing all approved vendor shops.
 *
 * Visibility rules enforced in the UI:
 *   • Customer → sees ALL approved shops
 *   • Vendor   → sees all shops EXCEPT their own (excluded by vendorId match)
 *   • Admin    → sees all shops (same as customer)
 *   • Guest    → sees all shops
 */
export default function Shops() {
  const { user, hasRole } = useAuth();
  const [shops, setShops]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [search, setSearch]   = useState("");

  useEffect(() => {
    shopApi.getAllShops()
      .then((res) => {
        // axiosClient returns response.data (the ApiResponse body).
        // ApiResponse shape: { success, message, data: [...] }
        let list = res?.data ?? res ?? [];
        if (!Array.isArray(list)) list = [];

        // Vendors see all shops EXCEPT their own
        if (hasRole("VENDOR") && user?.userId) {
          list = list.filter((s) => s.userId !== user.userId);
        }

        setShops(list);
      })
      .catch(() => setError("Failed to load shops. Make sure the backend is running."))
      .finally(() => setLoading(false));
  }, [user, hasRole]);

  // Client-side search filter
  const filtered = shops.filter((s) =>
    !search.trim() ||
    s.businessName.toLowerCase().includes(search.toLowerCase()) ||
    (s.businessDescription ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (s.businessAddress ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream-050)" }}>
      {/* Page header */}
      <div style={{
        background: "linear-gradient(135deg, var(--forest-700), var(--forest-500))",
        padding: "48px 32px 36px",
        textAlign: "center",
        color: "#fff",
      }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, margin: 0 }}>
          🏬 Shops on QuickCart
        </h1>
        <p style={{ fontSize: 16, opacity: 0.85, marginTop: 8 }}>
          Fresh groceries from your local vendors, delivered fast.
        </p>

        {/* Search bar */}
        <div style={{ maxWidth: 480, margin: "20px auto 0", position: "relative" }}>
          <input
            type="text"
            placeholder="Search shops by name or location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%", padding: "12px 20px", borderRadius: 100,
              border: "none", fontSize: 15, outline: "none",
              boxShadow: "0 4px 20px rgba(0,0,0,0.15)", boxSizing: "border-box",
            }}
          />
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "36px 24px" }}>
        {/* Back link */}
        <div style={{ marginBottom: 24 }}>
          <Link to="/" style={{ color: "var(--forest-700)", fontWeight: 700, textDecoration: "none", fontSize: 14 }}>
            ← Back to Home
          </Link>
        </div>

        {error && (
          <div className="qc-vendor-error" style={{ maxWidth: 600 }}>{error}</div>
        )}

        {loading ? (
          <div className="qc-vendor-spinner-wrap">
            <div className="qc-vendor-spinner" />
            <span className="qc-vendor-spinner-text">Loading shops…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="qc-vendor-empty">
            <span className="qc-vendor-empty-icon">🏬</span>
            <span className="qc-vendor-empty-title">
              {search ? "No shops match your search" : "No Shops Yet"}
            </span>
            <span className="qc-vendor-empty-desc">
              {search
                ? "Try a different search term."
                : "Vendor shops will appear here once approved by the admin."}
            </span>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 14, color: "var(--ink-400)", marginBottom: 20, fontWeight: 600 }}>
              {filtered.length} shop{filtered.length !== 1 ? "s" : ""} available
            </p>

            <div className="qc-shops-grid">
              {filtered.map((shop) => (
                <Link
                  key={shop.id}
                  to={`/stores/${shop.id}`}
                  className="qc-shop-card"
                  style={{ textDecoration: "none" }}
                >
                  {/* Banner */}
                  <div className="qc-shop-card-banner">
                    {shop.businessLogoUrl
                      ? <img
                          src={shop.businessLogoUrl}
                          alt={shop.businessName}
                          style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 16 }}
                        />
                      : "🏪"}
                  </div>

                  {/* Body */}
                  <div className="qc-shop-card-body">
                    <div className="qc-shop-name">{shop.businessName}</div>
                    <div className="qc-shop-desc">
                      {shop.businessDescription
                        ? shop.businessDescription.length > 80
                          ? shop.businessDescription.slice(0, 80) + "…"
                          : shop.businessDescription
                        : "Fresh groceries from your local vendor."}
                    </div>
                    <div className="qc-shop-meta">
                      <span className="qc-shop-meta-item">📦 {shop.totalProducts ?? 0} products</span>
                      {shop.rating && (
                        <span className="qc-shop-meta-item">⭐ {Number(shop.rating).toFixed(1)}</span>
                      )}
                      {shop.businessAddress && (
                        <span className="qc-shop-meta-item">📍 {shop.businessAddress.split(",")[0]}</span>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="qc-shop-card-footer">
                    <span style={{ fontSize: 12, color: "var(--ink-400)" }}>
                      Owned by {shop.fullName}
                    </span>
                    <span className="qc-shop-view-btn">Shop now →</span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
