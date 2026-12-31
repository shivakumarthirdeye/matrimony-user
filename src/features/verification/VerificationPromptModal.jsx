import { useEffect, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Camera,
  CheckCircle,
  Copy,
  Clock,
  Fingerprint,
  Loader2,
  Share2,
  Smartphone,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import CodeInput from "../../components/ui/CodeInput";
import {
  confirmAadhaarOtp,
  getAadhaarVerificationStatus,
  resendAadhaarOtp,
  verifyAadhaarWithMobile,
} from "./verificationService";
import { createVerificationShareLink } from "../profile/profileService";

const digitsOnly = (value = "") => String(value).replace(/\D/g, "");

const formatAadhaarNumber = (value = "") =>
  digitsOnly(value).slice(0, 12).replace(/(\d{4})(?=\d)/g, "$1 ");

const RESEND_COOLDOWN_SECONDS = 60;

const AadhaarVerificationModal = ({
  open,
  onClose,
  onVerified,
  onVerifyPhoto,
  photoVerified,
  userName,
}) => {
  const [step, setStep] = useState("form"); // form | otp | success
  const [checkingResume, setCheckingResume] = useState(true);
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [aadhaarLast4, setAadhaarLast4] = useState("");
  const [aadhaarPrefilled, setAadhaarPrefilled] = useState(false);
  const [savedAadhaarNumber, setSavedAadhaarNumber] = useState("");
  const [editingAadhaar, setEditingAadhaar] = useState(false);
  const [maskedMobile, setMaskedMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);

  // Once the photo is known to be verified, remember it. When Aadhaar then
  // completes both checks, the parent's verification status is cleared (nothing
  // left to verify), which made photoVerified read false and wrongly showed
  // "Verify Photo" on the Aadhaar success screen.
  const [photoDone, setPhotoDone] = useState(Boolean(photoVerified));
  if (photoVerified && !photoDone) setPhotoDone(true);

  useEffect(() => {
    if (!open) return undefined;

    let ignore = false;

    (async () => {
      try {
        setCheckingResume(true);
        const result = await getAadhaarVerificationStatus();
        if (ignore) return;

        const savedAadhaar = digitsOnly(result?.aadhaarNumber || "");
        if (savedAadhaar.length === 12) {
          setAadhaarNumber(formatAadhaarNumber(savedAadhaar));
          setSavedAadhaarNumber(formatAadhaarNumber(savedAadhaar));
          setAadhaarPrefilled(true);
          setEditingAadhaar(false);
        }

        if (result?.status === "OTP_SENT") {
          setMaskedMobile(result?.maskedMobile || "");
          setStep("otp");
        } else if (result?.status === "VERIFIED") {
          setAadhaarLast4(result?.aadhaarLast4 || "");
          setStep("success");
        }
      } catch {
        // Resume check failing just means we show the entry form.
      } finally {
        if (!ignore) setCheckingResume(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, [open]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!open) return null;

  const loading = status === "submitting";
  const success = step === "success";

  const resetState = () => {
    setStep("form");
    setCheckingResume(true);
    setStatus("idle");
    setMessage("");
    setAadhaarNumber("");
    setAadhaarPrefilled(false);
    setSavedAadhaarNumber("");
    setEditingAadhaar(false);
    setMobileNumber("");
    setAadhaarLast4("");
    setMaskedMobile("");
    setOtp("");
    setCooldown(0);
  };

  const resetAndClose = () => {
    if (loading) return;
    resetState();
    onClose?.();
  };

  const submitDetails = async (event) => {
    event.preventDefault();

    const normalizedAadhaar = digitsOnly(aadhaarNumber);
    const normalizedMobile = digitsOnly(mobileNumber);

    if (normalizedAadhaar.length !== 12) {
      setStatus("error");
      setMessage("Enter a valid 12-digit Aadhaar number.");
      return;
    }

    if (normalizedMobile.length < 10) {
      setStatus("error");
      setMessage("Enter the mobile number linked with your Aadhaar.");
      return;
    }

    try {
      setStatus("submitting");
      setMessage("");
      const result = await verifyAadhaarWithMobile({
        aadhaarNumber: normalizedAadhaar,
        mobileNumber: normalizedMobile,
      });
      setMaskedMobile(result?.maskedMobile || "");
      setStep("otp");
      setStatus("idle");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setMessage("We've sent an OTP to the mobile number registered with your Aadhaar.");
    } catch (error) {
      // The Aadhaar service itself is not live yet: show the server's
      // "coming soon" notice as information, not as a red error.
      setStatus(error?.data?.code === "AADHAAR_SERVICE_UNAVAILABLE" ? "unavailable" : "error");
      setMessage(error.message || "Aadhaar verification failed.");
    }
  };

  const resendOtp = async () => {
    if (cooldown > 0 || loading) return;

    try {
      setStatus("submitting");
      setMessage("");
      const result = await resendAadhaarOtp();
      setMaskedMobile(result?.maskedMobile || maskedMobile);
      setStatus("idle");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setMessage("OTP resent successfully.");
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "Unable to resend OTP.");
    }
  };

  const submitOtp = async (event) => {
    event.preventDefault();

    if (otp.length !== 6) {
      setStatus("error");
      setMessage("Enter the 6-digit OTP.");
      return;
    }

    try {
      setStatus("submitting");
      setMessage("");
      const result = await confirmAadhaarOtp(otp);
      setAadhaarLast4(result?.aadhaarLast4 || "");
      try {
        await onVerified?.();
      } catch {
        // The verification succeeded; a refresh failure should not show as Aadhaar failure.
      }
      setStep("success");
      setStatus("idle");
      setMessage("Aadhaar verified successfully.");
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "Incorrect OTP. Please try again.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[190] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aadhaar-verification-title"
    >
      <section className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-lg bg-white shadow-xl">
        <header className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d9043d]">
              Aadhaar Verification
            </p>
            <h2
              id="aadhaar-verification-title"
              className="mt-2 text-2xl font-black text-gray-950"
            >
              Verify Aadhaar
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={loading}
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-md text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close Aadhaar verification"
          >
            <X size={18} />
          </button>
        </header>

        {checkingResume ? (
          <div className="flex items-center justify-center px-6 py-14">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : step === "otp" ? (
          <form onSubmit={submitOtp} className="space-y-4 px-6 py-5">
            <p className="text-sm font-medium text-gray-600">
              We've sent an OTP to
              {maskedMobile ? (
                <>
                  {" "}
                  <span className="font-bold text-gray-950">{maskedMobile}</span>
                </>
              ) : (
                " the mobile number registered with your Aadhaar"
              )}
              . Enter it below to confirm.
            </p>

            <div className="flex justify-center py-2">
              <CodeInput length={6} value={otp} onChange={setOtp} disabled={loading} />
            </div>

            {message ? (
              <div className="flex items-start gap-2 rounded-md bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-600">
                <span>{message}</span>
              </div>
            ) : null}

            <div className="grid gap-3 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] px-4 text-sm font-bold text-white transition hover:bg-[#bd0035] disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Fingerprint size={17} />}
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
              <button
                type="button"
                onClick={resendOtp}
                disabled={loading || cooldown > 0}
                className="h-10 cursor-pointer text-sm font-bold text-[#d9043d] transition hover:text-[#bd0035] disabled:cursor-not-allowed disabled:text-gray-400"
              >
                {cooldown > 0 ? `Resend OTP in 0:${String(cooldown).padStart(2, "0")}` : "Resend OTP"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={success ? (event) => event.preventDefault() : submitDetails} className="space-y-4 px-6 py-5">
          {!success ? (
            <p className="text-sm font-medium text-gray-600">
              {userName ? `${userName}, please` : "Please"} fill your correct Aadhaar number and
              registered mobile number for verification.
            </p>
          ) : null}

          <label className="block">
            <span className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-gray-800">
                Aadhaar number
              </span>

              {aadhaarPrefilled && !success ? (
                <button
                  type="button"
                  onClick={() => {
                    // Cancel puts the saved number back so a half-typed edit
                    // can't get locked in.
                    if (editingAadhaar) setAadhaarNumber(savedAadhaarNumber);
                    setEditingAadhaar((prev) => !prev);
                    setMessage("");
                    if (status === "error" || status === "unavailable") setStatus("idle");
                  }}
                  disabled={loading}
                  className="cursor-pointer text-xs font-semibold text-[#d9043d] underline underline-offset-2 disabled:cursor-not-allowed disabled:text-gray-400"
                >
                  {editingAadhaar ? "Cancel" : "Edit"}
                </button>
              ) : null}
            </span>
            <span className="mt-2 flex h-12 items-center gap-3 rounded-md border border-gray-200 px-3 focus-within:border-[#d9043d] focus-within:ring-2 focus-within:ring-rose-100">
              <Fingerprint className="h-5 w-5 text-gray-400" />
              <input
                value={aadhaarNumber}
                onChange={(event) =>
                  setAadhaarNumber(formatAadhaarNumber(event.target.value))
                }
                disabled={loading || success}
                readOnly={aadhaarPrefilled && !editingAadhaar}
                inputMode="numeric"
                autoComplete="off"
                placeholder="1234 5678 9012"
                className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm font-bold text-gray-950 outline-none placeholder:text-gray-400 disabled:text-gray-400 read-only:text-gray-600"
              />
            </span>

            {aadhaarPrefilled && !editingAadhaar && !success ? (
              <span className="mt-1 block text-xs text-gray-500">
                This is the Aadhaar number saved with your account. Tap Edit if it
                is incorrect.
              </span>
            ) : null}
          </label>

          {!success ? (
            <label className="block">
              <span className="text-sm font-bold text-gray-800">
                Linked Aadhaar mobile number
              </span>
              <span className="mt-2 flex h-12 items-center gap-3 rounded-md border border-gray-200 px-3 focus-within:border-[#d9043d] focus-within:ring-2 focus-within:ring-rose-100">
                <Smartphone className="h-5 w-5 text-gray-400" />
                <input
                  value={mobileNumber}
                  onChange={(event) =>
                    setMobileNumber(digitsOnly(event.target.value).slice(0, 15))
                  }
                  disabled={loading}
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="10-digit mobile number"
                  className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm font-bold text-gray-950 outline-none placeholder:text-gray-400 disabled:text-gray-400"
                />
              </span>
            </label>
          ) : null}

          {message ? (
            <div
              className={`flex items-start gap-2 rounded-md px-3 py-2 text-sm font-semibold ${
                success
                  ? "bg-emerald-50 text-emerald-700"
                  : status === "unavailable"
                    ? "border border-amber-200 bg-amber-50 text-amber-800"
                    : "bg-red-50 text-red-600"
              }`}
            >
              {success ? (
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : status === "unavailable" ? (
                <Clock className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{message}</span>
            </div>
          ) : null}

          {success && aadhaarLast4 ? (
            <p className="text-xs font-semibold text-gray-500">
              Aadhaar ending in {aadhaarLast4}
            </p>
          ) : null}

          <div className="grid gap-3 pt-1">
            {success ? (
              <>
                {!photoDone ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetState();
                      onVerifyPhoto?.();
                    }}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] px-4 text-sm font-bold text-white transition hover:bg-[#bd0035]"
                  >
                    <Camera size={17} />
                    Verify Photo
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="h-10 cursor-pointer text-sm font-bold text-gray-500 transition hover:text-gray-900"
                >
                  Done
                </button>
              </>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] px-4 text-sm font-bold text-white transition hover:bg-[#bd0035] disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Fingerprint size={17} />}
                {loading ? "Verifying..." : "Verify"}
              </button>
            )}
          </div>
        </form>
        )}
      </section>
    </div>
  );
};

const StatusBadge = ({ verified }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
      verified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
    }`}
  >
    {verified ? "Verified" : "Pending"}
  </span>
);

// Cannot be dismissed (no close or skip button). It goes away only once
// the photo and Aadhaar are both verified.
const VerificationPromptModal = ({ open, status, onVerified, userName }) => {
  const navigate = useNavigate();
  const [aadhaarOpen, setAadhaarOpen] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  const handleCopyLink = async () => {
    try {
      setShareLoading(true);
      setShareMessage("");
      const { token } = await createVerificationShareLink();
      const shareUrl = `${window.location.origin}/verify-relative/${token}`;
      await navigator.clipboard.writeText(shareUrl);
      setShareMessage("Link copied! Valid for 24 hours.");
    } catch (error) {
      setShareMessage(error.message || "Unable to create verification link.");
    } finally {
      setShareLoading(false);
    }
  };

  const handleWhatsAppShare = async () => {
    try {
      setShareLoading(true);
      setShareMessage("");
      const { token } = await createVerificationShareLink();
      const shareUrl = `${window.location.origin}/verify-relative/${token}`;
      const message = `Please complete verification for this ShubhaKalyana profile: ${shareUrl}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
      setShareMessage("Link ready — valid for 24 hours.");
    } catch (error) {
      setShareMessage(error.message || "Unable to create verification link.");
    } finally {
      setShareLoading(false);
    }
  };

  const verifyPhoto = () => {
    setAadhaarOpen(false);
    navigate("/profile/verify-picture-aws");
  };

const verifyAadhaar = () => {
  setAadhaarOpen(true);
};
  const photoVerified = Boolean(status?.profilePhotoVerified);
  const aadhaarVerified = Boolean(status?.aadhaarNumberVerified);

  return (
    <>
      {open && status?.shouldShow ? (
        <div
          className="fixed inset-0 z-[180] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="verification-prompt-title"
        >
          <section className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-lg bg-white shadow-xl">
            <header className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d9043d]">
                  Account Verification
                </p>
                <h2
                  id="verification-prompt-title"
                  className="mt-2 text-2xl font-black text-gray-950"
                >
                  Complete your verification
                </h2>
              </div>
            </header>

            <div className="space-y-3 px-6 py-5">
              <div className="flex flex-col items-start gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-rose-50 text-[#d9043d]">
                    {photoVerified ? <BadgeCheck size={20} /> : <Camera size={20} />}
                  </span>
                  <div>
                    <p className="font-bold text-gray-950">Profile photo</p>
                    <p className="mt-1 text-xs font-medium text-gray-500">
                      Live selfie match
                    </p>
                  </div>
                </div>
                <StatusBadge verified={photoVerified} />
              </div>

              <div className="flex flex-col items-start gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-sky-50 text-sky-700">
                    {aadhaarVerified ? <BadgeCheck size={20} /> : <Fingerprint size={20} />}
                  </span>
                  <div>
                    <p className="font-bold text-gray-950">Aadhaar number</p>
                    <p className="mt-1 text-xs font-medium text-gray-500">
                      Identity check
                    </p>
                  </div>
                </div>
                <StatusBadge verified={aadhaarVerified} />
              </div>
            </div>

            <footer className="border-t border-gray-100 px-6 py-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={verifyPhoto}
                  disabled={photoVerified}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] px-4 text-sm font-bold text-white transition hover:bg-[#bd0035] disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  <Camera size={17} />
                  {photoVerified ? "Photo Verified" : "Verify Photo"}
                </button>
                <button
                  type="button"
                  onClick={verifyAadhaar}
                  disabled={aadhaarVerified}
                  className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-bold transition disabled:cursor-not-allowed ${
                    photoVerified && !aadhaarVerified
                      ? // Photo done -> Aadhaar is the next step, so it becomes the highlighted main button.
                        "bg-[#d9043d] text-white shadow-md shadow-rose-200 ring-4 ring-rose-100 hover:bg-[#bd0035]"
                      : "border border-gray-300 bg-white text-gray-800 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                  }`}
                >
                  <Fingerprint size={17} />
                  {aadhaarVerified ? "Aadhaar Verified" : "Verify Aadhaar"}
                </button>
              </div>

              {!(photoVerified && aadhaarVerified) ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="text-xs font-bold text-gray-700">
                    Can't verify right now? Share this link with a relative to complete it for you.
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      disabled={shareLoading}
                      className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-xs font-bold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Copy size={14} />
                      Copy Link
                    </button>
                    <button
                      type="button"
                      onClick={handleWhatsAppShare}
                      disabled={shareLoading}
                      className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-emerald-300 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Share2 size={14} />
                      Share via WhatsApp
                    </button>
                  </div>
                  {shareMessage ? (
                    <p className="mt-2 text-xs font-semibold text-gray-600">{shareMessage}</p>
                  ) : null}
                </div>
              ) : null}

            </footer>
          </section>
        </div>
      ) : null}

      <AadhaarVerificationModal
        open={aadhaarOpen}
        onClose={() => setAadhaarOpen(false)}
        onVerified={onVerified}
        onVerifyPhoto={verifyPhoto}
        photoVerified={photoVerified}
        userName={userName}
      />
    </>
  );
};

export default VerificationPromptModal;
