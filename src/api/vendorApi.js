import axiosClient from "./axiosClient";

/**
 * Vendor API — mirrors /vendor/** endpoints.
 * All calls require ROLE_VENDOR JWT (injected automatically by axiosClient).
 */
export const vendorApi = {
  // ── Profile ──────────────────────────────────────────────────────────────
  getProfile: () => axiosClient.get("/vendor/profile"),
  updateProfile: (data) => axiosClient.put("/vendor/profile", data),
  uploadLogo: (formData) =>
    axiosClient.post("/vendor/profile/logo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // ── Dashboard ─────────────────────────────────────────────────────────────
  getDashboard: () => axiosClient.get("/vendor/dashboard"),

  // ── Products (own shop) ───────────────────────────────────────────────────
  getMyProducts: (params = {}) =>
    axiosClient.get("/vendor/products", { params }),

  createProduct: (data) => axiosClient.post("/vendor/products", data),

  updateProduct: (productId, data) =>
    axiosClient.put(`/vendor/products/${productId}`, data),

  deleteProduct: (productId) =>
    axiosClient.delete(`/vendor/products/${productId}`),

  reactivateProduct: (productId) =>
    axiosClient.put(`/vendor/products/${productId}/reactivate`),

  updateStock: (productId, stockQuantity) =>
    axiosClient.put(`/vendor/products/${productId}/stock`, { stockQuantity }),

  getLowStockProducts: () => axiosClient.get("/vendor/products/low-stock"),

  uploadProductImages: (productId, formData) =>
    axiosClient.post(`/vendor/products/${productId}/images`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  deleteProductImage: (productId, imageId) =>
    axiosClient.delete(`/vendor/products/${productId}/images/${imageId}`),
};

/**
 * Public shop API — mirrors /shops/** endpoints. No auth required.
 */
export const shopApi = {
  /** GET /shops — all approved vendor shops */
  getAllShops: () => axiosClient.get("/shops"),

  /** GET /shops/{vendorId} — single shop profile */
  getShopById: (vendorId) => axiosClient.get(`/shops/${vendorId}`),

  /** GET /shops/{vendorId}/products — active products in a shop */
  getShopProducts: (vendorId, params = {}) =>
    axiosClient.get(`/shops/${vendorId}/products`, { params }),
};
