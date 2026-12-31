import { apiRequest } from "./axiosInstance";

export const getCurrentUser = () => apiRequest({ url: "/auth/me" });

export const logoutCurrentUser = () => apiRequest({ url: "/auth/logout", method: "POST" });
