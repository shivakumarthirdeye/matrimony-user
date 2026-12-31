import axiosInstance from "../../lib/axiosInstance.js";

export const getAccountSettings = () =>
  axiosInstance.get("/settings/account");

export const updateEmail = (email) =>
  axiosInstance.post("/settings/update-email", { email });

export const sendEmailOtp = (email) =>
  axiosInstance.post("/settings/send-email-otp", { email });

export const verifyEmailOtp = (code) =>
  axiosInstance.post("/settings/verify-email-otp", { code });

export const sendMobileOtp = () =>
  axiosInstance.post("/settings/send-mobile-otp");

export const verifyMobileOtp = (code) =>
  axiosInstance.post("/settings/verify-mobile-otp", { code });

export const sendChangeMobileOtp = (newMobile) =>
  axiosInstance.post("/settings/send-change-mobile-otp", { newMobile });

export const verifyChangeMobileOtp = (code) =>
  axiosInstance.post("/settings/verify-change-mobile-otp", { code });

export const changePassword = (currentPassword, newPassword) =>
  axiosInstance.post("/settings/change-password", { currentPassword, newPassword });

export const requestDeleteAccount = () =>
  axiosInstance.post("/settings/delete-account-request");

export const saveLanguage = (language) =>
  axiosInstance.post("/settings/language", { language });

export const getMembership = () =>
  axiosInstance.get("/settings/membership");

export const submitSupportRequest = (requestType, description) =>
  axiosInstance.post("/settings/support", { requestType, description });

export const getMyComplaints = () =>
  axiosInstance.get("/complaints/my");
