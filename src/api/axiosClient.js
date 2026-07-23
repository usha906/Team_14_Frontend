import axios from "axios";

/**
 * Every QuickCart endpoint returns ApiResponse<T>:
 *   { success, message, data, timestamp }
 * This client unwraps that envelope on the way out so callers just get `data`,
 * and normalizes errors so callers just get a message string.
 */
const axiosClient = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("qc_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingQueue = [];

const flushQueue = (error, token = null) => {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  pendingQueue = [];
};

axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const { config, response } = error;

    // Attempt a silent refresh exactly once on 401s (not for auth endpoints themselves)
    if (
      response?.status === 401 &&
      !config._retry &&
      !config.url.includes("/auth/login") &&
      !config.url.includes("/auth/refresh")
    ) {
      const refreshToken = localStorage.getItem("qc_refresh_token");
      if (!refreshToken) {
        return Promise.reject(normalizeError(error));
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((token) => {
          config.headers.Authorization = `Bearer ${token}`;
          config._retry = true;
          return axiosClient(config);
        });
      }

      config._retry = true;
      isRefreshing = true;
      try {
        const res = await axios.post("/api/auth/refresh", { refreshToken });
        const newToken = res.data.data.accessToken;
        localStorage.setItem("qc_access_token", newToken);
        flushQueue(null, newToken);
        config.headers.Authorization = `Bearer ${newToken}`;
        return axiosClient(config);
      } catch (refreshErr) {
        flushQueue(refreshErr, null);
        localStorage.removeItem("qc_access_token");
        localStorage.removeItem("qc_refresh_token");
        localStorage.removeItem("qc_user");
        window.location.href = "/login";
        return Promise.reject(normalizeError(refreshErr));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

function normalizeError(error) {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong. Please try again.";
  return { message, status: error?.response?.status };
}

export default axiosClient;
