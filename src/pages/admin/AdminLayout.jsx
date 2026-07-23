import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./admin.css";

/**
 * AdminLayout — persistent sidebar + topbar shell used by all Admin pages.
 * Child pages are rendered through <Outlet />.
 *
 * Navigation items are defined as a flat array so adding new sections
 * requires only one change in one place.
 */
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Derive initials for the avatar from the user's full name
  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "A";

  return (
    <div className="qc-admin">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="qc-admin-sidebar">
        {/* Brand */}
        <NavLink to="/admin" className="qc-admin-brand" end>
          <div className="qc-admin-brand-icon">🛒</div>
          <div className="qc-admin-brand-text">
            <span className="qc-admin-brand-title">QuickCart</span>
            <span className="qc-admin-brand-sub">Admin Panel</span>
          </div>
        </NavLink>

        {/* Navigation */}
        <nav className="qc-admin-nav-section">
          <div className="qc-admin-nav-label">Overview</div>

          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              "qc-admin-nav-item" + (isActive ? " active" : "")
            }
          >
            <span className="qc-admin-nav-icon">📊</span>
            Dashboard
          </NavLink>
        </nav>

        <nav className="qc-admin-nav-section">
          <div className="qc-admin-nav-label">Vendors</div>

          <NavLink
            to="/admin/vendor-requests"
            className={({ isActive }) =>
              "qc-admin-nav-item" + (isActive ? " active" : "")
            }
          >
            <span className="qc-admin-nav-icon">📋</span>
            Vendor Requests
          </NavLink>

          <NavLink
            to="/admin/vendors"
            className={({ isActive }) =>
              "qc-admin-nav-item" + (isActive ? " active" : "")
            }
          >
            <span className="qc-admin-nav-icon">🏪</span>
            All Vendors
          </NavLink>

          <NavLink
            to="/admin/shops"
            className={({ isActive }) =>
              "qc-admin-nav-item" + (isActive ? " active" : "")
            }
          >
            <span className="qc-admin-nav-icon">🏬</span>
            All Shops
          </NavLink>
        </nav>

        <nav className="qc-admin-nav-section">
          <div className="qc-admin-nav-label">Catalogue</div>

          <NavLink
            to="/admin/categories"
            className={({ isActive }) =>
              "qc-admin-nav-item" + (isActive ? " active" : "")
            }
          >
            <span className="qc-admin-nav-icon">🏷️</span>
            Categories
          </NavLink>
        </nav>

        <nav className="qc-admin-nav-section">
          <div className="qc-admin-nav-label">Users</div>

          <NavLink
            to="/admin/users"
            className={({ isActive }) =>
              "qc-admin-nav-item" + (isActive ? " active" : "")
            }
          >
            <span className="qc-admin-nav-icon">👥</span>
            All Users
          </NavLink>
        </nav>

        {/* Sidebar footer — logout */}
        <div className="qc-admin-sidebar-footer">
          <button className="qc-admin-logout-btn" onClick={handleLogout}>
            <span className="qc-admin-nav-icon">🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* ── Main area ───────────────────────────────────────────────────── */}
      <div className="qc-admin-main">
        {/* Top bar */}
        <header className="qc-admin-topbar">
          <span className="qc-admin-topbar-title">Admin Panel</span>

          <div className="qc-admin-topbar-user">
            <div className="qc-admin-avatar">{initials}</div>
            <div className="qc-admin-user-info">
              <span className="qc-admin-user-name">
                {user?.fullName ?? "Administrator"}
              </span>
              <span className="qc-admin-user-role">Admin</span>
            </div>
          </div>
        </header>

        {/* Page content injected here by child routes */}
        <div className="qc-admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
