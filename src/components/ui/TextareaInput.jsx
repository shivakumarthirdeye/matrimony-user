import FormField from "./FormField";

const TextareaInput = ({ label, error, className = "", maxLength, value = "", ...props }) => {
  return (
    <FormField label={label} error={error}>
      <div className="relative">
        <textarea
          {...props}
          value={value}
          maxLength={maxLength}
          className={`min-h-24 w-full resize-none rounded-md border bg-white px-3 py-2 pb-6 text-xs font-medium text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15 disabled:cursor-not-allowed disabled:bg-gray-50 sm:min-h-32 sm:rounded-lg sm:px-4 sm:py-3 sm:pb-7 sm:text-sm ${
            error ? "border-red-500" : "border-gray-200"
          } ${className}`}
        />
        {maxLength && (
          <span className="pointer-events-none absolute bottom-1.5 right-2.5 text-[10px] font-medium text-gray-400 sm:bottom-2 sm:right-3 sm:text-xs">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </FormField>
  );
};

export default TextareaInput;