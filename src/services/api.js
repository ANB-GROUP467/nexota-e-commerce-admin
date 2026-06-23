import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://backend-for-nexota-ecommerce-fyob.vercel.app/api";

const TOKEN_KEY = "nexota_admin_token";
const USER_KEY = "nexota_admin_user";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

export const getAdminToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const getAdminUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
};

export const setAdminSession = ({ token, user }) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const clearAdminSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

api.interceptors.request.use((config) => {
  const token = getAdminToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAdminSession();

      window.dispatchEvent(
        new CustomEvent("nexota-admin:unauthorized", {
          detail: {
            message: "Session expired. Please login again.",
          },
        }),
      );
    }

    return Promise.reject(error);
  },
);

export default api;
