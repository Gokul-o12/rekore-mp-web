import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_URL?.trim();
const normalizedBaseUrl = rawBaseUrl?.replace(/\/+$/, "");

export const BASE_URL =
  normalizedBaseUrl || "http://192.168.29.31:8080/api/v1";

const client = axios.create({ baseURL: BASE_URL, timeout: 15000 });

client.interceptors.request.use((config) => {
  const raw = localStorage.getItem("rekore-auth");
  if (raw) {
    try {
      const auth = JSON.parse(raw);
      if (auth?.state?.user?.token) {
        config.headers["Authorization"] = `Bearer ${auth.state.user.token}`;
      }
    } catch {
      // ignore parse errors
    }
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      try {
        const { useAuthStore } = await import("@/store/auth.store");
        useAuthStore.getState().clearUser();
      } catch {
        // ignore
      }
    }
    if (error.response?.data?.errors) {
      const details = Object.values(error.response.data.errors).join(", ");
      if (details && error.response.data) {
        error.response.data.message = `${error.response.data.message || 'Error'}: ${details}`;
      }
    }
    return Promise.reject(error);
  }
);

export default client;
