import { useCallback, useEffect, useMemo, useState } from "react";
import OnboardingShell from "../components/onboarding/OnboardingShell";
import StatusMessage from "../components/ui/StatusMessage";
import { getOnboardingStatus } from "../lib/onboardingApi";
import {
  getStepByBackendStep,
  getStepIndex,
  getStepProgress,
  onboardingSteps,
  ONBOARDING_STEP_KEYS,
} from "./onboardingSteps";
import AadhaarUploadForm from "./AadhaarUploadForm";
import PartnerPreferenceForm from "./PartnerPreferenceForm";
import ProfilePhotoForm from "./ProfilePhotoForm";
import ProfileDetailsForm from "./ProfileDetailsForm";
import RejectedProfileResubmit from "./RejectedProfileResubmit";
import ReviewPending from "./ReviewPending";
import StepPlaceholder from "./StepPlaceholder";
import { rememberOnboardingLanguage } from "../i18n/onboardingText";

// Answers and the sub-step position are kept in localStorage so a user can
// reload without losing them. They belong to one registration only, so they
// are wiped whenever a different account starts onboarding in this browser —
// otherwise the next person resumes on someone else's step with their answers.
const clearOnboardingDrafts = () => {
  window.localStorage.removeItem("profileDetailsFormDraft");
  window.localStorage.removeItem("profileDetailsScreenIndex");
  window.localStorage.removeItem("partnerPreferenceFormDraft");
};

const persistUrlHandoff = () => {
  if (typeof window === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  // The public site passes on the language the user picked there.
  rememberOnboardingLanguage(params.get("lang"));

  const token = params.get("token");
  const userId = params.get("userId");
  const step = params.get("step");

  if (userId && userId !== window.localStorage.getItem("onboardingUserId")) {
    clearOnboardingDrafts();
  }

  if (token) window.localStorage.setItem("onboardingToken", token);
  if (userId) window.localStorage.setItem("onboardingUserId", userId);
  if (step) window.localStorage.setItem("onboardingStep", step);

  if (token || userId) {
    window.history.replaceState({}, "", window.location.pathname);
  }
};

/**
 * The status call returns what the user already saved. The details form reads
 * a profile-shaped object, so this reshapes it. Returns null when there is
 * nothing saved yet, which leaves the form exactly as it was before.
 */
const profileFromDraft = (draft) => {
  if (!draft) return null;

  return {
    basicInfo: {
      maritalStatus: draft.maritalStatus || "",
      height: draft.height || undefined,
      weight: draft.weight || undefined,
    },
    lifestyle: draft.lifestyle || undefined,
    healthDisclosure: draft.healthDisclosure || undefined,
    education: draft.education || undefined,
    family: draft.family || undefined,
    horoscopeDetail: draft.horoscopeDetail || undefined,
    address: draft.address || undefined,
    employment: draft.employment || undefined,
    about: draft.about ? { aboutMe: draft.about } : undefined,
    hobbiesAndInterests: draft.hobbiesAndInterests || [],
  };
};

const getFallbackStep = () => {
  if (typeof window === "undefined") return onboardingSteps[0];

  const storedStep = window.localStorage.getItem("onboardingStep");
  return getStepByBackendStep(storedStep);
};

const OnboardingApp = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStatus = useCallback(
    async ({ shouldIgnore = () => false } = {}) => {
      persistUrlHandoff();

      try {
        setLoading(true);
        setError("");
        const result = await getOnboardingStatus();

        if (!shouldIgnore()) {
          setStatus(result);
          if (result?.onboardingStep) {
            window.localStorage.setItem("onboardingStep", result.onboardingStep);
          }
        }
      } catch (err) {
        if (!shouldIgnore()) {
          setError(
            err.status === 401
              ? "Your onboarding session expired. Please register or login again."
              : err.message || "Unable to load onboarding status.",
          );
        }
      } finally {
        if (!shouldIgnore()) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    let ignore = false;
    const timer = window.setTimeout(() => {
      loadStatus({ shouldIgnore: () => ignore });
    }, 0);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [loadStatus]);

  const activeStep = useMemo(() => {
    if (status?.onboardingStep) {
      return getStepByBackendStep(status.onboardingStep);
    }

    return getFallbackStep();
  }, [status]);

  const activeIndex = getStepIndex(activeStep.key);

  const mpinAlreadyCreated = Boolean(status?.mpinCreated);
  // Photo/Aadhaar re-entry is explicitly allowed even after MPIN creation --
  // going back from either step should never error and should redisplay
  // whatever was already uploaded (see initial*/allowKeepExisting props below).
  const canGoBackFromCurrentStep =
    !mpinAlreadyCreated ||
    activeStep.key === ONBOARDING_STEP_KEYS.PROFILE_PHOTO ||
    activeStep.key === ONBOARDING_STEP_KEYS.AADHAAR;

  const closeOnboarding = () => {
    window.location.href = "/";
  };

  // Once the profile is submitted there is nothing left to resume, so the
  // saved answers are dropped. This also leaves the browser clean for the
  // next person who registers on the same device.
  useEffect(() => {
    if (activeStep?.key === ONBOARDING_STEP_KEYS.REVIEW) {
      clearOnboardingDrafts();
    }
  }, [activeStep?.key]);

  const goBack = () => {
    if (!canGoBackFromCurrentStep) return;

    if (activeIndex <= 0) {
      window.history.back();
      return;
    }

    const targetStep = onboardingSteps[activeIndex - 1];

    if (targetStep.key === ONBOARDING_STEP_KEYS.PROFILE_DETAILS && targetStep.subStepCount) {
      window.localStorage.setItem(
        "profileDetailsScreenIndex",
        String(targetStep.subStepCount - 1),
      );
    }

    window.localStorage.setItem("onboardingStep", targetStep.backendSteps[0]);
    setStatus((prev) => ({
      ...(prev || {}),
      onboardingStep: targetStep.backendSteps[0],
      partnerPreferenceCompleted: false,
    }));
  };

  const goNextPlaceholder = () => {
    if (activeIndex >= onboardingSteps.length - 1) return;

    window.localStorage.setItem(
      "onboardingStep",
      onboardingSteps[activeIndex + 1].backendSteps[0],
    );
    setStatus((prev) => ({
      ...(prev || {}),
      onboardingStep: onboardingSteps[activeIndex + 1].backendSteps[0],
    }));
  };

  if (loading) {
    return (
      <OnboardingShell
        title="Loading your"
        highlight="onboarding"
        progress={getStepProgress(activeStep)}
        hideActions
        onBack={() => window.history.back()}
      >
        <StatusMessage
          title="Checking your progress"
          message="Please wait while we find the right step for your profile."
        />
      </OnboardingShell>
    );
  }

  if (error) {
    return (
      <OnboardingShell
        title="Resume"
        highlight="onboarding"
        progress={0}
        hideActions
        onBack={() => window.history.back()}
      >
        <StatusMessage
          title="Unable to resume"
          message={error}
          actionLabel="Try Again"
          onAction={() => window.location.reload()}
          tone="error"
        />
      </OnboardingShell>
    );
  }

  if (status?.status === "ACTIVE") {
    window.localStorage.removeItem("profileDetailsFormDraft");
    window.localStorage.removeItem("profileDetailsScreenIndex");
    window.localStorage.removeItem("partnerPreferenceFormDraft");
    window.location.replace("/dashboard");
    return null;
  }

  if (status?.reviewRejected || status?.status === "REJECTED") {
    return (
      <RejectedProfileResubmit
        onResubmitted={() => loadStatus()}
        onBackHome={() => {
          window.location.href = "/";
        }}
      />
    );
  }

  if (activeStep.key === ONBOARDING_STEP_KEYS.REVIEW) {
    return (
      <ReviewPending
        email={status?.email}
        onBackHome={() => {
          window.location.href = "/";
        }}
      />
    );
  }

  if (activeStep.key === ONBOARDING_STEP_KEYS.PROFILE_DETAILS) {
    return (
      <ProfileDetailsForm
        initialProfile={profileFromDraft(status?.profileDraft)}
        onCompleted={() => loadStatus()}
        onBack={() => window.history.back()}
        onClose={closeOnboarding}
        parentStep={activeStep}
      />
    );
  }

  if (activeStep.key === ONBOARDING_STEP_KEYS.PARTNER_PREFERENCE) {
    return (
      <PartnerPreferenceForm
        initialPreference={status?.preferenceDraft || null}
        onCompleted={() => loadStatus()}
        onBack={goBack}
        onClose={closeOnboarding}
        progress={getStepProgress(activeStep)}
        gender={status?.gender}
      />
    );
  }

  if (activeStep.key === ONBOARDING_STEP_KEYS.PROFILE_PHOTO) {
    return (
      <ProfilePhotoForm
        onCompleted={() => loadStatus()}
        onBack={goBack}
        showBack={canGoBackFromCurrentStep}
        onClose={closeOnboarding}
        progress={getStepProgress(activeStep)}
        initialPhotoUrl={status?.profilePhotoUrl || ""}
        allowKeepExisting={Boolean(status?.profilePhotoUrl)}
        initialGalleryPhotos={status?.galleryPhotos || []}
      />
    );
  }

  if (activeStep.key === ONBOARDING_STEP_KEYS.AADHAAR) {
    return (
      <AadhaarUploadForm
        onCompleted={() => loadStatus()}
        onBack={goBack}
        showBack={canGoBackFromCurrentStep}
        onClose={closeOnboarding}
        progress={getStepProgress(activeStep)}
        initialDocumentUrl={status?.aadhaarDocumentUrl || ""}
        allowKeepExisting={Boolean(status?.aadhaarDocumentUrl)}
      />
    );
  }

  return (
    <OnboardingShell
      title="Continue"
      highlight={activeStep.title}
      progress={getStepProgress(activeStep)}
      onBack={goBack}
      onNext={goNextPlaceholder}
      onSecondary={goNextPlaceholder}
    >
      <StepPlaceholder step={activeStep} />
    </OnboardingShell>
  );
};

export default OnboardingApp;
