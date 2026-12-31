import FormField from "./FormField";

const TextInput = ({
  label,
  error,
  className = "",
  numericOnly = false,
  maxLength,
  onChange,
  suffix,
  ...props
}) => {
  return (
    <FormField label={label} error={error}>
      <div className="relative">
        <input
          {...props}
          type={numericOnly ? "text" : props.type}
          inputMode={numericOnly ? "numeric" : props.inputMode}
          maxLength={maxLength}
          onChange={(event) => {
            if (!numericOnly) {
              onChange?.(event);
              return;
            }

            const nextValue = event.target.value.replace(/\D/g, "").slice(0, maxLength || undefined);
            onChange?.({
              ...event,
              target: {
                ...event.target,
                value: nextValue,
              },
            });
          }}
          className={`h-9 w-full rounded-md border bg-white px-3 text-xs font-medium leading-5 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15 disabled:cursor-not-allowed disabled:bg-gray-50 sm:h-12 sm:rounded-lg sm:px-4 sm:text-sm ${
            suffix ? "pr-9 sm:pr-12" : ""
          } ${error ? "border-red-500" : "border-gray-200"} ${className}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400 sm:right-4 sm:text-sm">
            {suffix}
          </span>
        )}
      </div>
    </FormField>
  );
};

export default TextInput;