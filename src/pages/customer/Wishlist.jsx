import { Link } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ProductCard from "../../components/product/ProductCard";
import "./customer.css";

export default function Wishlist() {
  const { items } = useWishlist();

  if (items.length === 0) {
    return (
      <div>
        <Navbar />
        <div className="container qc-empty-block">
          <div className="qc-empty-icon">♡</div>
          <h1 className="qc-page-title">Your wishlist is empty</h1>
          <p>Tap the heart on any product to save it here for later.</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: 18 }}>
            Browse products
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container qc-page">
        <h1 className="qc-page-title">Your wishlist</h1>
        <div className="qc-product-grid">
          {items.map((p) => (
            <ProductCard product={p} key={p.id} />
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
