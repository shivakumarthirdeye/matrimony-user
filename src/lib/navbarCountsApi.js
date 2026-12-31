import { apiRequest } from "./axiosInstance";

export const getNavbarCounts = () => apiRequest({ url: "/user/me/navbar-counts" });
