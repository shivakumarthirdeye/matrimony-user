import { apiRequest } from "./axiosInstance";

export const getNotifications = (params = {}) => apiRequest({ url: "/notifications", params });
export const getUnreadNotificationCount = () => apiRequest({ url: "/notifications/unread-count" });
export const markNotificationRead = (id) => apiRequest({ url: `/notifications/${id}/read`, method: "PATCH" });
export const markAllNotificationsRead = () => apiRequest({ url: "/notifications/read-all", method: "PATCH" });
export const registerNotificationDevice = (payload) => apiRequest({ url: "/notifications/devices", method: "POST", data: payload });
export const unregisterNotificationDevice = (token) => apiRequest({ url: "/notifications/devices", method: "DELETE", data: { token } });
