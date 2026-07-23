import axiosClient from "./axiosClient";

/**
 * Admin API service — mirrors com.groceryapp.controller.AdminController.
 * All endpoints require ROLE_ADMIN (enforced by Spring Security on the backend
 * and by ProtectedRoute on the frontend).
 */
export const adminApi = {
  // ── Vendor management ──────────────────────────────────────────────────────

  /** GET /admin/vendors — all vendors (optional ?status filter, paginated) */
  getAllVendors: (params = {}) =>
    axiosClient.get("/admin/vendors", { params }),

  /** GET /admin/vendors/pending — vendors awaiting approval */
  getPendingVendors: (params = {}) =>
    axiosClient.get("/admin/vendors/pending", { params }),

  /** GET /admin/vendors/approved — already-approved vendors */
  getApprovedVendors: (params = {}) =>
    axiosClient.get("/admin/vendors/approved", { params }),

  /** GET /admin/vendors/rejected — rejected vendor applications */
  getRejectedVendors: (params = {}) =>
    axiosClient.get("/admin/vendors/rejected", { params }),

  /**
   * PUT /admin/vendors/{id}/approve
   * Approves a pending vendor; triggers an approval e-mail on the backend.
   */
  approveVendor: (vendorId) =>
    axiosClient.put(`/admin/vendors/${vendorId}/approve`),

  /**
   * PUT /admin/vendors/{id}/reject
   * Rejects a vendor application with a mandatory reason string.
   * @param {number} vendorId
   * @param {string} reason — required by the backend DTO
   */
  rejectVendor: (vendorId, reason) =>
    axiosClient.put(`/admin/vendors/${vendorId}/reject`, { reason }),

  // ── User management ────────────────────────────────────────────────────────

  /** GET /admin/users — paginated user list with optional keyword search */
  getAllUsers: (params = {}) =>
    axiosClient.get("/admin/users", { params }),

  /** PUT /admin/users/{id}/block */
  blockUser: (userId, reason) =>
    axiosClient.put(`/admin/users/${userId}/block`, { reason }),

  /** PUT /admin/users/{id}/unblock */
  unblockUser: (userId) =>
    axiosClient.put(`/admin/users/${userId}/unblock`),

  // ── Dashboard ──────────────────────────────────────────────────────────────

  /** GET /admin/dashboard — platform-wide statistics */
  getDashboardStats: () =>
    axiosClient.get("/admin/dashboard"),

  // ── Category management ────────────────────────────────────────────────────

  /** GET /admin/categories */
  getAllCategories: () =>
    axiosClient.get("/admin/categories"),
};
