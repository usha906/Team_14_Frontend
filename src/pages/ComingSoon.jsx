import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * Placeholder screen for routes that belong to later modules
 * (Customer catalog/cart/orders, Vendor dashboard, Admin panel).
 * Swapped out module-by-module as each is built.
 */
export default function ComingSoon({ title }) {
  return (
    <div>
      <Navbar />
      <div className="container" style={{ padding: "100px 0", textAlign: "center" }}>
        <h1 style={{ fontSize: 28 }}>{title}</h1>
        <p style={{ marginTop: 10 }}>This module is coming up next in the build.</p>
      </div>
      <Footer />
    </div>
  );
}
