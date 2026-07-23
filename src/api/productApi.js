import axiosClient from "./axiosClient";

// Mirrors com.groceryapp.controller.ProductController — all public, no auth
export const productApi = {
  browse: ({ page = 0, size = 12, sortBy = "createdAt", direction = "desc" } = {}) =>
    axiosClient.get("/products", { params: { page, size, sortBy, direction } }),

  search: ({ keyword, page = 0, size = 12 }) =>
    axiosClient.get("/products/search", { params: { keyword, page, size } }),

  filter: ({ categoryId, minPrice, maxPrice, keyword, page = 0, size = 12, sortBy = "createdAt", direction = "desc" }) =>
    axiosClient.get("/products/filter", {
      params: { categoryId, minPrice, maxPrice, keyword, page, size, sortBy, direction },
    }),

  getById: (id) => axiosClient.get(`/products/${id}`),
};
