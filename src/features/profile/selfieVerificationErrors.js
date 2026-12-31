// Maps a failed selfie verification request to what the member should see.
// action: "retry" (take another selfie), "photo-problem" (the profile photo
// itself can't be used; members can't change it, support has to),
// "wait" (try later, no immediate retry), "refresh".
export const getSelfieVerificationError = (error) => {
  const code = error?.data?.code;

  if (error?.code === "ECONNABORTED") {
    return {
      message: "Verification is taking too long. Please check your internet connection and try again.",
      action: "retry",
    };
  }

  if (error?.isNetworkError) {
    return {
      message: "Unable to connect to the server. Please check your internet connection and try again.",
      action: "retry",
    };
  }

  switch (code) {
    case "NO_PROFILE_PHOTO":
    case "PROFILE_PHOTO_FACE_NOT_FOUND":
    case "PROFILE_PHOTO_MULTIPLE_FACES":
      return { message: error.message, action: "photo-problem" };
    case "TOO_MANY_ATTEMPTS":
    case "FACE_SERVICE_UNAVAILABLE":
      return { message: error.message, action: "wait" };
    case "FACE_FLOW_UPDATED":
      return { message: error.message, action: "refresh" };
    default:
      break;
  }

  if (error?.status === 413) {
    return { message: "This photo is too large. Please retake the selfie.", action: "retry" };
  }

  return {
    message: error?.message || "Face verification could not be completed. Please try again.",
    action: "retry",
  };
};

// Members can't change their profile photo themselves, so this only asks
// for a better selfie.
export const SELFIE_NOT_MATCHED_MESSAGE =
  "Your selfie did not match your profile photo. Please make sure your face is clearly visible in good light and try again.";
