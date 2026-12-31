import { Ban } from "lucide-react";
import { useEffect, useRef } from "react";

const ReportSuccessModal = ({ open, onClose }) => {
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => buttonRef.current?.focus(), 0);
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="report-success-title" className="max-h-[calc(100dvh-2rem)] w-full max-w-[760px] overflow-y-auto rounded-2xl bg-white px-6 py-12 text-center shadow-2xl sm:px-12 sm:py-16">
        <Ban className="mx-auto h-16 w-16 text-[#ed0040]" strokeWidth={2.4} aria-hidden="true" />
        <h2 id="report-success-title" className="mt-10 text-3xl font-semibold text-gray-950">User Reported Successfully</h2>
        <p className="mx-auto mt-7 max-w-md text-lg leading-7 text-gray-400">
          Our <span className="text-gray-950">Relationship Manager</span> will<br className="hidden sm:block" /> connect you for further support !
        </p>
        <button ref={buttonRef} type="button" onClick={onClose} className="mt-10 h-14 cursor-pointer rounded-lg bg-red-600 px-12 text-base font-semibold text-white hover:bg-red-700">
          Continue Browsing
        </button>
      </div>
    </div>
  );
};

export default ReportSuccessModal;
