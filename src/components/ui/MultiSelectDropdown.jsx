import { useState } from "react";
import FormField from "./FormField";
import SearchableSelect from "./SearchableSelect";

const MultiSelectDropdown = ({
  label,
  options = [],
  value = [],
  onChange,
  placeholder = "Select options",
  error,
  disabled = false,
  allowCustom = false,
  // Opt-in: show a search box inside the list (long lists like caste).
  searchable = false,
  searchPlaceholder = "Type to search...",
}) => {
  const [customInput, setCustomInput] = useState("");
  const selectedValues = Array.isArray(value) ? value : [];
  const availableOptions = options.filter(
    (option) => !selectedValues.includes(option.value),
  );

  const addValue = (nextValue) => {
    if (!nextValue || selectedValues.includes(nextValue)) return;
    onChange?.([...selectedValues, nextValue]);
  };

  const removeValue = (removedValue) => {
    onChange?.(selectedValues.filter((item) => item !== removedValue));
  };

  const getLabel = (selectedValue) =>
    options.find((option) => option.value === selectedValue)?.label || selectedValue;

  const addCustomValue = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    addValue(trimmed);
    setCustomInput("");
  };

  return (
    <FormField label={label} error={error}>
      {selectedValues.length ? (
        <div className="mb-2 flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-gray-50 p-2">
          {selectedValues.map((selectedValue) => (
            <span
              key={selectedValue}
              className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#fff0f4] px-3 py-1 text-sm font-medium text-[#b80033]"
            >
              <span className="min-w-0 break-words">{getLabel(selectedValue)}</span>
              <button
                type="button"
                aria-label={`Remove ${getLabel(selectedValue)}`}
                onClick={() => removeValue(selectedValue)}
                className="cursor-pointer text-base leading-none text-[#dc003d] hover:text-[#8f0028]"
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      ) : null}

      {searchable ? (
        <SearchableSelect
          value=""
          options={availableOptions}
          disabled={disabled || !availableOptions.length}
          placeholder={availableOptions.length ? placeholder : "All available options selected"}
          searchPlaceholder={searchPlaceholder}
          invalid={Boolean(error)}
          bare
          closeOnSelect={false}
          onChange={(event) => addValue(event.target.value)}
          triggerClassName="h-12 rounded-lg px-4 text-sm"
        />
      ) : (
      <select
        value=""
        disabled={disabled || !availableOptions.length}
        onChange={(event) => addValue(event.target.value)}
        className={`h-12 w-full rounded-lg border bg-white px-4 text-sm font-medium text-gray-950 outline-none transition focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15 disabled:cursor-not-allowed disabled:bg-gray-50 ${
          error ? "border-red-500" : "border-gray-200"
        }`}
      >
        <option value="">
          {availableOptions.length ? placeholder : "All available options selected"}
        </option>
        {availableOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      )}

      {allowCustom && (
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={customInput}
            onChange={(event) => setCustomInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addCustomValue();
              }
            }}
            placeholder="Type your own and press Add"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 outline-none transition focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15"
          />
          <button
            type="button"
            onClick={addCustomValue}
            className="h-11 shrink-0 cursor-pointer rounded-lg bg-[#dc003d] px-4 text-sm font-semibold text-white transition hover:bg-[#bd0034]"
          >
            Add
          </button>
        </div>
      )}
    </FormField>
  );
};

export default MultiSelectDropdown;