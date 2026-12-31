const FormField = ({ label, error, children }) => {
  return (
    <label className="block min-w-0">
      {label ? (
        <span className="mb-1 block text-xs font-semibold text-gray-900 sm:mb-2 sm:text-base">
          {label}
        </span>
      ) : null}

      {children}

      {error ? (
        <span className="mt-0.5 block text-[10px] text-red-600 sm:mt-1 sm:text-sm">
          {error}
        </span>
      ) : null}
    </label>
  );
};

export default FormField;