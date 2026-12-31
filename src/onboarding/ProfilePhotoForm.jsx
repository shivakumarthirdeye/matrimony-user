import { useRef, useState } from "react";
import { useOnboardingText } from "../i18n/onboardingText";
import OnboardingShell from "../components/onboarding/OnboardingShell";
import GalleryPhotoRow from "../components/profile/GalleryPhotoRow";
import { skipProfilePhoto, uploadProfilePhoto, uploadGalleryPhoto, removeGalleryPhoto } from "../lib/onboardingApi";
import { PROFILE_PHOTO_ACCEPT, prepareProfilePhotoFile } from "../lib/profilePhotoValidation";

const guidelineItems = [
  { src: "/profile-does-not-does/closeup.png", label: "Close up", ok: true },
  { src: "/profile-does-not-does/halfview.png", label: "Half View", ok: true },
  { src: "/profile-does-not-does/fullview.png", label: "Full View", ok: true },
  { src: "/profile-does-not-does/sideface.png", label: "Side Face", ok: false },
  { src: "/profile-does-not-does/unclear.png", label: "Unclear", ok: false },
  { src: "/profile-does-not-does/group.png", label: "Group", ok: false },
];

const ProfilePhotoForm = ({ onCompleted, onBack, onClose, initialPhotoUrl = "", allowKeepExisting = false, initialGalleryPhotos = [], showBack = true, progress = 0 }) => {
  const t = useOnboardingText();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialPhotoUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [galleryPhotos, setGalleryPhotos] = useState(initialGalleryPhotos);
  const [galleryError, setGalleryError] = useState("");
  const [galleryUploadingIndex, setGalleryUploadingIndex] = useState(null);

  const addGalleryPhoto = async (nextFile, validationError) => {
    if (validationError) {
      setGalleryError(validationError);
      return;
    }
    if (!nextFile) return;

    try {
      setGalleryError("");
      setGalleryUploadingIndex(galleryPhotos.length);
      const result = await uploadGalleryPhoto(nextFile);
      setGalleryPhotos((result?.photos || []).filter((photo) => !photo.isProfilePhoto));
    } catch (err) {
      setGalleryError(err.message || "Unable to upload gallery photo.");
    } finally {
      setGalleryUploadingIndex(null);
    }
  };

  const removeGalleryPhotoItem = async (publicId) => {
    try {
      const result = await removeGalleryPhoto(publicId);
      setGalleryPhotos((result?.photos || []).filter((photo) => !photo.isProfilePhoto));
    } catch (err) {
      setGalleryError(err.message || "Unable to remove photo.");
    }
  };

  const pickFile = async (nextFile) => {
    if (!nextFile) return;

    // Any size is allowed: large photos are compressed before upload.
    const { file: readyFile, error: validationError } = await prepareProfilePhotoFile(nextFile);
    if (validationError || !readyFile) {
      setError(validationError);
      return;
    }

    setFile(readyFile);
    setPreviewUrl(URL.createObjectURL(readyFile));
    setError("");
  };

  const submit = async () => {
    if (!file) {
      if (allowKeepExisting && initialPhotoUrl) {
        onCompleted?.();
        return;
      }

      setError("Please upload a profile photo to continue");
      return;
    }

    try {
      setLoading(true);
      await uploadProfilePhoto(file);
      onCompleted?.();
    } catch (err) {
      setError(err.message || "Unable to upload profile photo.");
    } finally {
      setLoading(false);
    }
  };

  const skip = async () => {
    if (!file && !(allowKeepExisting && initialPhotoUrl)) {
      setError("Please upload a profile photo to continue");
      return;
    }

    await submit();
  };

  return (
    <OnboardingShell
      title={t("photo.title")}
      highlight={t("photo.highlight")}
      progress={progress}
      onBack={onBack}
      onNext={submit}
      onSecondary={skip}
      loading={loading}

      contentClassName="max-w-5xl"
      errors={{ photo: error && !file ? error : "" }}
      showBack={showBack}
      onClose={onClose}
    >
      <div className="text-center">
        <p className="text-base font-medium text-gray-800">{t("photo.subtitle")}</p>
        <p className="mt-2 text-sm font-semibold text-[#dc003d]">
          {t("photo.recentPhoto")}
        </p>

        <div className="mx-auto mt-8 flex w-full max-w-sm flex-col items-center">
          <button
            type="button"
            name="photo"
            onClick={() => inputRef.current?.click()}
            className="relative h-40 w-40 cursor-pointer rounded-full"
            aria-label={t("photo.uploadLabel")}
          >
            <div className="h-full w-full overflow-hidden rounded-full bg-gray-100">
              {previewUrl ? (
                <img src={previewUrl} alt="Profile preview" className="h-full w-full object-cover" />
              ) : null}
            </div>
            <span className="absolute bottom-1 right-1 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#dc003d] text-2xl font-medium text-white shadow-md">
              +
            </span>
          </button>

          <input
            ref={inputRef}
            type="file"
            accept={PROFILE_PHOTO_ACCEPT}
            className="hidden"
            onChange={(event) => pickFile(event.target.files?.[0])}
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-6 h-12 cursor-pointer rounded-full bg-[#dc003d] px-10 text-base font-semibold text-white transition hover:bg-[#bd0034]"
          >
            {initialPhotoUrl ? t("photo.replacePhoto") : t("photo.uploadFromComputer")}
          </button>

          {allowKeepExisting && initialPhotoUrl ? (
            <button
              type="button"
              onClick={() => onCompleted?.()}
              className="mt-3 cursor-pointer text-sm font-semibold text-gray-700 underline underline-offset-4"
            >
              {t("photo.keepExisting")}
            </button>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </p>
          ) : null}

          <GalleryPhotoRow
            photos={galleryPhotos}
            onAdd={addGalleryPhoto}
            onRemove={removeGalleryPhotoItem}
            uploadingSlotIndex={galleryUploadingIndex}
            error={galleryError}
          />
        </div>

        <div className="my-8 h-px bg-[#dc003d]/80" />

        <h2 className="text-2xl font-semibold">{t("photo.guidelines")}</h2>
        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-3 gap-5 sm:grid-cols-6">
          {guidelineItems.map((item) => (
            <div key={item.label} className="text-center">
              <div className="relative mx-auto h-16 w-16 overflow-hidden rounded-lg bg-rose-100">
                <img src={item.src} alt={item.label} className="h-full w-full object-cover" />
                <span
                  className={`absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white ${
                    item.ok ? "bg-green-500" : "bg-red-500"
                  }`}
                >
                  {item.ok ? "✓" : "x"}
                </span>
              </div>
              <p className="mt-2 text-xs font-semibold">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-8 max-w-4xl space-y-5 text-sm leading-7 text-gray-700">
          <section>
            <h3 className="text-lg font-semibold text-gray-950">{t("photo.dos")}</h3>
            <p>{t("photo.do1")}</p>
            <p>{t("photo.do2")}</p>
            <p>{t("photo.do3")}</p>
          </section>
          <section>
            <h3 className="text-lg font-semibold text-gray-950">{t("photo.donts")}</h3>
            <p>{t("photo.dont1")}</p>
          </section>
        </div>

        </div>
    </OnboardingShell>
  );
};

export default ProfilePhotoForm;
