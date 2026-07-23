import axiosClient from "./axiosClient";

// Mirrors com.groceryapp.controller.AuthController
export const authApi = {
  // RegisterRequest: fullName, email, password, phone, role, businessName?, businessAddress?, gstNumber?
  register: (payload) => axiosClient.post("/auth/register", payload),

  // LoginRequest: email, password  ->  JwtResponse
  login: (payload) => axiosClient.post("/auth/login", payload),

  refresh: (refreshToken) => axiosClient.post("/auth/refresh", { refreshToken }),

  forgotPassword: (email) => axiosClient.post("/auth/forgot-password", { email }),

  resetPassword: (payload) => axiosClient.post("/auth/reset-password", payload),
};
