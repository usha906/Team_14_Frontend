import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Logo from "./Logo";
import "./navbar.css";

export default function Navbar() {
  const { isAuthenticated, user, logout, hasRole } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  // hasRole() now normalises ROLE_ prefix — both "ADMIN" and "ROLE_ADMIN" work
  const dashboardPath = hasRole("ADMIN")
    ? "/admin"
    : hasRole("VENDOR")
    ? "/vendor"
    : hasRole("DELIVERY_PARTNER")
    ? "/delivery"
    : "/account";

  return (
    <header className="qc-nav">
      <div className="container qc-nav-inner">
        <Link to="/">
          <Logo />
        </Link>

        <nav className="qc-nav-links">
          <Link to="/products">Groceries</Link>
          <Link to="/products?tag=deals">Deals</Link>
          <Link to="/stores">Stores</Link>
        </nav>

        <div className="qc-nav-actions">
          <Link to="/wishlist" className="qc-nav-icon-link" aria-label="Wishlist">
            ♡
          </Link>
          <Link to="/cart" className="qc-nav-icon-link" aria-label="Cart">
            🧺
            {itemCount > 0 && <span className="qc-nav-badge">{itemCount}</span>}
          </Link>
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="qc-nav-user">
                Hi, {user.fullName?.split(" ")[0]}
              </Link>
              <button className="btn btn-outline" onClick={() => { logout(); navigate("/"); }}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="qc-nav-user">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
