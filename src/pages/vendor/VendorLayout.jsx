import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./vendor.css";

/**
 * VendorLayout — persistent sidebar + topbar shell for all Vendor pages.
 * Child pages render via <Outlet />.
 */
export default function VendorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.fullName
    ? user.fullName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "V";

  return (
    <div className="qc-vendor">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="qc-vendor-sidebar">
        <NavLink to="/vendor" className="qc-vendor-brand" end>
          <div className="qc-vendor-brand-icon">🏪</div>
          <div>
            <div className="qc-vendor-brand-title">QuickCart</div>
            <div className="qc-vendor-brand-sub">Vendor Panel</div>
          </div>
        </NavLink>

        <div className="qc-vendor-nav-label">Overview</div>
        <NavLink
          to="/vendor"
          end
          className={({ isActive }) => "qc-vendor-nav-item" + (isActive ? " active" : "")}
        >
          <span className="qc-vendor-nav-icon">📊</span> Dashboard
        </NavLink>
        <NavLink
          to="/vendor/orders"
          className={({ isActive }) => "qc-vendor-nav-item" + (isActive ? " active" : "")}
        >
          <span className="qc-vendor-nav-icon">📦</span> Orders
        </NavLink>

        <div className="qc-vendor-nav-label">My Shop</div>
        <NavLink
          to="/vendor/shop"
          className={({ isActive }) => "qc-vendor-nav-item" + (isActive ? " active" : "")}
        >
          <span className="qc-vendor-nav-icon">🛒</span> My Groceries
        </NavLink>
        <NavLink
          to="/vendor/shop/add"
          className={({ isActive }) => "qc-vendor-nav-item" + (isActive ? " active" : "")}
        >
          <span className="qc-vendor-nav-icon">➕</span> Add Product
        </NavLink>

        <div className="qc-vendor-nav-label">Browse</div>
        <NavLink
          to="/stores"
          className={() => "qc-vendor-nav-item"}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="qc-vendor-nav-icon">🏬</span> All Shops
        </NavLink>

        <div className="qc-vendor-nav-label">Account</div>
        <NavLink
          to="/vendor/profile"
          className={({ isActive }) => "qc-vendor-nav-item" + (isActive ? " active" : "")}
        >
          <span className="qc-vendor-nav-icon">👤</span> My Profile
        </NavLink>

        <div className="qc-vendor-sidebar-footer">
          <button className="qc-vendor-logout-btn" onClick={handleLogout}>
            <span className="qc-vendor-nav-icon">🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* ── Main area ───────────────────────────────────────────────────── */}
      <div className="qc-vendor-main">
        <header className="qc-vendor-topbar">
          <span className="qc-vendor-topbar-title">Vendor Panel</span>
          <div className="qc-vendor-topbar-user">
            <div className="qc-vendor-avatar">{initials}</div>
            <div>
              <div className="qc-vendor-user-name">{user?.fullName ?? "Vendor"}</div>
              <div className="qc-vendor-user-role">Vendor</div>
            </div>
          </div>
        </header>

        <div className="qc-vendor-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
