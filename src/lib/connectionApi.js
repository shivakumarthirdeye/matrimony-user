import { apiRequest } from "./axiosInstance";

export const sendConnectionRequest = (profileId, message) => apiRequest({ url: `/relationship/requests/${profileId}`, method: "POST", data: message ? { message } : {} });
export const getSentConnectionRequests = (params = {}) => apiRequest({ url: "/relationship/requests/sent", params });
export const getReceivedConnectionRequests = (params = {}) => apiRequest({ url: "/relationship/requests/received", params });
export const getPendingConnectionRequests = (params = {}) => apiRequest({ url: "/relationship/requests/pending", params });
export const getMyConnections = (params = {}) => apiRequest({ url: "/relationship/connections/me", params });
export const disconnectConnection = (connectionId, disconnectReason) => apiRequest({ url: `/relationship/connections/${connectionId}/disconnect`, method: "PATCH", data: disconnectReason ? { disconnectReason } : {} });
export const acceptConnectionRequest = (requestId) => apiRequest({ url: `/relationship/requests/${requestId}/accept`, method: "PATCH" });
export const rejectConnectionRequest = (requestId) => apiRequest({ url: `/relationship/requests/${requestId}/reject`, method: "PATCH" });
export const withdrawConnectionRequest = (requestId) => apiRequest({ url: `/relationship/requests/${requestId}/withdraw`, method: "PATCH" });
// Profiles whose contact this member has viewed: { profileIds: [], userIds: [] }.
export const getMyViewedProfiles = () => apiRequest({ url: "/relationship/contact-views/mine" });
