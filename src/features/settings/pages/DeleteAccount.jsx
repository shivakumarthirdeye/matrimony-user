import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, LogOut } from "lucide-react";
import axiosInstance from "../../../lib/axiosInstance";

const reasons = [
  "Found a Match",
  "Privacy Concerns",
  "Not Using the Platform",
  "Too Many Notifications",
  "Other",
];

const settingsTabs = [
  "Account Settings",
  "Language Settings",
  "Membership & Billing",
  "Help & Support",
];

export default function DeleteAccount() {
  const [selected, setSelected] = useState([]);
  const [confirmed, setConfirmed] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const navigate = useNavigate();

  const toggleReason = (reason) => {
    setSelected((prev) =>
      prev.includes(reason)
        ? prev.filter((item) => item !== reason)
        : [...prev, reason],
    );
  };

  const handleSubmit = async () => {
    if (selected.length === 0) {
      setMsg({ text: "Please select at least one reason", type: "error" });
      return;
    }
    if (!confirmed) {
      setMsg({ text: "Please check the box to confirm this action is permanent", type: "error" });
      return;
    }

    try {
      await axiosInstance.post("/deletion-requests", { reasons: selected });
      setMsg({ text: "Deletion request submitted successfully", type: "success" });
      setTimeout(() => navigate("/settings"), 2000);
    } catch (err) {
      setMsg({ text: err.message || "Failed to submit request", type: "error" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-w-0 max-w-7xl flex-col gap-6 lg:flex-row lg:items-start">
        <div className="w-full shrink-0 rounded-xl bg-white p-4 shadow-sm lg:min-h-[420px] lg:w-64">
          <div className="flex h-full flex-col justify-between">
            <nav className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:flex lg:flex-col">
              {settingsTabs.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => navigate("/settings")}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium ${
                    label === "Account Settings"
                      ? "bg-[#b91c1c] text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </nav>

            <div className="mt-6 border-t pt-4">
              <button
                type="button"
                onClick={() => navigate("/logout")}
                className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-red-600"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="min-h-[420px] min-w-0 w-full flex-1 rounded-xl bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-1 flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/settings")}
              className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900"
              aria-label="Back to settings"
            >
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-xl font-bold">Delete Account</h1>
          </div>
          <p className="mb-6 ml-8 text-sm text-gray-500">
            Manage your account, privacy, notifications, membership, and security preferences
          </p>

          <h2 className="mb-4 text-base font-semibold text-[#b91c1c]">Delete Account</h2>

          <div className="mb-6 flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-3">
            <AlertTriangle size={18} className="shrink-0 text-yellow-500" />
            <p className="text-sm font-medium text-[#b91c1c]">
              This process cannot be reversed
            </p>
          </div>

          <div className="mb-8 flex flex-col gap-3">
            {reasons.map((reason) => (
              <label
                key={reason}
                className="flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(reason)}
                  onChange={() => toggleReason(reason)}
                  className="h-4 w-4 accent-[#b91c1c]"
                />
                <span className="text-sm font-medium text-gray-700">{reason}</span>
              </label>
            ))}
          </div>

          <label className="mb-6 flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 hover:bg-gray-50">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#b91c1c]"
            />
            <span className="text-sm font-medium text-gray-700">
              I understand that this action is permanent and no refund will be initiated.
            </span>
          </label>

          {msg.text ? (
            <p
              className={`mb-4 text-sm ${
                msg.type === "error" ? "text-red-600" : "text-green-600"
              }`}
            >
              {msg.text}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handleSubmit}
            className="cursor-pointer rounded-lg bg-[#b91c1c] px-6 py-2.5 text-sm font-medium text-white"
          >
            Request to Delete
          </button>
        </div>
      </div>
    </div>
  );
}
