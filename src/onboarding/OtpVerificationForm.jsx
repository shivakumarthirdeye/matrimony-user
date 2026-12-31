import { useEffect, useState } from "react";
import CodeInput from "../components/ui/CodeInput";
import OnboardingShell from "../components/onboarding/OnboardingShell";
import SuccessModal from "../components/ui/SuccessModal";
import { sendMobileOtp, verifyMobileOtp } from "../lib/onboardingApi";

const OtpVerificationForm = ({ mobile, onCompleted, onBack }) => {
  const [otp, setOtp] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);

  const sendOtp = async () => {
    if (sending || cooldown > 0) return;

    try {
      setSending(true);
      setError("");
      const result = await sendMobileOtp();
      setSent(true);
      setCooldown(60);
      setMessage(`OTP sent successfully. It expires in ${result?.expiresInMinutes || 10} minutes.`);
    } catch (err) {
      setError(err.message || "Unable to send OTP.");
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      sendOtp();
    }, 0);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;

    const timer = window.setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  const verify = async () => {
    if (otp.length !== 6) {
      setError("Enter the 6 digit OTP");
      return;
    }

    try {
      setVerifying(true);
      setError("");
      await verifyMobileOtp(otp);
      setVerified(true);
      window.setTimeout(() => onCompleted?.(), 2300);
    } catch (err) {
      setError(err.message || "Unable to verify OTP.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <OnboardingShell
      title="Verify your"
      highlight="Mobile Number"
      progress={50}
      onBack={onBack}
      onNext={verify}
      onSecondary={onBack}
      loading={verifying}
      secondaryText="Back"
      nextText="Next"
    >
      <div className="space-y-8 text-center">
        <p className="text-xl text-gray-900">
          We will send you an OTP to {mobile ? `+91 ${mobile}` : "your mobile number"}
        </p>

        <CodeInput length={6} value={otp} onChange={setOtp} disabled={verifying} />

        {message ? <p className="text-sm font-medium text-green-700">{message}</p> : null}

        <SuccessModal open={verified} message="Mobile number verified" />

        <button
          type="button"
          onClick={sendOtp}
          disabled={sending || cooldown > 0}
          className="cursor-pointer text-base font-semibold text-[#dc003d] disabled:cursor-not-allowed disabled:text-gray-400"
        >
          {sending ? "Sending..." : cooldown > 0 ? `resend in 0:${String(cooldown).padStart(2, "0")}` : sent ? "resend it" : "send OTP"}
        </button>

        {error ? (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </p>
        ) : null}
      </div>
    </OnboardingShell>
  );
};

export default OtpVerificationForm;
