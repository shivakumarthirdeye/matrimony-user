import FormField from "./FormField";

const SelectInput = ({ label, error, children, className = "", ...props }) => {
  return (
    <FormField label={label} error={error}>
      <select
        {...props}
        className={`h-9 w-full rounded-md border bg-white px-3 text-xs font-medium leading-5 text-gray-950 outline-none transition focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15 disabled:cursor-not-allowed disabled:bg-gray-50 sm:h-12 sm:rounded-lg sm:px-4 sm:text-sm ${
          error ? "border-red-500" : "border-gray-200"
        } ${className}`}
      >
        {children}
      </select>
    </FormField>
  );
};

export default SelectInput;