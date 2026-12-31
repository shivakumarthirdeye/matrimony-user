import { useEffect, useRef, useState } from "react";
import { useOnboardingText } from "../i18n/onboardingText";
import OnboardingShell from "../components/onboarding/OnboardingShell";
import { checkAadhaarAvailability, uploadAadhaar } from "../lib/onboardingApi";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const AADHAAR_LENGTH = 12;

const multiplicationTable = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const permutationTable = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

const getDigits = (value = "") => String(value).replace(/\D/g, "");

const formatAadhaarNumber = (value = "") =>
  getDigits(value)
    .slice(0, AADHAAR_LENGTH)
    .replace(/(\d{4})(?=\d)/g, "$1 ")
    .trim();

const isValidAadhaarChecksum = (value) => {
  const aadhaarNumber = getDigits(value);
  if (!/^\d{12}$/.test(aadhaarNumber)) return false;

  let checksum = 0;
  [...aadhaarNumber].reverse().forEach((digit, index) => {
    checksum = multiplicationTable[checksum][permutationTable[index % 8][Number(digit)]];
  });

  return checksum === 0;
};

const AadhaarUploadForm = ({ onCompleted, onBack, onClose, initialDocumentUrl = "", allowKeepExisting = false, showBack = true, progress = 0 }) => {
  const t = useOnboardingText();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState("idle");
  const [previewUrl, setPreviewUrl] = useState("");
  const previewUrlRef = useRef("");
  const errorRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  // Bring the error into view when it appears (e.g. after clicking
  // Continue) -- mirrors the mobile app's behavior of always keeping the
  // error visible right where the user is looking.
  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [error]);

  useEffect(() => {
    const normalizedAadhaarNumber = getDigits(aadhaarNumber);
    if (!isValidAadhaarChecksum(normalizedAadhaarNumber)) {
      return undefined;
    }

    let ignore = false;
    const timeout = window.setTimeout(async () => {
      try {
        const result = await checkAadhaarAvailability(normalizedAadhaarNumber);
        if (!ignore) {
          setAvailability(result?.available ? "available" : "duplicate");
          if (!result?.available) setError("Aadhaar card number already exists with us!");
        }
      } catch (requestError) {
        if (!ignore) {
          setAvailability("error");
          setError(requestError.message || "Unable to verify Aadhaar uniqueness");
        }
      }
    }, 450);

    return () => {
      ignore = true;
      window.clearTimeout(timeout);
    };
  }, [aadhaarNumber]);

  const pickFile = (nextFile) => {
    if (!nextFile) return;

    if (!ACCEPTED_TYPES.includes(nextFile.type)) {
      setError("Only JPG, PNG, and PDF files are allowed");
      return;
    }

    if (nextFile.size > MAX_FILE_SIZE) {
      setError("File size must be 5MB or less");
      return;
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const objectUrl = URL.createObjectURL(nextFile);
    previewUrlRef.current = objectUrl;
    setPreviewUrl(objectUrl);
    setFile(nextFile);
    setError("");
  };

  const submit = async () => {
    const normalizedAadhaarNumber = getDigits(aadhaarNumber);

    if (!isValidAadhaarChecksum(normalizedAadhaarNumber)) {
      setError("Enter a valid 12-digit Aadhaar number");
      return;
    }

    if (availability === "checking") {
      setError("Please wait while Aadhaar uniqueness is being verified");
      return;
    }

    if (availability === "duplicate") {
      setError("Aadhaar card number already exists with us!");
      return;
    }

    if (!file) {
      if (allowKeepExisting && initialDocumentUrl) {
        onCompleted?.();
        return;
      }

      setError("Please choose your Aadhaar file");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const result = await checkAadhaarAvailability(normalizedAadhaarNumber);
      if (!result?.available) {
        setAvailability("duplicate");
        setError("Aadhaar card number already exists with us!");
        return;
      }
      await uploadAadhaar(file, normalizedAadhaarNumber);
      onCompleted?.();
    } catch (err) {
      setError(err.message || "Unable to upload Aadhaar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingShell
      title={t("aadhaar.title")}
      highlight="*"
      progress={progress}
      onBack={onBack}
      onNext={submit}
      loading={loading}
      nextText={t("common.continue")}
      secondaryText={t("common.back")}
      onSecondary={onBack}
      contentClassName="max-w-4xl"
      showBack={showBack}
      onClose={onClose}
    >
      <div className="mb-6">
        <label className="mb-2 block text-sm font-semibold text-gray-800" htmlFor="aadhaarNumber">
          {t("aadhaar.number")} <span className="text-red-600">*</span>
        </label>
        <input
          id="aadhaarNumber"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={14}
          value={aadhaarNumber}
          onChange={(event) => {
            const nextValue = formatAadhaarNumber(event.target.value);
            setAadhaarNumber(nextValue);
            setAvailability(
              isValidAadhaarChecksum(getDigits(nextValue)) ? "checking" : "idle",
            );
            setError("");
          }}
          placeholder={t("aadhaar.numberPlaceholder")}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#dc003d] focus:ring-2 focus:ring-[#fff0f4]"
        />

        {error ? (
          <p
            ref={errorRef}
            className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-600"
          >
            {error}
          </p>
        ) : null}
      </div>

      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          pickFile(event.dataTransfer.files?.[0]);
        }}
        className="flex min-h-80 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-6 py-10 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          className="hidden"
          onChange={(event) => pickFile(event.target.files?.[0])}
        />

        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gray-100 text-3xl font-semibold">
          ^
        </div>
          <p className="mt-6 break-words text-xl font-semibold text-gray-950">
            {t("aadhaar.dropTitle")}
          </p>
        <p className="mt-3 text-base text-gray-400">JPEG, PNG, and PDF formats, up to 5MB</p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-10 h-12 cursor-pointer rounded-full border border-[#dc003d] px-10 text-base font-semibold text-gray-900 transition hover:bg-[#fff0f4]"
        >
          {t("aadhaar.browse")}
        </button>

        {file ? (
          <p className="mt-5 break-all text-sm font-medium text-gray-700">
            Selected: {file.name}
          </p>
        ) : null}

        {file && previewUrl ? (
          <div className="mt-5 w-full max-w-2xl overflow-hidden rounded-lg border border-gray-200 bg-white p-3 text-left">
            <p className="mb-3 text-sm font-semibold text-gray-800">Aadhaar preview</p>
            {file.type === "application/pdf" ? (
              <iframe
                src={previewUrl}
                title="Aadhaar PDF preview"
                className="h-96 w-full rounded border-0"
              />
            ) : (
              <img
                src={previewUrl}
                alt="Aadhaar document preview"
                className="max-h-96 w-full rounded object-contain"
              />
            )}
          </div>
        ) : null}

        {!file && initialDocumentUrl ? (
          <a
            href={initialDocumentUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 text-sm font-semibold text-[#dc003d] underline underline-offset-4"
          >
            {t("aadhaar.viewCurrent")}
          </a>
        ) : null}

        {allowKeepExisting && initialDocumentUrl ? (
          <button
            type="button"
            onClick={() => onCompleted?.()}
            className="mt-4 cursor-pointer text-sm font-semibold text-gray-700 underline underline-offset-4"
          >
            {t("aadhaar.keepExisting")}
          </button>
        ) : null}
      </div>
    </OnboardingShell>
  );
};

export default AadhaarUploadForm;
