export const ONBOARDING_STEP_KEYS = {
  PROFILE_DETAILS: "profile-details",
  PARTNER_PREFERENCE: "partner-preference",
  PROFILE_PHOTO: "profile-photo",
  AADHAAR: "aadhaar",
  REVIEW: "review",
};

export const TOTAL_ONBOARDING_STEPS = 15;

export const onboardingSteps = [
  {
    key: ONBOARDING_STEP_KEYS.PROFILE_DETAILS,
    title: "Complete Profile",
    backendSteps: ["BASIC_DONE"],
    baseIndex: 4,
    subStepCount: 8,
  },
  {
    key: ONBOARDING_STEP_KEYS.PARTNER_PREFERENCE,
    title: "Partner Preferences",
    backendSteps: ["DETAILS_DONE", "PARTNER_PREFERENCE_DONE"],
    baseIndex: 12,
  },
  {
    // Backend still internally uses "MPIN_CREATED" as the state name right
    // after partner preferences (MPIN itself is auto-generated and unused —
    // see upsertPartnerPreference on the server), so this step just moves
    // straight on to Profile Photo with no separate screen shown to the user.
    key: ONBOARDING_STEP_KEYS.PROFILE_PHOTO,
    title: "Profile Photo",
    backendSteps: ["MPIN_CREATED"],
    baseIndex: 13,
  },
  {
    key: ONBOARDING_STEP_KEYS.AADHAAR,
    title: "Upload Aadhaar",
    backendSteps: ["PROFILE_PHOTO_UPLOADED", "AADHAAR_UPLOADED"],
    baseIndex: 14,
  },
  {
    key: ONBOARDING_STEP_KEYS.REVIEW,
    title: "Profile Review",
    backendSteps: ["IN_REVIEW"],
    baseIndex: 15,
  },
];

export const getStepProgress = (step, subIndex = 0) => {
  if (!step) return 0;
  return ((step.baseIndex + subIndex) / TOTAL_ONBOARDING_STEPS) * 100;
};

export const getStepByBackendStep = (backendStep) => {
  return (
    onboardingSteps.find((step) => step.backendSteps.includes(backendStep)) ||
    onboardingSteps[0]
  );
};

export const getStepByKey = (stepKey) => {
  return onboardingSteps.find((step) => step.key === stepKey) || onboardingSteps[0];
};

export const getStepIndex = (stepKey) => {
  return Math.max(
    0,
    onboardingSteps.findIndex((step) => step.key === stepKey),
  );
};