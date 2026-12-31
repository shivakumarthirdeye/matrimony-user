import { apiRequest } from "../../lib/axiosInstance";

export const getProfileDetails = (id) =>
  apiRequest({ url: `/user/access-profile/${encodeURIComponent(id)}` });
