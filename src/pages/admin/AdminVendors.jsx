import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../api/adminApi";

/**
 * AdminVendors — displays all vendors with their current status.
 * Reuses the same table + badge components style as AdminVendorRequests.
 */
function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function initials(name) {
  if (!name) return "V";
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function StatusBadge({ status }) {
  const map = {
    PENDING:  { label: "Pending",  dot: "🟡", cls: "qc-status-badge--pending" },
    APPROVED: { label: "Approved", dot: "🟢", cls: "qc-status-badge--approved" },
    REJECTED: { label: "Rejected", dot: "🔴", cls: "qc-status-badge--rejected" },
    BLOCKED:  { label: "Blocked",  dot: "⚫", cls: "qc-status-badge--blocked" },
  };
  const cfg = map[status] ?? { label: status, dot: "⚪", cls: "" };
  return (
    <span className={`qc-status-badge ${cfg.cls}`}>
      {cfg.dot} {cfg.label}
    </span>
  );
}

export default function AdminVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const fetchAll = useCallback(() => {
    setLoading(true);
    setError("");
    adminApi
      .getAllVendors({ page: 0, size: 100 })
      .then((res) => {
        const content = res?.data?.content ?? res?.content ?? [];
        setVendors(content);
      })
      .catch((err) => setError(err.message || "Failed to fetch vendors."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return (
    <>
      <div className="qc-admin-page-header">
        <h1 className="qc-admin-page-title">All Vendors</h1>
        <p className="qc-admin-page-subtitle">
          Complete list of every vendor registered on the platform.
        </p>
      </div>

      {error && (
        <div className="form-error-banner" style={{ marginBottom: 24 }}>
          {error}
        </div>
      )}

      <div className="qc-admin-card">
        <div className="qc-admin-card-header">
          <span className="qc-admin-card-title">Vendors</span>
          <span className="qc-admin-card-count">
            {loading ? "Loading…" : `${vendors.length} total`}
          </span>
        </div>

        <div className="qc-admin-table-wrapper">
          {loading ? (
            <div className="qc-admin-spinner-wrap">
              <div className="qc-admin-spinner" />
              <span className="qc-admin-spinner-text">Loading vendors…</span>
            </div>
          ) : vendors.length === 0 ? (
            <div className="qc-admin-empty">
              <span className="qc-admin-empty-icon">🏬</span>
              <span className="qc-admin-empty-title">No Vendors Yet</span>
              <span className="qc-admin-empty-desc">
                Vendors who register on the platform will appear here.
              </span>
            </div>
          ) : (
            <table className="qc-admin-table" aria-label="All vendors">
              <thead>
                <tr>
                  <th>Vendor Name</th>
                  <th>Business Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Products</th>
                  <th>Registered</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <div className="qc-vendor-name-cell">
                        <div className="qc-vendor-avatar">{initials(v.businessName)}</div>
                        <span className="qc-vendor-name-primary">{v.fullName}</span>
                      </div>
                    </td>
                    <td>{v.businessName}</td>
                    <td>{v.email}</td>
                    <td>{v.phone ?? "—"}</td>
                    <td>{v.totalProducts ?? 0}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{fmtDate(v.createdAt)}</td>
                    <td><StatusBadge status={v.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
