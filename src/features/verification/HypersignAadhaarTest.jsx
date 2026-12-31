import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import CodeInput from "../../components/ui/CodeInput";
import {
  requestHypersignAadhaarOtp,
  confirmHypersignAadhaarOtp,
} from "./hypersignAadhaarService";

// Standalone test page for the new Hypersign Aadhaar OTP flow. Fully
// separate from the existing Surepass-based Aadhaar verification --
// does not read from or write to that flow in any way.
const HypersignAadhaarTest = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState("enter-aadhaar");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleGetOtp = async () => {
    setError("");
    const digits = aadhaarNumber.replace(/\D/g, "");
    if (digits.length !== 12) {
      setError("Enter a valid 12-digit Aadhaar number");
      return;
    }

    setLoading(true);
    try {
      await requestHypersignAadhaarOtp(digits);
      setStep("enter-otp");
    } catch (err) {
      setError(err?.message || "Unable to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    if (otp.replace(/\D/g, "").length < 4) {
      setError("Enter the OTP");
      return;
    }

    setLoading(true);
    try {
      const data = await confirmHypersignAadhaarOtp(otp);
      setResult(data);
      setStep("verified");
    } catch (err) {
      setError(err?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col px-4 py-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
      >
        <ArrowBackRoundedIcon fontSize="small" />
      </button>

      <h1 className="text-lg font-semibold text-gray-950">
        Hypersign Aadhaar OTP (Test)
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        This is a separate, internal test of the new Hypersign integration.
        It does not affect your existing Aadhaar verification.
      </p>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        {step === "enter-aadhaar" && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700">
              Aadhaar number
              <input
                type="text"
                inputMode="numeric"
                maxLength={12}
                value={aadhaarNumber}
                onChange={(event) =>
                  setAadhaarNumber(event.target.value.replace(/\D/g, "").slice(0, 12))
                }
                placeholder="12-digit Aadhaar number"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-500"
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="button"
              disabled={loading}
              onClick={handleGetOtp}
              className="w-full cursor-pointer rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending..." : "Get OTP"}
            </button>
          </div>
        )}

        {step === "enter-otp" && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Enter the OTP sent to the registered mobile number.
            </p>
            <CodeInput value={otp} onChange={setOtp} mask={false} label="OTP" />
            {error && <p className="text-center text-sm text-red-600">{error}</p>}
            <button
              type="button"
              disabled={loading}
              onClick={handleVerify}
              className="w-full cursor-pointer rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setStep("enter-aadhaar");
                setOtp("");
                setError("");
              }}
              className="w-full cursor-pointer text-center text-sm font-medium text-gray-500 disabled:cursor-not-allowed"
            >
              Back
            </button>
          </div>
        )}

        {step === "verified" && (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <VerifiedRoundedIcon className="text-green-600" fontSize="large" />
            <p className="text-base font-semibold text-gray-950">
              Aadhaar Verified Successfully
            </p>
            {result?.name && (
              <p className="text-sm text-gray-500">Name on Aadhaar: {result.name}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HypersignAadhaarTest;
