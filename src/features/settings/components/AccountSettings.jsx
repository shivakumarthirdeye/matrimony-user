import { useCallback, useState, useEffect } from "react";
import axiosInstance from "../../../lib/axiosInstance";
import { useNavigate } from "react-router-dom";
import { sendChangeMobileOtp, verifyChangeMobileOtp } from "../settingsService";

export default function AccountSettings() {
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);
  const [changingMobile, setChangingMobile] = useState(false);
  const [newMobile, setNewMobile] = useState("");
  const [mobileChangeOtpSent, setMobileChangeOtpSent] = useState(false);
  const [mobileChangeOtp, setMobileChangeOtp] = useState("");
  const [sendingMobileChangeOtp, setSendingMobileChangeOtp] = useState(false);
  const [verifyingMobileChangeOtp, setVerifyingMobileChangeOtp] = useState(false);

  const navigate = useNavigate();

  const flash = useCallback((text, type = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 4000);
  }, []);

  useEffect(() => {
    axiosInstance.get("/settings/account")
      .then((res) => {
        const { user } = res.data.data;
        setMobile(user.mobile || "");
        setEmail(user.email || "");
        setIsVerified(user.isVerified || false);
        setIsEmailVerified(user.isEmailVerified || false);
      })
      .catch(() => flash("Failed to load account settings", "error"));
  }, [flash]);

  const resetChangeMobile = () => {
    setChangingMobile(false);
    setNewMobile("");
    setMobileChangeOtpSent(false);
    setMobileChangeOtp("");
  };

  const handleSendChangeMobileOtp = async () => {
    const trimmed = newMobile.trim();
    if (!/^\d{10}$/.test(trimmed)) {
      return flash("Enter a valid 10-digit mobile number", "error");
    }
    try {
      setSendingMobileChangeOtp(true);
      await sendChangeMobileOtp(trimmed);
      setMobileChangeOtpSent(true);
      setMobileChangeOtp("");
      flash("OTP sent to new mobile number");
    } catch (err) {
      flash(err.message || "Failed to send OTP", "error");
    } finally {
      setSendingMobileChangeOtp(false);
    }
  };

  const handleVerifyChangeMobileOtp = async () => {
    if (!mobileChangeOtp) return flash("Please enter the OTP", "error");
    try {
      setVerifyingMobileChangeOtp(true);
      const res = await verifyChangeMobileOtp(mobileChangeOtp);
      const updatedMobile = res.data?.data?.mobile || newMobile;
      setMobile(updatedMobile);
      setIsVerified(true);
      resetChangeMobile();
      flash("Mobile number updated successfully");
    } catch (err) {
      flash(err.message || "Invalid OTP", "error");
    } finally {
      setVerifyingMobileChangeOtp(false);
    }
  };

  const handleSendEmailOtp = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return flash("Please enter your email address", "error");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return flash("Please enter a valid email address", "error");
    }

    try {
      setSendingEmailOtp(true);
      await axiosInstance.post("/settings/send-email-otp", {
        email: normalizedEmail,
      });
      setEmail(normalizedEmail);
      setEmailOtpSent(true);
      setEmailOtp("");
      setIsEmailVerified(false);
      flash("Verification OTP sent to your email");
    } catch (err) {
      flash(err.message || "Failed to send email OTP", "error");
    } finally {
      setSendingEmailOtp(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (!emailOtp) return flash("Please enter the email OTP", "error");
    try {
      setVerifyingEmailOtp(true);
      const res = await axiosInstance.post("/settings/verify-email-otp", {
        code: emailOtp,
      });
      const verifiedEmail = res.data?.data?.email || email;
      setEmail(verifiedEmail);
      setIsEmailVerified(true);
      setEmailOtpSent(false);
      setEmailOtp("");
      flash("Email verified successfully");
    } catch (err) {
      flash(err.message || "Invalid email OTP", "error");
    } finally {
      setVerifyingEmailOtp(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">Account Settings</h2>

      {/* Verification Status */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <p className="text-sm font-medium">Account Verification Status</p>
        <p className="text-sm text-gray-500 mt-1">
          {isVerified
            ? "Your profile has been verified by our team"
            : "Your profile is pending verification"}
        </p>
      </div>

      {/* Mobile */}
      <div className="mb-4">
        <div className="mb-1 flex items-center justify-between">
          <label className="block text-sm font-medium">Mobile Number</label>
          <button
            type="button"
            onClick={() => (changingMobile ? resetChangeMobile() : setChangingMobile(true))}
            className="cursor-pointer text-xs font-semibold text-[#b91c1c] hover:underline"
          >
            {changingMobile ? "Cancel" : "Change"}
          </button>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={mobile}
            readOnly
            className="min-w-0 flex-1 border rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500"
          />
        </div>

        {/* Change to a new mobile number */}
        {changingMobile && (
          <div className="mt-3 rounded-lg border border-gray-200 p-3">
            <label className="block text-xs font-medium mb-1 text-gray-600">New Mobile Number</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={newMobile}
                onChange={(e) => {
                  setNewMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                  setMobileChangeOtpSent(false);
                  setMobileChangeOtp("");
                }}
                placeholder="Enter new 10-digit mobile number"
                maxLength={10}
                className="h-10 min-w-0 flex-1 border rounded-lg px-3 text-sm"
              />
              <button
                onClick={handleSendChangeMobileOtp}
                disabled={sendingMobileChangeOtp || !newMobile}
                className="h-10 shrink-0 cursor-pointer rounded-lg border font-medium px-4 text-sm hover:bg-gray-50 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sendingMobileChangeOtp ? "Sending..." : mobileChangeOtpSent ? "Resend OTP" : "Send OTP"}
              </button>
            </div>

            {mobileChangeOtpSent && (
              <>
                <p className="mt-2 text-xs text-amber-600">
                  Enter the code within 60 seconds of receiving it, or it will expire — use Resend if it does.
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={mobileChangeOtp}
                    onChange={(e) => setMobileChangeOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    className="h-10 min-w-0 flex-1 border rounded-lg px-3 text-sm"
                  />
                  <button
                    onClick={handleVerifyChangeMobileOtp}
                    disabled={verifyingMobileChangeOtp}
                    className="h-10 shrink-0 cursor-pointer rounded-lg bg-[#b91c1c] text-white font-medium px-4 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {verifyingMobileChangeOtp ? "Verifying..." : "Verify & Update"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Email */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">Email Address</label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setIsEmailVerified(false);
              setEmailOtpSent(false);
              setEmailOtp("");
            }}
            className="min-w-0 flex-1 border rounded-lg px-3 py-2 text-sm"
            placeholder="your@email.com"
          />
          <button
            onClick={handleSendEmailOtp}
            disabled={sendingEmailOtp || isEmailVerified}
            className="cursor-pointer border rounded-lg px-4 py-2 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sendingEmailOtp ? "Sending..." : isEmailVerified ? "Verified" : "Verify Email"}
          </button>
        </div>
        <p className={`mt-2 text-xs font-medium ${isEmailVerified ? "text-green-700" : "text-amber-600"}`}>
          {isEmailVerified ? "Email address is verified" : "Email address is not verified"}
        </p>

        {emailOtpSent && (
          <div className="mt-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter email OTP"
                maxLength={6}
                className="min-w-0 flex-1 border rounded-lg px-3 py-2 text-sm"
              />
              <button
                onClick={handleVerifyEmailOtp}
                disabled={verifyingEmailOtp}
                className="cursor-pointer bg-[#b91c1c] text-white px-4 py-2 rounded-lg text-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                {verifyingEmailOtp ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
            <button
              type="button"
              onClick={handleSendEmailOtp}
              disabled={sendingEmailOtp}
              className="mt-2 cursor-pointer text-xs font-semibold text-[#b91c1c] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              Resend OTP
            </button>
          </div>
        )}
      </div>

      {msg.text && (
        <p className={`text-sm mb-3 ${msg.type === "error" ? "text-red-600" : "text-green-600"}`}>
          {msg.text}
        </p>
      )}

      <div className="mt-2">
        <button
          onClick={() => navigate("/settings/delete-account")}
          className="cursor-pointer text-[#b91c1c] text-sm font-medium hover:underline"
        >
          Request to Delete Account
        </button>
      </div>
    </div>
  );
}
