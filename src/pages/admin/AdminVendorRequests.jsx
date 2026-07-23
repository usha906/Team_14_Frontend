import { useCallback, useEffect, useRef, useState } from "react";
import { adminApi } from "../../api/adminApi";

// ── Small reusable helpers ───────────────────────────────────────────────────

/** Formats an ISO date string to a human-readable locale date. */
function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Returns the first two characters of a business name, uppercased. */
function initials(name) {
  if (!name) return "V";
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

// ── Status badge component ───────────────────────────────────────────────────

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

// ── Toast notification component ─────────────────────────────────────────────

function Toast({ toasts }) {
  return (
    <div className="qc-toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`qc-toast${t.type === "error" ? " qc-toast--error" : ""}`}>
          <span className="qc-toast-icon">{t.type === "error" ? "❌" : "✅"}</span>
          <span className="qc-toast-message">{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ── Reject reason modal ───────────────────────────────────────────────────────

function RejectModal({ vendor, onConfirm, onCancel, busy }) {
  const [reason, setReason] = useState("");
  const textRef = useRef(null);

  // Auto-focus the textarea when the modal opens
  useEffect(() => {
    textRef.current?.focus();
  }, []);

  const handleConfirm = () => {
    if (!reason.trim()) {
      textRef.current?.focus();
      return;
    }
    onConfirm(reason.trim());
  };

  return (
    <div
      className="qc-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-modal-title"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="qc-modal">
        <h2 className="qc-modal-title" id="reject-modal-title">
          Reject Vendor Application
        </h2>
        <p className="qc-modal-desc">
          You are about to reject{" "}
          <strong>{vendor?.businessName ?? "this vendor"}</strong>. Please
          provide a reason — it will be sent to the vendor by e-mail.
        </p>

        <textarea
          ref={textRef}
          className="qc-modal-textarea"
          placeholder="Enter rejection reason…"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={500}
          id="reject-reason-textarea"
        />

        <div className="qc-modal-actions">
          <button
            className="qc-modal-cancel"
            onClick={onCancel}
            disabled={busy}
            id="reject-modal-cancel-btn"
          >
            Cancel
          </button>
          <button
            className="qc-modal-confirm"
            onClick={handleConfirm}
            disabled={busy || !reason.trim()}
            id="reject-modal-confirm-btn"
          >
            {busy ? "Rejecting…" : "Confirm Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Tab definitions ───────────────────────────────────────────────────────────

const TABS = [
  { key: "pending",  label: "Pending",  fetchFn: (p) => adminApi.getPendingVendors(p) },
  { key: "approved", label: "Approved", fetchFn: (p) => adminApi.getApprovedVendors(p) },
  { key: "rejected", label: "Rejected", fetchFn: (p) => adminApi.getRejectedVendors(p) },
  { key: "all",      label: "All",      fetchFn: (p) => adminApi.getAllVendors(p) },
];

// ── Main page component ───────────────────────────────────────────────────────

/**
 * AdminVendorRequests — lets an ADMIN review, approve, or reject vendor
 * applications. Tabs switch between Pending / Approved / Rejected / All.
 *
 * API calls:
 *   GET  /api/admin/vendors/pending
 *   GET  /api/admin/vendors/approved
 *   GET  /api/admin/vendors/rejected
 *   GET  /api/admin/vendors
 *   PUT  /api/admin/vendors/{id}/approve
 *   PUT  /api/admin/vendors/{id}/reject
 */
export default function AdminVendorRequests() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab]       = useState("pending");
  const [vendors, setVendors]           = useState([]);
  const [loading, setLoading]           = useState(false);
  const [actionBusy, setActionBusy]     = useState(null); // vendorId being actioned
  const [rejectTarget, setRejectTarget] = useState(null); // vendor awaiting reject modal
  const [toasts, setToasts]             = useState([]);
  const toastCounter                    = useRef(0);

  // ── Toast helpers ──────────────────────────────────────────────────────────

  const addToast = useCallback((message, type = "success") => {
    const id = ++toastCounter.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  // ── Data fetching ──────────────────────────────────────────────────────────

  const fetchVendors = useCallback(
    (tab = activeTab) => {
      const tabDef = TABS.find((t) => t.key === tab);
      if (!tabDef) return;

      setLoading(true);
      setVendors([]);

      tabDef
        .fetchFn({ page: 0, size: 50 })
        .then((res) => {
          // axiosClient unwraps ApiResponse → res is already the ApiResponse body
          // res.data is the PagedResponse<VendorResponse>
          const content = res?.data?.content ?? res?.content ?? [];
          setVendors(content);
        })
        .catch((err) => {
          addToast(err.message || "Failed to fetch vendors.", "error");
        })
        .finally(() => setLoading(false));
    },
    [activeTab, addToast]
  );

  // Fetch on mount and whenever the active tab changes
  useEffect(() => {
    fetchVendors(activeTab);
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Actions ────────────────────────────────────────────────────────────────

  const handleApprove = async (vendorId, businessName) => {
    setActionBusy(vendorId);
    try {
      await adminApi.approveVendor(vendorId);
      addToast(`✅ ${businessName} has been approved.`);
      fetchVendors(activeTab);
    } catch (err) {
      addToast(err.message || "Failed to approve vendor.", "error");
    } finally {
      setActionBusy(null);
    }
  };

  const handleRejectConfirm = async (reason) => {
    if (!rejectTarget) return;
    const { id: vendorId, businessName } = rejectTarget;

    setActionBusy(vendorId);
    try {
      await adminApi.rejectVendor(vendorId, reason);
      addToast(`Vendor "${businessName}" has been rejected.`);
      setRejectTarget(null);
      fetchVendors(activeTab);
    } catch (err) {
      addToast(err.message || "Failed to reject vendor.", "error");
    } finally {
      setActionBusy(null);
    }
  };

  // ── Render helpers ─────────────────────────────────────────────────────────

  const pendingCount = activeTab === "pending" ? vendors.length : undefined;

  const renderTableBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan={7}>
            <div className="qc-admin-spinner-wrap">
              <div className="qc-admin-spinner" />
              <span className="qc-admin-spinner-text">Loading vendors…</span>
            </div>
          </td>
        </tr>
      );
    }

    if (vendors.length === 0) {
      const emptyMessages = {
        pending:  { icon: "🎉", title: "No Pending Vendor Requests", desc: "All vendor applications have been reviewed." },
        approved: { icon: "🏪", title: "No Approved Vendors Yet",     desc: "Approved vendors will appear here." },
        rejected: { icon: "📭", title: "No Rejected Vendors",          desc: "Rejected vendor applications will appear here." },
        all:      { icon: "🏬", title: "No Vendors Found",             desc: "Registered vendors will appear here." },
      };
      const em = emptyMessages[activeTab];
      return (
        <tr>
          <td colSpan={7}>
            <div className="qc-admin-empty">
              <span className="qc-admin-empty-icon">{em.icon}</span>
              <span className="qc-admin-empty-title">{em.title}</span>
              <span className="qc-admin-empty-desc">{em.desc}</span>
            </div>
          </td>
        </tr>
      );
    }

    return vendors.map((vendor) => {
      const isBusy = actionBusy === vendor.id;

      return (
        <tr key={vendor.id}>
          {/* Vendor / Business Name */}
          <td>
            <div className="qc-vendor-name-cell">
              <div className="qc-vendor-avatar">
                {initials(vendor.businessName)}
              </div>
              <div>
                <div className="qc-vendor-name-primary">
                  {vendor.fullName}
                </div>
                <div className="qc-vendor-name-secondary">
                  {vendor.businessName}
                </div>
              </div>
            </div>
          </td>

          {/* Email */}
          <td>{vendor.email}</td>

          {/* Phone */}
          <td>{vendor.phone ?? "—"}</td>

          {/* Registration Date */}
          <td style={{ whiteSpace: "nowrap" }}>{fmtDate(vendor.createdAt)}</td>

          {/* Status */}
          <td>
            <StatusBadge status={vendor.status} />
          </td>

          {/* Actions */}
          <td>
            <div className="qc-action-group">
              {vendor.status !== "APPROVED" && (
                <button
                  className="qc-btn-approve"
                  disabled={isBusy}
                  onClick={() => handleApprove(vendor.id, vendor.businessName)}
                  title={`Approve ${vendor.businessName}`}
                  id={`approve-btn-${vendor.id}`}
                >
                  {isBusy ? "…" : "Approve"}
                </button>
              )}

              {vendor.status !== "REJECTED" && (
                <button
                  className="qc-btn-reject"
                  disabled={isBusy}
                  onClick={() =>
                    setRejectTarget({ id: vendor.id, businessName: vendor.businessName })
                  }
                  title={`Reject ${vendor.businessName}`}
                  id={`reject-btn-${vendor.id}`}
                >
                  {isBusy ? "…" : "Reject"}
                </button>
              )}

              {vendor.status === "APPROVED" && (
                <span style={{ fontSize: 13, color: "var(--forest-500)", fontWeight: 600 }}>
                  ✓ Active
                </span>
              )}

              {vendor.status === "REJECTED" && (
                <span style={{ fontSize: 13, color: "var(--tomato-600)", fontWeight: 600 }}>
                  ✗ Rejected
                </span>
              )}
            </div>
          </td>
        </tr>
      );
    });
  };

  // ── Full render ────────────────────────────────────────────────────────────

  return (
    <>
      {/* Toast notifications */}
      <Toast toasts={toasts} />

      {/* Reject reason modal */}
      {rejectTarget && (
        <RejectModal
          vendor={rejectTarget}
          onConfirm={handleRejectConfirm}
          onCancel={() => setRejectTarget(null)}
          busy={!!actionBusy}
        />
      )}

      {/* Page header */}
      <div className="qc-admin-page-header">
        <h1 className="qc-admin-page-title">Vendor Requests</h1>
        <p className="qc-admin-page-subtitle">
          Review and approve or reject vendor registration applications.
        </p>
      </div>

      {/* Tab filter */}
      <div className="qc-admin-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`qc-admin-tab${activeTab === tab.key ? " active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
            id={`tab-${tab.key}`}
          >
            {tab.label}
            {tab.key === "pending" && pendingCount > 0 && (
              <span
                className="qc-admin-nav-badge"
                style={{ marginLeft: 6 }}
              >
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Vendor table */}
      <div className="qc-admin-card">
        <div className="qc-admin-card-header">
          <span className="qc-admin-card-title">
            {TABS.find((t) => t.key === activeTab)?.label ?? ""} Vendors
          </span>
          <span className="qc-admin-card-count">
            {loading ? "Loading…" : `${vendors.length} record${vendors.length !== 1 ? "s" : ""}`}
          </span>
        </div>

        <div className="qc-admin-table-wrapper">
          <table className="qc-admin-table" aria-label="Vendor list">
            <thead>
              <tr>
                <th>Vendor Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>{renderTableBody()}</tbody>
          </table>
        </div>
      </div>
    </>
  );
}
