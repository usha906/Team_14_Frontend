import axiosClient from "./axiosClient";

// Mirrors com.groceryapp.controller.CategoryController — both endpoints are public
export const categoryApi = {
  getAll: () => axiosClient.get("/categories"),
  getById: (id) => axiosClient.get(`/categories/${id}`),
};
