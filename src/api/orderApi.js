import axiosClient from "./axiosClient";

export const orderApi = {
  // Customer Methods
  placeOrder: (data) => axiosClient.post("/orders", data),
  getMyOrders: (params) => axiosClient.get("/orders", { params }),
  getOrderById: (id) => axiosClient.get(`/orders/${id}`),

  // Vendor Methods
  getVendorOrders: (params) => axiosClient.get("/vendor/orders", { params }),
  getVendorOrderById: (id) => axiosClient.get(`/vendor/orders/${id}`),
  acceptOrder: (id) => axiosClient.put(`/vendor/orders/${id}/accept`),
  rejectOrder: (id, reason) => axiosClient.put(`/vendor/orders/${id}/reject`, { reason }),
  updateOrderStatus: (id, status) => axiosClient.put(`/vendor/orders/${id}/status`, { status }),
};
