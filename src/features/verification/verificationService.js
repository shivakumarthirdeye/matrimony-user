import { apiRequest } from "../../lib/axiosInstance";

export const verifyAadhaarWithMobile = ({ aadhaarNumber, mobileNumber }) =>
  apiRequest({
    url: "/aadhaar-verification/validate",
    method: "POST",
    body: JSON.stringify({ aadhaarNumber, mobileNumber }),
  });

export const confirmAadhaarOtp = (otp) =>
  apiRequest({
    url: "/aadhaar-verification/otp/confirm",
    method: "POST",
    body: JSON.stringify({ otp }),
  });

export const resendAadhaarOtp = () =>
  apiRequest({
    url: "/aadhaar-verification/otp/resend",
    method: "POST",
  });

export const getAadhaarVerificationStatus = () =>
  apiRequest({ url: "/aadhaar-verification/status" });
