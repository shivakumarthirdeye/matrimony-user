import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Search } from "lucide-react";
import FormField from "./FormField";

// Dropdown with a search box at the top of its list (type to filter, or
// scroll as before). A drop-in for <SelectInput> on long lists such as
// state, caste and education: it calls onChange({ target: { name, value } })
// so existing `event.target.value` handlers keep working unchanged.

// "msc", "M.Sc" and "m sc" all match "M.Sc"; case and punctuation ignored.
const normalizeSearchText = (text) =>
  String(text ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");

const filterOptionsBySearch = (options, term) => {
  const raw = String(term ?? "").trim().toLowerCase();
  if (!raw) return options;
  const needle = normalizeSearchText(raw);

  const starts = [];
  const contains = [];
  options.forEach((option) => {
    const label = String(option.label ?? option.value ?? "");
    const hay = normalizeSearchText(label);
    // A term made only of symbols (e.g. ".") falls back to plain matching.
    const matched = needle ? hay.includes(needle) : label.toLowerCase().includes(raw);
    if (!matched) return;
    if (needle ? hay.startsWith(needle) : label.toLowerCase().startsWith(raw)) starts.push(option);
    else contains.push(option);
  });
  // Options that start with the typed text come first, original order kept.
  return [...starts, ...contains];
};

const PANEL_GAP = 4;
const PANEL_MAX_HEIGHT = 320;
const PANEL_MIN_HEIGHT = 160;

const SearchableSelect = ({
  label,
  name,
  value = "",
  onChange,
  options = [],
  pinnedOptions = [],
  placeholder = "Select",
  searchPlaceholder = "Type to search...",
  noResultsText = "No results found",
  error,
  // Red border without a message (the parent shows the message).
  invalid = false,
  // false: a value missing from the list shows the placeholder (for ids).
  showUnknownValue = true,
  // Render without the label/error wrapper (when nested in another field).
  bare = false,
  disabled = false,
  closeOnSelect = true,
  triggerClassName = "h-9 rounded-md px-3 text-xs leading-5 sm:h-12 sm:rounded-lg sm:px-4 sm:text-sm",
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [panelStyle, setPanelStyle] = useState(null);

  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  // A field disabled while open (e.g. options still loading) closes at once.
  const isOpen = open && !disabled;
  // Also reset it, so it does not pop open again when re-enabled.
  if (disabled && open) {
    setOpen(false);
    setSearch("");
  }

  const currentValue = value === null || value === undefined ? "" : String(value);

  const cleanOptions = useMemo(
    () =>
      (Array.isArray(options) ? options : []).filter(
        (option) => option && option.value !== undefined && option.value !== null && String(option.value) !== "",
      ),
    [options],
  );

  const visibleOptions = useMemo(
    () => [...filterOptionsBySearch(cleanOptions, search), ...(pinnedOptions || [])],
    [cleanOptions, pinnedOptions, search],
  );

  // A saved value that is not in the list (old or custom entry) still shows.
  const selectedLabel = useMemo(() => {
    if (!currentValue) return "";
    const match = [...cleanOptions, ...(pinnedOptions || [])].find(
      (option) => String(option.value) === currentValue,
    );
    if (match) return String(match.label ?? match.value);
    return showUnknownValue ? currentValue : "";
  }, [cleanOptions, pinnedOptions, currentValue, showUnknownValue]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom - PANEL_GAP - 8;
    const spaceAbove = rect.top - PANEL_GAP - 8;
    const openUp = spaceBelow < PANEL_MIN_HEIGHT + 60 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      PANEL_MIN_HEIGHT,
      Math.min(PANEL_MAX_HEIGHT, openUp ? spaceAbove : spaceBelow),
    );

    setPanelStyle({
      position: "fixed",
      left: rect.left,
      width: rect.width,
      maxHeight,
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + PANEL_GAP }
        : { top: rect.bottom + PANEL_GAP }),
    });
  }, []);

  const closePanel = useCallback((focusTrigger = false) => {
    setOpen(false);
    setSearch("");
    setActiveIndex(-1);
    if (focusTrigger) triggerRef.current?.focus();
  }, []);

  const openPanel = () => {
    if (disabled) return;
    // Highlight the current choice (search is empty when opening).
    setActiveIndex(visibleOptions.findIndex((option) => String(option.value) === currentValue));
    updatePosition();
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    updatePosition();
    const handle = () => updatePosition();
    window.addEventListener("resize", handle);
    window.addEventListener("scroll", handle, true);
    window.visualViewport?.addEventListener("resize", handle);
    return () => {
      window.removeEventListener("resize", handle);
      window.removeEventListener("scroll", handle, true);
      window.visualViewport?.removeEventListener("resize", handle);
    };
    // cleanOptions: in multi-select, adding a chip moves the field down.
  }, [isOpen, updatePosition, cleanOptions]);

  // Focus the search box and show the current choice when the list opens.
  useEffect(() => {
    if (!isOpen) return;
    const id = window.requestAnimationFrame(() => {
      searchRef.current?.focus({ preventScroll: true });
      listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (event) => {
      if (triggerRef.current?.contains(event.target) || panelRef.current?.contains(event.target)) return;
      closePanel(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [isOpen, closePanel]);

  const selectOption = (option) => {
    if (!option) return;
    const nextValue = String(option.value);
    // Like a native select: picking the current value again is not a change
    // (so e.g. the district is not cleared when the same state is re-picked).
    if (nextValue !== currentValue) {
      onChange?.({ target: { name, value: nextValue } });
    }
    if (closeOnSelect) {
      closePanel(true);
    } else {
      setSearch("");
      setActiveIndex(-1);
      searchRef.current?.focus({ preventScroll: true });
    }
  };

  const moveActive = (step) => {
    if (!visibleOptions.length) return;
    setActiveIndex((previous) => {
      const next =
        previous < 0
          ? step > 0
            ? 0
            : visibleOptions.length - 1
          : (previous + step + visibleOptions.length) % visibleOptions.length;
      listRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
      return next;
    });
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      // Never submit the surrounding form from the search box.
      event.preventDefault();
      const option =
        visibleOptions[activeIndex] || (visibleOptions.length === 1 ? visibleOptions[0] : null);
      if (option) selectOption(option);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closePanel(true);
    } else if (event.key === "Tab") {
      closePanel(false);
    }
  };

  const handleTriggerKeyDown = (event) => {
    if (disabled) return;
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      if (!isOpen) openPanel();
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      closePanel(true);
    }
  };

  const panel =
    isOpen && panelStyle && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            style={panelStyle}
            className="z-[10000] flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl"
          >
            <div className="relative shrink-0 border-b border-gray-100 p-2">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveIndex(event.target.value.trim() ? 0 : -1);
                  if (listRef.current) listRef.current.scrollTop = 0;
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="done"
                className="h-10 w-full rounded-md border border-gray-200 bg-white pl-9 pr-3 text-base text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15 sm:text-sm"
              />
            </div>

            <ul ref={listRef} role="listbox" className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-1">
              {visibleOptions.length ? (
                visibleOptions.map((option, index) => {
                  const optionValue = String(option.value);
                  const selected = optionValue === currentValue;
                  const active = index === activeIndex;
                  return (
                    <li
                      key={`${optionValue}-${index}`}
                      data-index={index}
                      role="option"
                      aria-selected={selected}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectOption(option)}
                      className={`cursor-pointer break-words px-4 py-2.5 text-sm ${
                        selected ? "font-semibold text-[#dc003d]" : "text-gray-800"
                      } ${active ? "bg-[#fff0f4]" : ""}`}
                    >
                      {option.label ?? option.value}
                    </li>
                  );
                })
              ) : (
                <li className="px-4 py-6 text-center text-sm text-gray-500">{noResultsText}</li>
              )}
            </ul>
          </div>,
          document.body,
        )
      : null;

  const field = (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => (isOpen ? closePanel(false) : openPanel())}
        onKeyDown={handleTriggerKeyDown}
        className={`flex w-full items-center justify-between gap-2 border bg-white text-left font-medium outline-none transition focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15 disabled:cursor-not-allowed disabled:bg-gray-50 ${
          error || invalid ? "border-red-500" : isOpen ? "border-[#dc003d]" : "border-gray-200"
        } ${triggerClassName}`}
      >
        <span className={`min-w-0 flex-1 truncate ${selectedLabel ? "text-gray-950" : "text-gray-500"}`}>
          {selectedLabel || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {name ? <input type="hidden" name={name} value={currentValue} /> : null}
      {panel}
    </>
  );

  if (bare) return <div className="min-w-0">{field}</div>;

  return (
    <FormField label={label} error={error}>
      {field}
    </FormField>
  );
};

export default SearchableSelect;
