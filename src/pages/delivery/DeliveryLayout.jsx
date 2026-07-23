import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./delivery.css";

export default function DeliveryLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.fullName
    ? user.fullName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "DP";

  return (
    <div className="qc-delivery-layout">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="qc-delivery-sidebar">
        <NavLink to="/delivery" className="qc-delivery-brand" end>
          <div className="qc-delivery-brand-icon">🚚</div>
          <div>
            <div className="qc-delivery-brand-title">QuickCart</div>
            <div className="qc-delivery-brand-sub">Delivery Partner</div>
          </div>
        </NavLink>

        <div className="qc-delivery-nav-label">Deliveries</div>
        <NavLink
          to="/delivery"
          end
          className={({ isActive }) => "qc-delivery-nav-item" + (isActive ? " active" : "")}
        >
          <span className="qc-delivery-nav-icon">📦</span> Available Orders
        </NavLink>

        <div className="qc-delivery-nav-label">Account</div>
        <NavLink
          to="/delivery/profile"
          className={({ isActive }) => "qc-delivery-nav-item" + (isActive ? " active" : "")}
        >
          <span className="qc-delivery-nav-icon">👤</span> My Profile
        </NavLink>

        <div className="qc-delivery-sidebar-footer">
          <button className="qc-delivery-logout-btn" onClick={handleLogout}>
            <span className="qc-delivery-nav-icon">🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* ── Main area ───────────────────────────────────────────────────── */}
      <div className="qc-delivery-main">
        <header className="qc-delivery-topbar">
          <span className="qc-delivery-topbar-title">Delivery Partner Dashboard</span>
          <div className="qc-delivery-topbar-user">
            <div className="qc-delivery-avatar">{initials}</div>
            <div>
              <div className="qc-delivery-user-name">{user?.fullName ?? "Delivery"}</div>
              <div className="qc-delivery-user-role">Delivery Partner</div>
            </div>
          </div>
        </header>

        <div className="qc-delivery-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
