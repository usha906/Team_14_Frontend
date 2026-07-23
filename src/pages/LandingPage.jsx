import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { categoryApi } from "../api/categoryApi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./landing.css";

const FALLBACK_CATEGORIES = [
  { id: 1, name: "Fruits & Vegetables" },
  { id: 2, name: "Dairy & Eggs" },
  { id: 3, name: "Meat & Seafood" },
  { id: 4, name: "Bakery" },
  { id: 5, name: "Beverages" },
  { id: 6, name: "Household" },
];

export default function LandingPage() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    let active = true;
    categoryApi
      .getAll()
      .then((res) => {
        if (active && res.data?.length) setCategories(res.data);
      })
      .catch(() => {
        // API not reachable yet in this environment — fallback list stays visible
      })
      .finally(() => active && setLoadingCategories(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <Navbar />

      <section className="qc-hero">
        <div className="container qc-hero-inner">
          <div className="qc-hero-copy">
            <span className="qc-eyebrow">Hyperlocal grocery marketplace</span>
            <h1>
              Your neighborhood
              <br />
              market, <em>online.</em>
            </h1>
            <p className="qc-hero-sub">
              QuickCart connects you to the grocers, butchers, and bakers already
              on your street — picked, packed, and at your door in under 60 minutes.
            </p>
            <div className="qc-hero-actions">
              <Link to="/products" className="btn btn-primary">
                Start shopping
              </Link>
              <Link to="/register?role=VENDOR" className="btn btn-outline">
                Sell on QuickCart
              </Link>
            </div>
            <div className="qc-hero-stats">
              <div>
                <strong>60+</strong>
                <span>local vendors</span>
              </div>
              <div>
                <strong>45 min</strong>
                <span>avg. delivery</span>
              </div>
              <div>
                <strong>4.8★</strong>
                <span>customer rating</span>
              </div>
            </div>
          </div>

          <div className="qc-hero-art" aria-hidden="true">
            <div className="qc-crate qc-crate-1">🥬</div>
            <div className="qc-crate qc-crate-2">🍅</div>
            <div className="qc-crate qc-crate-3">🥛</div>
            <div className="qc-crate qc-crate-4">🍞</div>
          </div>
        </div>
      </section>

      <section className="qc-section">
        <div className="container">
          <div className="qc-section-head">
            <h2>Shop by category</h2>
            <Link to="/products" className="qc-link">
              View all →
            </Link>
          </div>
          <div className={`qc-cat-grid ${loadingCategories ? "is-loading" : ""}`}>
            {categories.slice(0, 8).map((cat) => (
              <Link to={`/products?category=${cat.id}`} className="qc-cat-tile" key={cat.id}>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="qc-section qc-how">
        <div className="container">
          <h2>How QuickCart works</h2>
          <div className="qc-how-grid">
            <div className="qc-how-step">
              <span className="qc-how-num">01</span>
              <h3>Find your store</h3>
              <p>See every vendor near you, ranked by distance and delivery time.</p>
            </div>
            <div className="qc-how-step">
              <span className="qc-how-num">02</span>
              <h3>Order in minutes</h3>
              <p>Fill your cart across multiple vendors and check out once.</p>
            </div>
            <div className="qc-how-step">
              <span className="qc-how-num">03</span>
              <h3>Track it live</h3>
              <p>Watch your order move from vendor to delivery partner to your door.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="qc-vendor-cta">
        <div className="container qc-vendor-cta-inner">
          <div>
            <h2>Own a grocery store?</h2>
            <p>Join QuickCart and reach shoppers already looking for what you sell.</p>
          </div>
          <Link to="/register?role=VENDOR" className="btn btn-primary">
            Register your store
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
