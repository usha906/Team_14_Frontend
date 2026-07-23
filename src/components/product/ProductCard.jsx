import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import "./product.css";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  const image = product.images?.find((im) => im.isPrimary)?.imageUrl || product.images?.[0]?.imageUrl;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  return (
    <div className="qc-pcard">
      <Link to={`/products/${product.id}`} className="qc-pcard-media">
        {image ? (
          <img src={image} alt={product.name} loading="lazy" />
        ) : (
          <span className="qc-pcard-placeholder">🥬</span>
        )}
        {product.lowStock && <span className="qc-badge qc-badge-warn">Low stock</span>}
        {hasDiscount && !product.lowStock && <span className="qc-badge qc-badge-sale">Sale</span>}
      </Link>

      <button
        className={`qc-wish-btn ${wishlisted ? "active" : ""}`}
        onClick={() => toggle(product)}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        {wishlisted ? "♥" : "♡"}
      </button>

      <div className="qc-pcard-body">
        <span className="qc-pcard-vendor">{product.vendorBusinessName}</span>
        <Link to={`/products/${product.id}`}>
          <h3 className="qc-pcard-name">{product.name}</h3>
        </Link>

        {product.averageRating > 0 && (
          <div className="qc-pcard-rating">
            ★ {product.averageRating.toFixed(1)}
            <span>({product.totalReviews})</span>
          </div>
        )}

        <div className="qc-pcard-footer">
          <div className="qc-pcard-price">
            <strong>₹{(hasDiscount ? product.discountPrice : product.price)?.toFixed(2)}</strong>
            {hasDiscount && <s>₹{product.price.toFixed(2)}</s>}
            <span className="qc-pcard-unit">/{product.unit}</span>
          </div>
          <button
            className="qc-add-btn"
            onClick={() => addItem(product, 1)}
            disabled={product.stockQuantity === 0}
          >
            {product.stockQuantity === 0 ? "Out of stock" : "+"}
          </button>
        </div>
      </div>
    </div>
  );
}
