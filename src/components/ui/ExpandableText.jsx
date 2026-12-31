import { useState } from "react";

const ExpandableText = ({ text, limit = 220, label = "About" }) => {
  const [open, setOpen] = useState(false);
  const value = text?.trim();

  if (!value) return <span>-</span>;

  const isLong = value.length > limit;
  const preview = isLong ? `${value.slice(0, limit).trim()}...` : value;

  return (
    <>
      <span className="whitespace-pre-line">
        {preview}{" "}
        {isLong && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="cursor-pointer font-semibold text-[#dc003d] underline underline-offset-2"
          >
            More
          </button>
        )}
      </span>

      {open && (
        <div
          className="fixed inset-0 z-[999] flex cursor-pointer items-center justify-center bg-black/50 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[80vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-950">{label}</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <p className="whitespace-pre-line text-sm leading-6 text-gray-800">{value}</p>
          </div>
        </div>
      )}
    </>
  );
};

export default ExpandableText;