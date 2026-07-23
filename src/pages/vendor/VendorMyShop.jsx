import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { vendorApi } from "../../api/vendorApi";

/** Formats rupees */
const rupees = (n) =>
  n != null
    ? `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
    : "—";

/** Toast notification */
function Toast({ toasts }) {
  return (
    <div className="qc-vendor-toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`qc-vendor-toast${t.type === "error" ? " qc-vendor-toast--error" : ""}`}>
          <span className="qc-vendor-toast-icon">{t.type === "error" ? "❌" : "✅"}</span>
          <span className="qc-vendor-toast-message">{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * VendorMyShop — shows all of the vendor's own products in a table.
 * Provides actions: Edit (navigates to VendorAddEditProduct), Deactivate / Restore.
 * Vendor can also quickly update stock inline.
 */
export default function VendorMyShop() {
  const navigate        = useNavigate();
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [actionBusy, setActionBusy] = useState(null);
  const [toasts, setToasts]       = useState([]);
  const toastCounter              = useRef(0);
  const [filter, setFilter]       = useState("all"); // all | active | inactive

  // ── Toast helpers ──────────────────────────────────────────────────────────
  const addToast = useCallback((message, type = "success") => {
    const id = ++toastCounter.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  // ── Fetch products ─────────────────────────────────────────────────────────
  const fetchProducts = useCallback(() => {
    setLoading(true);
    vendorApi
      .getMyProducts({ page: 0, size: 100 })
      .then((res) => {
        const content = res?.data?.content ?? res?.content ?? [];
        setProducts(content);
      })
      .catch((err) => addToast(err.message || "Failed to fetch products.", "error"))
      .finally(() => setLoading(false));
  }, [addToast]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleDeactivate = async (product) => {
    setActionBusy(product.id);
    try {
      await vendorApi.deleteProduct(product.id);
      addToast(`"${product.name}" has been deactivated.`);
      fetchProducts();
    } catch (err) {
      addToast(err.message || "Failed to deactivate product.", "error");
    } finally {
      setActionBusy(null);
    }
  };

  const handleRestore = async (product) => {
    setActionBusy(product.id);
    try {
      await vendorApi.reactivateProduct(product.id);
      addToast(`"${product.name}" has been re-activated.`);
      fetchProducts();
    } catch (err) {
      addToast(err.message || "Failed to reactivate product.", "error");
    } finally {
      setActionBusy(null);
    }
  };

  const handleEdit = (product) => {
    navigate("/vendor/shop/add", { state: { product } });
  };

  // ── Filtering ──────────────────────────────────────────────────────────────
  const filtered = products.filter((p) => {
    if (filter === "active")   return p.active;
    if (filter === "inactive") return !p.active;
    return true;
  });

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <Toast toasts={toasts} />

      <div className="qc-vendor-page-header">
        <h1 className="qc-vendor-page-title">My Groceries</h1>
        <p className="qc-vendor-page-subtitle">
          Manage everything in your shop — add, edit, or deactivate products.
        </p>
      </div>

      {/* Top actions */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        {/* Filter tabs */}
        <div className="qc-admin-tabs">
          {[
            { key: "all",      label: "All" },
            { key: "active",   label: "Active" },
            { key: "inactive", label: "Inactive" },
          ].map((t) => (
            <button
              key={t.key}
              className={`qc-admin-tab${filter === t.key ? " active" : ""}`}
              onClick={() => setFilter(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          className="qc-btn-primary-vendor"
          onClick={() => navigate("/vendor/shop/add")}
        >
          ➕ Add New Product
        </button>
      </div>

      <div className="qc-vendor-card">
        <div className="qc-vendor-card-header">
          <span className="qc-vendor-card-title">Products</span>
          <span className="qc-vendor-card-count">
            {loading ? "Loading…" : `${filtered.length} item${filtered.length !== 1 ? "s" : ""}`}
          </span>
        </div>

        <div className="qc-vendor-table-wrapper">
          {loading ? (
            <div className="qc-vendor-spinner-wrap">
              <div className="qc-vendor-spinner" />
              <span className="qc-vendor-spinner-text">Loading products…</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="qc-vendor-empty">
              <span className="qc-vendor-empty-icon">📦</span>
              <span className="qc-vendor-empty-title">
                {filter === "all" ? "No Products Yet" : `No ${filter} products`}
              </span>
              <span className="qc-vendor-empty-desc">
                {filter === "all"
                  ? "Click \"Add New Product\" to start stocking your shop."
                  : "Change the filter above to see other products."}
              </span>
              {filter === "all" && (
                <button
                  className="qc-btn-primary-vendor"
                  style={{ marginTop: 16 }}
                  onClick={() => navigate("/vendor/shop/add")}
                >
                  ➕ Add First Product
                </button>
              )}
            </div>
          ) : (
            <table className="qc-vendor-table" aria-label="My products">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => {
                  const busy = actionBusy === product.id;
                  const isLow = product.lowStock;

                  return (
                    <tr key={product.id}>
                      {/* Product name */}
                      <td>
                        <div className="qc-product-name-cell">
                          <div className="qc-product-thumb">
                            {product.images?.[0]?.imageUrl
                              ? <img
                                  src={product.images[0].imageUrl}
                                  alt={product.name}
                                  style={{ width: 44, height: 44, objectFit: "cover", borderRadius: 8 }}
                                />
                              : "🛒"}
                          </div>
                          <div>
                            <div className="qc-product-name-primary">{product.name}</div>
                            {product.sku && (
                              <div className="qc-product-name-secondary">SKU: {product.sku}</div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td>{product.categoryName}</td>

                      {/* Price */}
                      <td>
                        {product.discountPrice ? (
                          <span>
                            <span style={{ textDecoration: "line-through", color: "var(--ink-400)", fontSize: 12, marginRight: 4 }}>
                              {rupees(product.price)}
                            </span>
                            <strong style={{ color: "var(--forest-700)" }}>{rupees(product.discountPrice)}</strong>
                          </span>
                        ) : (
                          <strong>{rupees(product.price)}</strong>
                        )}
                        <div style={{ fontSize: 11, color: "var(--ink-400)" }}>per {product.unit}</div>
                      </td>

                      {/* Stock */}
                      <td>
                        <span style={{ fontWeight: 700, color: isLow ? "var(--tomato-600)" : "var(--ink-900)" }}>
                          {product.stockQuantity}
                        </span>
                        {isLow && <div style={{ fontSize: 11, color: "var(--tomato-600)" }}>⚠️ Low stock</div>}
                      </td>

                      {/* Status badge */}
                      <td>
                        <span className={`qc-product-badge ${product.active
                          ? (isLow ? "qc-product-badge--lowstock" : "qc-product-badge--active")
                          : "qc-product-badge--inactive"}`}>
                          {product.active ? (isLow ? "Low Stock" : "Active") : "Inactive"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div className="qc-vendor-action-group">
                          <button
                            className="qc-btn-edit"
                            disabled={busy}
                            onClick={() => handleEdit(product)}
                            id={`edit-btn-${product.id}`}
                          >
                            ✏️ Edit
                          </button>

                          {product.active ? (
                            <button
                              className="qc-btn-danger"
                              disabled={busy}
                              onClick={() => handleDeactivate(product)}
                              id={`deactivate-btn-${product.id}`}
                            >
                              {busy ? "…" : "Deactivate"}
                            </button>
                          ) : (
                            <button
                              className="qc-btn-restore"
                              disabled={busy}
                              onClick={() => handleRestore(product)}
                              id={`restore-btn-${product.id}`}
                            >
                              {busy ? "…" : "Restore"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
