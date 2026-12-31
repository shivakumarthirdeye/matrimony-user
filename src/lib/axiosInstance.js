import axios from "axios";

// Production always uses the live API; local dev uses the local server.
// VITE_API_URL, if set, still overrides both.
const configuredApiUrl =
  import.meta.env?.VITE_API_URL ||
  (import.meta.env?.PROD
    ? "https://api.shubhakalyana.com/api/v1"
    : "http://localhost:8080/api/v1");

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, "");
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  if (config.data && !(config.data instanceof FormData)) {
    config.headers.setContentType?.("application/json");
  }

  if (config.onboardingAuth && typeof window !== "undefined") {
    const token = window.localStorage.getItem("onboardingToken");
    const userId = window.localStorage.getItem("onboardingUserId");

    if (token && !config.headers.get("x-onboarding-token")) {
      config.headers.set("x-onboarding-token", token);
    }

    if (userId && !config.headers.get("x-user-id")) {
      config.headers.set("x-user-id", userId);
    }
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const payload = error.response?.data;
    // No response at all means the request never reached the server (backend
    // down, no internet, timeout, DNS/CORS failure) -- distinct from a normal
    // 4xx/5xx reply that DID come back with its own message.
    error.isNetworkError = !error.response;
    error.status = error.response?.status;
    error.data = payload;
    error.message =
      payload?.message ||
      (error.isNetworkError
        ? "Unable to connect to the server. Please check your internet connection."
        : error.message) ||
      "Unable to complete request";
    return Promise.reject(error);
  },
);

export const apiRequest = async (config) => {
  const { body, ...requestConfig } = config;
  const response = await axiosInstance.request({
    ...requestConfig,
    data: requestConfig.data ?? body,
  });
  const payload = response.data;

  if (payload?.success === false) {
    const error = new Error(payload.message || "Unable to complete request");
    error.status = response.status;
    error.data = payload;
    throw error;
  }

  if (payload && Object.prototype.hasOwnProperty.call(payload, "data")) {
    return payload.data;
  }

  return payload;
};

export default axiosInstance;
