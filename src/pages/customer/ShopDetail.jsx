import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { shopApi } from "../../api/vendorApi";
import { useCart } from "../../context/CartContext";
import "../vendor/vendor.css";

/** Currency formatter */
const rupees = (n) => `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

/**
 * ShopDetail — public product catalogue for a single vendor shop.
 * Accessible to everyone (customers, vendors browsing competitor shops, guests).
 */
export default function ShopDetail() {
  const { vendorId } = useParams();
  const { addItem }  = useCart();

  const [shop, setShop]       = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [addedId, setAddedId] = useState(null); // track which item was just added
  const [search, setSearch]   = useState("");

  useEffect(() => {
    Promise.all([
      shopApi.getShopById(vendorId),
      shopApi.getShopProducts(vendorId, { page: 0, size: 100 }),
    ])
      .then(([shopRes, prodRes]) => {
        // axiosClient unwraps to ApiResponse: { success, message, data }
        setShop(shopRes?.data ?? shopRes);
        const content = prodRes?.data?.content ?? prodRes?.content ?? [];
        setProducts(content);
      })
      .catch(() => setError("Failed to load this shop. Please try again."))
      .finally(() => setLoading(false));
  }, [vendorId]);

  const handleAddToCart = (product) => {
    addItem(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const filtered = products.filter((p) =>
    !search.trim() ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.categoryName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="qc-vendor-spinner-wrap" style={{ minHeight: "60vh" }}>
      <div className="qc-vendor-spinner" />
      <span className="qc-vendor-spinner-text">Loading shop…</span>
    </div>
  );

  if (error) return (
    <div style={{ maxWidth: 600, margin: "80px auto", padding: 24 }}>
      <div className="qc-vendor-error">{error}</div>
      <Link to="/stores" style={{ color: "var(--forest-700)", fontWeight: 700, textDecoration: "none" }}>
        ← Back to Shops
      </Link>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream-050)", paddingBottom: 48 }}>
      {/* Shop header */}
      <div className="qc-shop-detail-header" style={{ maxWidth: 1100, margin: "24px auto", borderRadius: "var(--radius-md)" }}>
        <div className="qc-shop-detail-banner">🏪</div>

        <div className="qc-shop-detail-info">
          <div className="qc-shop-detail-logo">
            {shop?.businessLogoUrl
              ? <img src={shop.businessLogoUrl} alt={shop.businessName}
                     style={{ width: 64, height: 64, borderRadius: 13, objectFit: "cover" }} />
              : "🛒"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div>
                <div className="qc-shop-detail-name">{shop?.businessName}</div>
                {shop?.businessAddress && (
                  <div className="qc-shop-detail-address">📍 {shop.businessAddress}</div>
                )}
                {shop?.businessDescription && (
                  <div style={{ fontSize: 14, color: "var(--ink-400)", marginTop: 8, maxWidth: 500 }}>
                    {shop.businessDescription}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {shop?.rating && (
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--forest-900)" }}>
                      ⭐ {Number(shop.rating).toFixed(1)}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--ink-400)" }}>Rating</div>
                  </div>
                )}
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--forest-900)" }}>
                    {products.length}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-400)" }}>Products</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products section */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px" }}>
        {/* Back + search */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <Link to="/stores" style={{ color: "var(--forest-700)", fontWeight: 700, textDecoration: "none", fontSize: 14 }}>
            ← All Shops
          </Link>
          <input
            type="text"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "9px 16px", border: "1.5px solid var(--line)",
              borderRadius: 100, fontSize: 14, outline: "none",
              fontFamily: "var(--font-body)", minWidth: 220,
            }}
          />
        </div>

        <h2 className="qc-products-section-title">
          {search
            ? `Results for "${search}" (${filtered.length})`
            : `All Products (${products.length})`}
        </h2>

        {filtered.length === 0 ? (
          <div className="qc-vendor-empty">
            <span className="qc-vendor-empty-icon">{search ? "🔍" : "📦"}</span>
            <span className="qc-vendor-empty-title">
              {search ? "No products match your search" : "No Products Yet"}
            </span>
            <span className="qc-vendor-empty-desc">
              {search ? "Try a different keyword." : "This shop hasn't added any products yet."}
            </span>
          </div>
        ) : (
          <div className="qc-products-grid">
            {filtered.map((product) => (
              <div
                key={product.id}
                style={{
                  background: "#fff", borderRadius: "var(--radius-md)",
                  boxShadow: "var(--shadow-card)", border: "1px solid var(--line)",
                  overflow: "hidden", display: "flex", flexDirection: "column",
                  transition: "box-shadow 0.2s, transform 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = "var(--shadow-pop)";
                  e.currentTarget.style.transform = "translateY(-3px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = "var(--shadow-card)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {/* Product image */}
                <div style={{
                  height: 140, background: "var(--forest-100)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 48, overflow: "hidden",
                }}>
                  {product.images?.[0]?.imageUrl
                    ? <img
                        src={product.images[0].imageUrl}
                        alt={product.name}
                        style={{ width: "100%", height: 140, objectFit: "cover" }}
                      />
                    : "🛒"}
                </div>

                {/* Product info */}
                <div style={{ padding: "14px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ fontSize: 11, color: "var(--forest-600)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {product.categoryName}
                  </div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15, color: "var(--ink-900)", lineHeight: 1.3 }}>
                    {product.name}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-400)" }}>per {product.unit}</div>

                  {/* Price */}
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 4 }}>
                    {product.discountPrice ? (
                      <>
                        <span style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 700, color: "var(--forest-700)" }}>
                          {rupees(product.discountPrice)}
                        </span>
                        <span style={{ fontSize: 12, textDecoration: "line-through", color: "var(--ink-400)" }}>
                          {rupees(product.price)}
                        </span>
                      </>
                    ) : (
                      <span style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 700, color: "var(--forest-700)" }}>
                        {rupees(product.price)}
                      </span>
                    )}
                  </div>

                  {/* Stock badge */}
                  {product.stockQuantity <= 0 ? (
                    <span style={{ fontSize: 11, color: "var(--tomato-600)", fontWeight: 700 }}>Out of stock</span>
                  ) : product.lowStock ? (
                    <span style={{ fontSize: 11, color: "#b45309", fontWeight: 700 }}>⚠️ Only {product.stockQuantity} left</span>
                  ) : (
                    <span style={{ fontSize: 11, color: "var(--forest-600)", fontWeight: 700 }}>In stock</span>
                  )}
                </div>

                {/* Add to cart */}
                <div style={{ padding: "0 16px 16px" }}>
                  <button
                    style={{
                      width: "100%", padding: "10px",
                      background: addedId === product.id ? "var(--forest-700)" : "var(--forest-500)",
                      color: "#fff", border: "none", borderRadius: "var(--radius-sm)",
                      fontSize: 13, fontWeight: 700, cursor: product.stockQuantity <= 0 ? "not-allowed" : "pointer",
                      opacity: product.stockQuantity <= 0 ? 0.5 : 1,
                      transition: "background 0.2s",
                    }}
                    disabled={product.stockQuantity <= 0}
                    onClick={() => handleAddToCart(product)}
                  >
                    {addedId === product.id ? "✅ Added!" : product.stockQuantity <= 0 ? "Out of Stock" : "Add to Cart"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
