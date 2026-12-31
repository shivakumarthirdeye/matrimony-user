import { LoaderCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { chatImageUrl, chatUserName } from "../chatFormat";

const REASONS = [
  "Obscene/Fake/Misleading Profile",
  "Inappropriate/Unacceptable behaviour",
  "I know this person",
  "Photo related",
  "Other Reason",
];

const ReportUserModal = ({ open, user, onClose, onSubmit }) => {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [blockUser, setBlockUser] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const idempotencyKeyRef = useRef("");

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => closeRef.current?.focus(), 0);

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        setReason("");
        setDescription("");
        setBlockUser(false);
        setError("");
        onClose();
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open, submitting]);

  if (!open) return null;

  const reset = () => {
    setReason("");
    setDescription("");
    setBlockUser(false);
    setError("");
    idempotencyKeyRef.current = "";
  };

  const close = () => {
    if (submitting) return;
    reset();
    onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!reason) {
      setError("Select a reason before submitting your report.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = globalThis.crypto?.randomUUID?.() ||
          `report-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      }
      await onSubmit({
        reason,
        description: description.trim(),
        blockUser,
        idempotencyKey: idempotencyKeyRef.current,
      });
      reset();
    } catch (submitError) {
      setError(submitError.message || "Unable to submit your report.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6" role="presentation">
      <form
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-user-title"
        aria-describedby="report-user-description"
        onSubmit={submit}
        className="flex max-h-[88dvh] w-full max-w-[740px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-5 border-b border-gray-200 px-5 py-5 sm:px-7">
          <div>
            <h2 id="report-user-title" className="text-xl font-semibold text-gray-950">Block &amp; Report User</h2>
            <p id="report-user-description" className="mt-1 text-sm text-slate-500">
              Your report will remain confidential and reviewed by our team
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={close} disabled={submitting} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed" aria-label="Close report dialog">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-4">
            <img src={chatImageUrl(user?.profilePhoto)} alt="" className="h-12 w-12 rounded-full object-cover" />
            <div>
              <p className="text-lg font-semibold text-gray-950">{chatUserName(user)}</p>
              <p className="text-sm text-slate-500">Profile ID: {user?.profileCode || "-"}</p>
            </div>
          </div>

          <fieldset className="mt-6">
            <legend className="mb-3 text-sm font-semibold text-gray-950">Select Reason</legend>
            <div className="space-y-2">
              {REASONS.map((item) => (
                <label key={item} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition ${reason === item ? "border-rose-400 bg-rose-50/50" : "border-gray-200 hover:border-gray-300"}`}>
                  <input type="radio" name="report-reason" value={item} checked={reason === item} onChange={() => setReason(item)} className="h-4 w-4 accent-[#ed0040]" />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="mt-6 block text-sm font-semibold text-gray-950">
            Description (Optional)
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} rows={4} placeholder="Describe the issue..." className="mt-3 w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm font-normal outline-none placeholder:text-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100" />
          </label>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-rose-50 px-4 py-4">
            <input type="checkbox" checked={blockUser} onChange={(event) => setBlockUser(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#ed0040]" />
            <span>
              <span className="block text-sm font-semibold text-gray-950">Block this user immediately</span>
              <span className="mt-0.5 block text-xs text-slate-500">They won&apos;t be able to contact you anymore</span>
            </span>
          </label>
          {error ? <p role="alert" className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
        </div>

        <footer className="grid shrink-0 gap-3 border-t border-gray-200 px-5 py-4 sm:grid-cols-2 sm:px-7">
          <button type="button" onClick={close} disabled={submitting} className="h-12 cursor-pointer rounded-xl border border-gray-300 text-sm font-semibold text-gray-900 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
          <button type="submit" disabled={submitting || !reason} className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#ff7b80] text-sm font-semibold text-white hover:bg-[#f36a71] disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </footer>
      </form>
    </div>
  );
};

export default ReportUserModal;
