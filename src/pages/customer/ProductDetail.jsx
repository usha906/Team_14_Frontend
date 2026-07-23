import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { productApi } from "../../api/productApi";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./product-detail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();

  useEffect(() => {
    setLoading(true);
    setError("");
    setAdded(false);
    productApi
      .getById(id)
      .then((res) => {
        setProduct(res.data);
        setActiveImage(0);
        setQty(1);
      })
      .catch((err) => setError(err.message || "Product not found."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container" style={{ padding: "60px 0" }}>Loading…</div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div>
        <Navbar />
        <div className="container qc-empty-block">
          <p>{error || "Product not found."}</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: 16 }}>
            Back to shopping
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const images = product.images?.length ? product.images : [{ imageUrl: null }];
  const wishlisted = isWishlisted(product.id);

  return (
    <div>
      <Navbar />

      <div className="container qc-pd">
        <div className="qc-pd-gallery">
          <div className="qc-pd-main-image">
            {images[activeImage]?.imageUrl ? (
              <img src={images[activeImage].imageUrl} alt={product.name} />
            ) : (
              <span className="qc-pd-placeholder">🥬</span>
            )}
          </div>
          {images.length > 1 && (
            <div className="qc-pd-thumbs">
              {images.map((im, i) => (
                <button
                  key={im.id || i}
                  className={i === activeImage ? "active" : ""}
                  onClick={() => setActiveImage(i)}
                >
                  {im.imageUrl ? <img src={im.imageUrl} alt="" /> : "🥬"}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="qc-pd-info">
          <span className="qc-pd-vendor">Sold by {product.vendorBusinessName}</span>
          <h1>{product.name}</h1>

          {product.averageRating > 0 && (
            <div className="qc-pd-rating">
              ★ {product.averageRating.toFixed(1)} <span>({product.totalReviews} reviews)</span>
            </div>
          )}

          <div className="qc-pd-price">
            <strong>₹{(hasDiscount ? product.discountPrice : product.price)?.toFixed(2)}</strong>
            {hasDiscount && <s>₹{product.price.toFixed(2)}</s>}
            <span>/{product.unit}</span>
          </div>

          {product.lowStock && <span className="qc-badge qc-badge-warn" style={{ position: "static" }}>Only a few left</span>}

          <p className="qc-pd-desc">{product.description}</p>

          <div className="qc-pd-actions">
            <div className="qc-qty-stepper">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stockQuantity, q + 1))}>+</button>
            </div>
            <button
              className="btn btn-primary"
              disabled={product.stockQuantity === 0}
              onClick={() => {
                addItem(product, qty);
                setAdded(true);
              }}
            >
              {product.stockQuantity === 0 ? "Out of stock" : added ? "Added ✓" : "Add to cart"}
            </button>
            <button
              className={`qc-wish-inline ${wishlisted ? "active" : ""}`}
              onClick={() => toggle(product)}
            >
              {wishlisted ? "♥ Wishlisted" : "♡ Wishlist"}
            </button>
          </div>

          <div className="qc-pd-meta">
            <div>
              <span>SKU</span>
              <strong>{product.sku}</strong>
            </div>
            <div>
              <span>Category</span>
              <strong>{product.categoryName}</strong>
            </div>
            <div>
              <span>In stock</span>
              <strong>{product.stockQuantity} {product.unit}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="container qc-pd-reviews">
        <h2>Ratings &amp; reviews</h2>
        {product.totalReviews > 0 ? (
          <p>{product.totalReviews} customers rated this product an average of {product.averageRating?.toFixed(1)} ★</p>
        ) : (
          <p className="qc-empty-block" style={{ padding: "24px 0" }}>No reviews yet — be the first to review this product.</p>
        )}
      </div>

      <Footer />
    </div>
  );
}
