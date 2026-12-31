const CodeInput = ({
  length = 6,
  value,
  onChange,
  disabled = false,
  label = "Code",
  mask = true,
}) => {
  const safeValue = (value || "").replace(/\D/g, "").slice(0, length);
  const chars = safeValue.padEnd(length, " ").split("");

  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <input
        value={safeValue}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value.replace(/\D/g, "").slice(0, length))}
        className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
        aria-label={label}
      />
      <div className="flex justify-center gap-1.5 min-[360px]:gap-2 sm:gap-4">
      {chars.map((char, index) => (
        <input
          key={index}
          type="text"
          tabIndex={-1}
          readOnly
          disabled={disabled}
          value={char.trim() ? (mask ? "*" : char) : ""}
          className="h-11 w-9 rounded-lg border border-gray-300 bg-white text-center text-lg font-semibold text-gray-950 outline-none transition disabled:bg-gray-50 min-[360px]:h-12 min-[360px]:w-10 sm:h-14 sm:w-14 sm:text-xl"
        />
      ))}
      </div>
    </label>
  );
};

export default CodeInput;
