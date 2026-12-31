import { apiRequest } from "./axiosInstance";

export const onboardingRequest = (endpoint, options = {}) => apiRequest({
  url: endpoint.replace(/^\/api\/v1/, ""),
  onboardingAuth: true,
  ...options,
});

export const getOnboardingStatus = () => {
  return onboardingRequest("/api/v1/onboarding/status");
};

export const getResubmissionProfile = () => {
  return onboardingRequest("/api/v1/onboarding/resubmission");
};

export const resubmitRejectedProfile = () => {
  return onboardingRequest("/api/v1/onboarding/resubmit", {
    method: "POST",
  });
};

export const getCastes = () => {
  return onboardingRequest("/api/v1/caste/options");
};

export const getReligions = () => {
  return onboardingRequest("/api/v1/caste/religions");
};

export const saveProfileDetails = (payload) => {
  return onboardingRequest("/api/v1/onboarding/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
};

export const savePartnerPreference = (payload) => {
  return onboardingRequest("/api/v1/onboarding/partner-preference", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
};

export const sendMobileOtp = () => {
  return onboardingRequest("/api/v1/onboarding/otp/send", {
    method: "POST",
    body: JSON.stringify({ purpose: "MOBILE_VERIFY" }),
  });
};

export const verifyMobileOtp = (code) => {
  return onboardingRequest("/api/v1/onboarding/otp/verify", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
};

export const createMpin = (payload) => {
  return onboardingRequest("/api/v1/onboarding/mpin", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

export const uploadProfilePhoto = (file) => {
  const formData = new FormData();
  formData.append("profilePhoto", file);

  return onboardingRequest("/api/v1/onboarding/profile-photo", {
    method: "POST",
    body: formData,
  });
};

export const uploadGalleryPhoto = (file) => {
  const formData = new FormData();
  formData.append("galleryPhoto", file);

  return onboardingRequest("/api/v1/onboarding/gallery-photo", {
    method: "POST",
    body: formData,
  });
};

export const removeGalleryPhoto = (publicId) => {
  return onboardingRequest("/api/v1/onboarding/gallery-photo", {
    method: "DELETE",
    body: JSON.stringify({ publicId }),
  });
};

export const skipProfilePhoto = () => {
  return onboardingRequest("/api/v1/onboarding/profile-photo/skip", {
    method: "POST",
  });
};

export const uploadAadhaar = (file, aadhaarNumber) => {
  const formData = new FormData();
  formData.append("aadhaar", file);
  formData.append("aadhaarNumber", aadhaarNumber);

  return onboardingRequest("/api/v1/onboarding/aadhaar", {
    method: "POST",
    body: formData,
  });
};

export const checkAadhaarAvailability = (aadhaarNumber) => {
  return onboardingRequest("/api/v1/onboarding/aadhaar/check", {
    method: "POST",
    body: JSON.stringify({ aadhaarNumber }),
  });
};
