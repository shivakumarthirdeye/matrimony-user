const ChipGroup = ({ options, value = [], onChange, multiple = true }) => {
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

  const toggle = (optionValue) => {
    if (!multiple) {
      onChange?.(optionValue);
      return;
    }

    if (selectedValues.includes(optionValue)) {
      onChange?.(selectedValues.filter((item) => item !== optionValue));
      return;
    }

    onChange?.([...selectedValues, optionValue]);
  };

  return (
    <div className="flex flex-wrap justify-center gap-4">
      {options.map((option) => {
        const optionValue = option.value ?? option;
        const label = option.label ?? option;
        const selected = selectedValues.includes(optionValue);

        return (
          <button
            key={optionValue}
            type="button"
            onClick={() => toggle(optionValue)}
            className={`min-h-10 max-w-full min-w-24 cursor-pointer rounded-full border px-4 py-2 text-sm font-medium break-words transition ${
              selected
                ? "border-[#dc003d] bg-[#dc003d] text-white"
                : "border-gray-200 bg-white text-gray-900 hover:border-[#dc003d]/50"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default ChipGroup;
