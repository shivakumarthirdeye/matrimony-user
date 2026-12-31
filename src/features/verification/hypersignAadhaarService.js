import { apiRequest } from "../../lib/axiosInstance";

// Separate, parallel Hypersign Aadhaar test flow -- does not touch the
// existing Surepass-based Aadhaar verification endpoints in any way.
export const requestHypersignAadhaarOtp = (aadhaarNumber) =>
  apiRequest({
    url: "/aadhaar-verification/hypersign/otp/request",
    method: "POST",
    data: { aadhaarNumber },
  });

export const confirmHypersignAadhaarOtp = (otp) =>
  apiRequest({
    url: "/aadhaar-verification/hypersign/otp/confirm",
    method: "POST",
    data: { otp },
  });

export const getHypersignAadhaarStatus = () =>
  apiRequest({ url: "/aadhaar-verification/hypersign/status" });
