import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";

// Single-choice dropdown with a search box, an "All ..." row and a clear (x)
// button, so a pick can always be undone.
const SearchableSelect = ({
  label,
  value,
  options,
  onChange,
  placeholder,
  searchPlaceholder = "Type to search...",
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const wrapperRef = useRef(null);

  const matches = useMemo(() => {
    const query = term.trim().toLowerCase();
    return query ? options.filter((option) => option.toLowerCase().includes(query)) : options;
  }, [options, term]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);

  const choose = (next) => {
    onChange(next);
    setOpen(false);
    setTerm("");
  };

  return (
    <div ref={wrapperRef} className="relative block min-w-0">
      <span className="text-sm font-medium text-gray-800">{label}</span>
      <div className="relative mt-2">
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => {
            setOpen((wasOpen) => !wasOpen);
            setTerm("");
          }}
          className="flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-gray-300 bg-white pl-4 pr-3 text-left text-sm font-bold text-gray-900 outline-none focus:border-[#d9043d] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
        >
          <span className={`min-w-0 flex-1 truncate ${value ? "" : "text-gray-500"}`}>
            {value || placeholder}
          </span>
          {value ? <span className="w-5 shrink-0" /> : (
            <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
          )}
        </button>
        {value && !disabled ? (
          <button
            type="button"
            onClick={() => choose("")}
            aria-label={`Clear ${label}`}
            className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {open ? (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-md border border-gray-200 bg-white shadow-xl">
          <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-gray-400" />
            <input
              autoFocus
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
                if (event.key === "Enter" && matches.length) {
                  event.preventDefault();
                  choose(matches[0]);
                }
              }}
              placeholder={searchPlaceholder}
              className="h-8 min-w-0 flex-1 bg-transparent text-sm font-medium text-gray-900 outline-none placeholder:text-gray-400"
            />
          </div>
          <ul role="listbox" className="max-h-64 overflow-y-auto overscroll-contain py-1">
            {!term.trim() ? (
              <li>
                <button
                  type="button"
                  onClick={() => choose("")}
                  className={`w-full cursor-pointer px-4 py-2.5 text-left text-sm hover:bg-gray-50 ${
                    value ? "font-medium text-gray-700" : "font-bold text-[#d9043d]"
                  }`}
                >
                  {placeholder}
                </button>
              </li>
            ) : null}
            {matches.map((option) => (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option === value}
                  onClick={() => choose(option)}
                  className={`w-full cursor-pointer px-4 py-2.5 text-left text-sm hover:bg-gray-50 ${
                    option === value ? "font-bold text-[#d9043d]" : "font-medium text-gray-800"
                  }`}
                >
                  {option}
                </button>
              </li>
            ))}
            {!matches.length ? (
              <li className="px-4 py-3 text-sm font-medium text-gray-500">No matches</li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
};

export default SearchableSelect;
