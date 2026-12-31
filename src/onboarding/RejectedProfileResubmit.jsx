import { useEffect, useMemo, useState } from "react";
import OnboardingShell from "../components/onboarding/OnboardingShell";
import StatusMessage from "../components/ui/StatusMessage";
import {
  getResubmissionProfile,
  resubmitRejectedProfile,
} from "../lib/onboardingApi";
import AadhaarUploadForm from "./AadhaarUploadForm";
import PartnerPreferenceForm from "./PartnerPreferenceForm";
import ProfileDetailsForm from "./ProfileDetailsForm";
import ProfilePhotoForm from "./ProfilePhotoForm";
import { API_ORIGIN } from "../lib/axiosInstance";

const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}/${url.replace(/\\/g, "/").replace(/^\/?/, "")}`;
};

const getProfilePhoto = (profile) => {
  const photos = profile?.photos || [];
  return photos.find((photo) => photo.isProfilePhoto)?.url || photos[0]?.url || "";
};

const editOptions = [
  {
    key: "profile",
    title: "Profile details",
    description: "Personal, education, employment, family, address, and about details.",
  },
  {
    key: "preference",
    title: "Partner preferences",
    description: "Preferred caste, education, profession, resident, age, and religion.",
  },
  {
    key: "photo",
    title: "Profile photo",
    description: "Replace your display photo if the submitted image was unclear.",
  },
  {
    key: "aadhaar",
    title: "Aadhaar document",
    description: "Upload a clear JPG, PNG, or PDF document for verification.",
  },
];

const RejectedProfileResubmit = ({ onResubmitted, onBackHome }) => {
  const [data, setData] = useState(null);
  const [mode, setMode] = useState("summary");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getResubmissionProfile();
      setData(result);
    } catch (err) {
      setError(err.message || "Unable to load rejected profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await getResubmissionProfile();
        if (!ignore) setData(result);
      } catch (err) {
        if (!ignore) setError(err.message || "Unable to load rejected profile.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      ignore = true;
    };
  }, []);

  const profile = useMemo(() => data?.profile || {}, [data?.profile]);
  const partnerPreference = data?.partnerPreference || data?.partnerPrefrence || null;
  const rejectionReason = data?.rejectionReason || profile.documents?.rejectionReason || "";
  const profilePhotoUrl = useMemo(() => resolveMediaUrl(getProfilePhoto(profile)), [profile]);
  const aadhaarUrl = resolveMediaUrl(profile.documents?.aadhaarcard?.url);

  const finishEdit = async () => {
    await loadProfile();
    setMode("summary");
  };

  const submitForReview = async () => {
    try {
      setSubmitting(true);
      setError("");
      await resubmitRejectedProfile();
      onResubmitted?.();
    } catch (err) {
      setError(err.message || "Unable to resubmit profile.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <OnboardingShell
        title="Loading rejected"
        highlight="profile"
        progress={100}
        hideActions
        onBack={onBackHome}
      >
        <StatusMessage
          title="Checking your profile"
          message="Please wait while we load your submitted details."
        />
      </OnboardingShell>
    );
  }

  if (error && !data) {
    return (
      <OnboardingShell
        title="Resume"
        highlight="profile"
        progress={100}
        hideActions
        onBack={onBackHome}
      >
        <StatusMessage
          title="Unable to load"
          message={error}
          actionLabel="Try Again"
          onAction={loadProfile}
          tone="error"
        />
      </OnboardingShell>
    );
  }

  if (mode === "profile") {
    return (
      <ProfileDetailsForm
        initialProfile={profile}
        onCompleted={finishEdit}
        onBack={() => setMode("summary")}
      />
    );
  }

  if (mode === "preference") {
    return (
      <PartnerPreferenceForm
        initialPreference={partnerPreference}
        onCompleted={finishEdit}
        onBack={() => setMode("summary")}
      />
    );
  }

  if (mode === "photo") {
    return (
      <ProfilePhotoForm
        initialPhotoUrl={profilePhotoUrl}
        allowKeepExisting
        onCompleted={finishEdit}
        onBack={() => setMode("summary")}
      />
    );
  }

  if (mode === "aadhaar") {
    return (
      <AadhaarUploadForm
        initialDocumentUrl={aadhaarUrl}
        allowKeepExisting
        onCompleted={finishEdit}
        onBack={() => setMode("summary")}
      />
    );
  }

  return (
    <OnboardingShell
      title="Your profile was"
      highlight="rejected"
      progress={100}
      hideActions
      onBack={onBackHome}
      contentClassName="max-w-4xl"
    >
      <div className="space-y-6">
        <div className="rounded-lg border border-red-100 bg-red-50 px-5 py-5">
          <p className="text-xs font-bold uppercase tracking-wide text-red-700">
            Rejection reason
          </p>
          <p className="mt-2 text-sm leading-6 text-red-800">
            {rejectionReason || "Please review your submitted profile and documents."}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {editOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setMode(option.key)}
              className="cursor-pointer rounded-lg border border-gray-200 bg-white p-5 text-left shadow-sm transition hover:border-[#dc003d] hover:shadow"
            >
              <span className="text-base font-semibold text-gray-950">
                {option.title}
              </span>
              <span className="mt-2 block text-sm leading-6 text-gray-600">
                {option.description}
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-gray-950">Current uploads</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-gray-500">Profile photo</p>
              {profilePhotoUrl ? (
                <img
                  src={profilePhotoUrl}
                  alt="Current profile"
                  className="mt-2 h-28 w-28 rounded-lg object-cover"
                />
              ) : (
                <p className="mt-2 text-sm text-gray-500">No photo uploaded</p>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Aadhaar document</p>
              {aadhaarUrl ? (
                <a
                  href={aadhaarUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-sm font-semibold text-[#dc003d] underline underline-offset-4"
                >
                  View uploaded document
                </a>
              ) : (
                <p className="mt-2 text-sm text-gray-500">No document uploaded</p>
              )}
            </div>
          </div>
        </div>

        {error ? (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={submitForReview}
          disabled={submitting}
          className="h-14 w-full cursor-pointer rounded-full bg-[#dc003d] text-base font-semibold text-white transition hover:bg-[#bd0034] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? "Submitting..." : "Resubmit for Review"}
        </button>
      </div>
    </OnboardingShell>
  );
};

export default RejectedProfileResubmit;
