import { useEffect, useMemo, useRef, useState } from "react";

import Button from "../../../components/ui/Button";
import { getDistrictOptionsForStates } from "../../../onboarding/districtsByState";

/* =========================================================
   OPTION HELPERS
========================================================= */

const getOptionLabel = (option) => {
  if (typeof option === "string") return option;

  return (
    option?.label ??
    option?.name ??
    option?.value ??
    ""
  );
};

const getOptionValue = (option) => {
  if (typeof option === "string") return option;

  return option?.value ?? option?.id ?? option?._id ?? "";
};

const normalizeArrayValue = (value) => {
  if (Array.isArray(value)) {
    return value
      .filter(
        (item) =>
          item !== undefined &&
          item !== null &&
          String(item).trim() !== "",
      )
      .map((item) => String(item));
  }

  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    return [];
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

/* =========================================================
   SINGLE SELECT (custom dropdown — replaces native <select>
   so mobile browsers can't override our font size)
========================================================= */

const SingleSelectBox = ({
  label,
  name,
  options = [],
  value = "",
  onChange,
  placeholder = "Select",
}) => {
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    const seen = new Set();

    return options.filter((option) => {
      const optionValue = getOptionValue(option);

      if (
        optionValue === undefined ||
        optionValue === null ||
        String(optionValue).trim() === ""
      ) {
        return false;
      }

      const key = String(optionValue);

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);

      return true;
    });
  }, [options]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const selectOption = (option) => {
    const optionValue = String(getOptionValue(option));

    onChange?.({
      target: {
        name,
        value: optionValue,
      },
    });

    setOpen(false);
  };

  const clearSelection = () => {
    onChange?.({
      target: {
        name,
        value: "",
      },
    });

    setOpen(false);
  };

  const selectedOption = normalizedOptions.find(
    (option) => String(getOptionValue(option)) === String(value),
  );

  const displayText = selectedOption
    ? getOptionLabel(selectedOption)
    : placeholder;

  return (
    <div ref={dropdownRef} className="relative min-w-0">
      {/* LABEL */}
      <span
        className="
          mb-1
          block
          text-[10px]
          font-semibold
          text-gray-700

          md:mb-1.5
          md:text-xs
        "
      >
        {label}
      </span>

      {/* SELECT BUTTON */}

      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        className="
          flex
          h-9
          w-full
          min-w-0
          items-center
          justify-between
          gap-1
          rounded-md
          border
          border-gray-200
          bg-white
          px-2
          text-left
          outline-none
          transition
          hover:border-gray-300
          focus:border-[#d9043d]
          focus:ring-2
          focus:ring-[#d9043d]/10
          cursor-pointer

          md:h-12
          md:gap-2
          md:px-4
        "
      >
        <span
          className={`
            min-w-0
            flex-1
            truncate
            text-[10px]
            font-medium
            ${value ? "text-gray-800" : "text-gray-400"}

            md:text-sm
          `}
        >
          {displayText}
        </span>

        <svg
          width="12"
          height="12"
          viewBox="0 0 20 20"
          fill="none"
          className={`
            shrink-0
            text-gray-700
            transition-transform
            ${open ? "rotate-180" : ""}
          `}
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* DROPDOWN */}

      {open ? (
        <div
          className="
            absolute
            left-0
            right-0
            top-full
            z-[100]
            mt-1
            overflow-hidden
            rounded-md
            border
            border-gray-200
            bg-white
            shadow-xl
          "
        >
          {value ? (
            <div
              className="
                flex
                items-center
                justify-end
                border-b
                border-gray-100
                bg-white
                px-2
                py-1.5

                md:px-4
                md:py-2.5
              "
            >
              <button
                type="button"
                onClick={clearSelection}
                className="
                  text-[9px]
                  font-semibold
                  text-gray-500
                  hover:text-gray-800
                  hover:underline
                  cursor-pointer

                  md:text-xs
                "
              >
                Clear
              </button>
            </div>
          ) : null}

          <div
            className="
              max-h-60
              overflow-y-auto
              overscroll-contain
              py-1
            "
          >
            {normalizedOptions.length ? (
              normalizedOptions.map((option, index) => {
                const optionValue = String(getOptionValue(option));
                const optionLabel = getOptionLabel(option);
                const checked = String(value) === optionValue;

                return (
                  <button
                    key={`${optionValue}-${index}`}
                    type="button"
                    onClick={() => selectOption(option)}
                    className="
                      flex
                      w-full
                      items-center
                      gap-2
                      px-2
                      py-1.5
                      text-left
                      transition
                      hover:bg-gray-50
                      cursor-pointer

                      md:gap-3
                      md:px-4
                      md:py-2.5
                    "
                  >
                    <span
                      className={`
                        flex
                        h-4
                        w-4
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        border
                        transition

                        md:h-5
                        md:w-5

                        ${
                          checked
                            ? "border-[#d9043d] bg-[#d9043d]"
                            : "border-gray-300 bg-white"
                        }
                      `}
                    >
                      {checked ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-white md:h-2 md:w-2" />
                      ) : null}
                    </span>

                    <span
                      className="
                        min-w-0
                        flex-1
                        truncate
                        text-[10px]
                        font-medium
                        text-gray-800

                        md:text-sm
                      "
                    >
                      {optionLabel}
                    </span>
                  </button>
                );
              })
            ) : (
              <div
                className="
                  px-2
                  py-3
                  text-center
                  text-[10px]
                  font-medium
                  text-gray-400

                  md:px-4
                  md:py-4
                  md:text-xs
                "
              >
                No options available
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* =========================================================
   MULTI SELECT
========================================================= */

const MultiSelectBox = ({
  label,
  name,
  options = [],
  value = [],
  onChange,
  placeholder = "Select",
  searchPlaceholder = "Type to search...",
}) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const dropdownRef = useRef(null);

  const selectedValues =
    normalizeArrayValue(value);

  /*
   * Remove invalid / duplicate options
   */
  const normalizedOptions = useMemo(() => {
    const seen = new Set();

    return options.filter((option) => {
      const optionValue =
        getOptionValue(option);

      if (
        optionValue === undefined ||
        optionValue === null ||
        String(optionValue).trim() === ""
      ) {
        return false;
      }

      const key = String(optionValue);

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);

      return true;
    });
  }, [options]);

  /*
   * Filter by search term
   */
  const searchedOptions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return normalizedOptions;

    return normalizedOptions.filter((option) =>
      getOptionLabel(option)
        .toLowerCase()
        .includes(term),
    );
  }, [normalizedOptions, searchTerm]);

  /*
   * Close dropdown when clicking outside
   */
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target,
        )
      ) {
        setOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );
    };
  }, []);

  /*
   * Toggle one option
   */
  const toggleOption = (option) => {
    const optionValue = String(
      getOptionValue(option),
    );

    const exists =
      selectedValues.includes(optionValue);

    const nextValues = exists
      ? selectedValues.filter(
          (item) => item !== optionValue,
        )
      : [
          ...selectedValues,
          optionValue,
        ];

    onChange?.({
      target: {
        name,
        value: nextValues,
      },
    });
  };

  /*
   * Select all
   */
  const selectAll = () => {
    const allValues =
      normalizedOptions.map((option) =>
        String(getOptionValue(option)),
      );

    onChange?.({
      target: {
        name,
        value: allValues,
      },
    });
  };

  /*
   * Clear all
   */
  const clearAll = () => {
    onChange?.({
      target: {
        name,
        value: [],
      },
    });
  };

  /*
   * Selected labels
   */
  const selectedLabels =
    selectedValues
      .map((selectedValue) => {
        const option =
          normalizedOptions.find(
            (item) =>
              String(
                getOptionValue(item),
              ) === String(selectedValue),
          );

        return option
          ? getOptionLabel(option)
          : null;
      })
      .filter(Boolean);

  let displayText = placeholder;

  if (selectedLabels.length === 1) {
    displayText = selectedLabels[0];
  } else if (selectedLabels.length > 1) {
    displayText = `${selectedLabels.length} selected`;
  }

  return (
    <div
      ref={dropdownRef}
      className="relative min-w-0"
    >
      {/* LABEL */}
      <span
        className="
          mb-1
          block
          text-[10px]
          font-semibold
          text-gray-700

          md:mb-1.5
          md:text-xs
        "
      >
        {label}
      </span>

      {/* =====================================================
          SELECT BUTTON
      ===================================================== */}

      <button
        type="button"
        onClick={() => {
          setOpen((previous) => !previous);
          setSearchTerm("");
        }}
        className="
          flex
          h-9
          w-full
          min-w-0
          items-center
          justify-between
          gap-1
          rounded-md
          border
          border-gray-200
          bg-white
          px-2
          text-left
          outline-none
          transition
          hover:border-gray-300
          focus:border-[#d9043d]
          focus:ring-2
          focus:ring-[#d9043d]/10
          cursor-pointer

          md:h-12
          md:gap-2
          md:px-4
        "
      >
        <span
          className={`
            min-w-0
            flex-1
            truncate
            text-[10px]
            font-medium
            ${
              selectedLabels.length
                ? "text-gray-800"
                : "text-gray-400"
            }

            md:text-sm
          `}
        >
          {displayText}
        </span>

        <svg
          width="12"
          height="12"
          viewBox="0 0 20 20"
          fill="none"
          className={`
            shrink-0
            text-gray-700
            transition-transform
            ${
              open
                ? "rotate-180"
                : ""
            }
          `}
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* =====================================================
          DROPDOWN
      ===================================================== */}

      {open ? (
        <div
          className="
            absolute
            left-0
            right-0
            top-full
            z-[100]
            mt-1
            overflow-hidden
            rounded-md
            border
            border-gray-200
            bg-white
            shadow-xl
          "
        >
          {/* DROPDOWN HEADER */}

          <div
            className="
              flex
              items-center
              justify-between
              border-b
              border-gray-100
              bg-white
              px-2
              py-1.5

              md:px-4
              md:py-2.5
            "
          >
            <span
              className="
                text-[10px]
                font-medium
                text-gray-400

                md:text-xs
              "
            >
              {selectedValues.length
                ? `${selectedValues.length} selected`
                : "Selected"}
            </span>

            <div
              className="
                flex
                items-center
                gap-1.5

                md:gap-2
              "
            >
              {normalizedOptions.length ? (
                <button
                  type="button"
                  onClick={selectAll}
                  className="
                    text-[9px]
                    font-semibold
                    text-[#d9043d]
                    hover:underline
                    cursor-pointer

                    md:text-xs
                  "
                >
                  Select all
                </button>
              ) : null}

              {selectedValues.length ? (
                <button
                  type="button"
                  onClick={clearAll}
                  className="
                    text-[9px]
                    font-semibold
                    text-gray-500
                    hover:text-gray-800
                    hover:underline
                    cursor-pointer

                    md:text-xs
                  "
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>

          {/* SEARCH */}

          <div
            className="
              border-b
              border-gray-100
              px-2
              py-1.5

              md:px-4
              md:py-2
            "
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder={searchPlaceholder}
              className="
                w-full
                rounded-md
                border
                border-gray-200
                px-2
                py-1
                text-[10px]
                font-medium
                text-gray-800
                outline-none
                transition
                placeholder:text-gray-400
                focus:border-[#d9043d]

                md:px-3
                md:py-1.5
                md:text-sm
              "
            />
          </div>

          {/* OPTIONS */}

          <div
            className="
              max-h-60
              overflow-y-auto
              overscroll-contain
              py-1
            "
          >
            {searchedOptions.length ? (
              searchedOptions.map(
                (option, index) => {
                  const optionValue =
                    String(
                      getOptionValue(option),
                    );

                  const optionLabel =
                    getOptionLabel(option);

                  const checked =
                    selectedValues.includes(
                      optionValue,
                    );

                  return (
                    <button
                      key={`${optionValue}-${index}`}
                      type="button"
                      onClick={() =>
                        toggleOption(option)
                      }
                      className="
                        flex
                        w-full
                        items-center
                        gap-2
                        px-2
                        py-1.5
                        text-left
                        transition
                        hover:bg-gray-50
                        cursor-pointer

                        md:gap-3
                        md:px-4
                        md:py-2.5
                      "
                    >
                      {/* CHECKBOX */}

                      <span
                        className={`
                          flex
                          h-4
                          w-4
                          shrink-0
                          items-center
                          justify-center
                          rounded-[3px]
                          border
                          transition

                          md:h-5
                          md:w-5

                          ${
                            checked
                              ? "border-blue-600 bg-blue-600"
                              : "border-gray-300 bg-white"
                          }
                        `}
                      >
                        {checked ? (
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 20 20"
                            fill="none"
                          >
                            <path
                              d="M4 10.5L8 14.5L16 5.5"
                              stroke="white"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : null}
                      </span>

                      {/* OPTION TEXT */}

                      <span
                        className="
                          min-w-0
                          flex-1
                          truncate
                          text-[10px]
                          font-medium
                          text-gray-800

                          md:text-sm
                        "
                      >
                        {optionLabel}
                      </span>
                    </button>
                  );
                },
              )
            ) : (
              <div
                className="
                  px-2
                  py-3
                  text-center
                  text-[10px]
                  font-medium
                  text-gray-400

                  md:px-4
                  md:py-4
                  md:text-xs
                "
              >
                No options available
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* =========================================================
   FILTER PANEL
========================================================= */

const FilterPanel = ({
  filters = {},
  values = {},
  onChange,
  onApply,
  onReset,
  loading = false,
  mode = "home",
}) => {
  /*
   * Normalize caste selection
   */
  const selectedCasteValues =
    normalizeArrayValue(values.caste);

  /*
   * CASTES FOR CURRENT RELIGION
   */
  const visibleCastes = values.religion
    ? (filters.castes || []).filter(
        (caste) =>
          String(
            caste?.religion || "",
          )
            .trim()
            .toLowerCase() ===
          String(
            values.religion || "",
          )
            .trim()
            .toLowerCase(),
      )
    : filters.castes || [];

  /*
   * SUB CASTES
   */
  const subCastes = useMemo(() => {
    const selectedCastes =
      (filters.castes || []).filter(
        (caste) =>
          selectedCasteValues.includes(
            String(
              getOptionValue(caste),
            ),
          ),
      );

    if (!selectedCastes.length) {
      const sourceCastes =
        visibleCastes.length
          ? visibleCastes
          : filters.castes || [];

      const valuesFromVisibleCastes =
        sourceCastes.flatMap(
          (caste) =>
            caste?.subCastes || [],
        );

      if (
        valuesFromVisibleCastes.length
      ) {
        return Array.from(
          new Map(
            valuesFromVisibleCastes.map(
              (option) => [
                String(
                  getOptionValue(option),
                ),
                option,
              ],
            ),
          ).values(),
        );
      }

      return filters.subCastes || [];
    }

    const combined =
      selectedCastes.flatMap(
        (caste) =>
          caste?.subCastes || [],
      );

    return Array.from(
      new Map(
        combined.map((option) => [
          String(
            getOptionValue(option),
          ),
          option,
        ]),
      ).values(),
    );
  }, [
    filters.castes,
    filters.subCastes,
    selectedCasteValues,
    visibleCastes,
  ]);

  /*
   * DISTRICT / CITY OPTIONS FOR SELECTED STATE(S)
   */
  const selectedStateValues = normalizeArrayValue(
    values.preferredLocation,
  );

  const districtOptions = useMemo(
    () => getDistrictOptionsForStates(selectedStateValues),
    [selectedStateValues],
  );

  /* =========================================================
     AGE
  ========================================================= */

  const handleAgeChange = (event) => {
    const { name, value } = event.target;

    const cleanValue = value
      .replace(/\D/g, "")
      .slice(0, 2);

    onChange?.({
      ...event,
      target: {
        ...event.target,
        name,
        value: cleanValue,
      },
    });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onApply?.();
      }}
      className="
        rounded-lg
        border
        border-gray-200
        bg-gray-50/70
        p-2.5
        shadow-sm

        md:p-5
      "
    >
      {/* =====================================================
          FIRST ROW
      ===================================================== */}

      <div
        className="
          grid
          gap-2

          md:gap-4

          md:grid-cols-2

          xl:grid-cols-6
        "
      >
        {/* AGE RANGE */}

        <div
          className="
            min-w-0
            md:col-span-2
            xl:col-span-2
          "
        >
          <span
            className="
              mb-1
              block
              text-[10px]
              font-semibold
              text-gray-700

              md:mb-1.5
              md:text-xs
            "
          >
            Age Between
          </span>

          <div
            className="
              grid
              grid-cols-[1fr_auto_1fr]
              items-center
              gap-1.5

              md:gap-3
            "
          >
            {/* MIN AGE */}

            <input
              name="minAge"
              value={values.minAge || ""}
              inputMode="numeric"
              maxLength={2}
              onChange={handleAgeChange}
              placeholder="21"
              aria-label="Minimum age"
              className="
                h-9
                min-w-0
                w-full
                rounded-md
                border
                border-gray-200
                bg-white
                px-1.5
                text-center
                text-[10px]
                font-medium
                text-gray-800
                outline-none
                placeholder:text-[9px]
                placeholder:text-gray-400
                focus:border-[#d9043d]
                focus:ring-2
                focus:ring-[#d9043d]/10

                md:h-12
                md:px-4
                md:text-sm
                md:placeholder:text-sm
              "
            />

            {/* TO */}

            <span
              className="
                whitespace-nowrap
                text-[9px]
                font-medium
                text-gray-700

                md:text-sm
              "
            >
              to
            </span>

            {/* MAX AGE */}

            <input
              name="maxAge"
              value={values.maxAge || ""}
              inputMode="numeric"
              maxLength={2}
              onChange={handleAgeChange}
              placeholder="27"
              aria-label="Maximum age"
              className="
                h-9
                min-w-0
                w-full
                rounded-md
                border
                border-gray-200
                bg-white
                px-1.5
                text-center
                text-[10px]
                font-medium
                text-gray-800
                outline-none
                placeholder:text-[9px]
                placeholder:text-gray-400
                focus:border-[#d9043d]
                focus:ring-2
                focus:ring-[#d9043d]/10

                md:h-12
                md:px-4
                md:text-sm
                md:placeholder:text-sm
              "
            />
          </div>
        </div>

        {/* RELIGION */}

        <SingleSelectBox
          label="Preferred Religion"
          name="religion"
          value={values.religion}
          onChange={onChange}
          options={filters.religions || []}
        />

        {/* CASTE */}

        <MultiSelectBox
          label="Preferred Caste"
          name="caste"
          value={values.caste}
          onChange={onChange}
          options={visibleCastes}
        />

        {/* SUB CASTE */}

        <MultiSelectBox
          label="Preferred Sub Caste"
          name="subCaste"
          value={values.subCaste}
          onChange={onChange}
          options={subCastes}
        />

        {/* MARITAL STATUS */}

        <SingleSelectBox
          label="Preferred Marital Status"
          name="maritalStatus"
          value={values.maritalStatus}
          onChange={onChange}
          options={
            filters.maritalStatus || []
          }
        />
      </div>

      {/* =====================================================
          SECOND ROW
      ===================================================== */}

      <div
        className="
          mt-2
          grid
          gap-2

          md:mt-4
          md:gap-4

          md:grid-cols-2

          xl:grid-cols-[1fr_1fr_1fr_1fr_auto]
        "
      >
        {/* EDUCATION */}

        <MultiSelectBox
          label="Preferred Education"
          name="education"
          value={values.education}
          onChange={onChange}
          options={
            filters.education || []
          }
          placeholder="Search by education"
        />

        {/* PROFESSION */}

        <MultiSelectBox
          label="Preferred Profession"
          name="profession"
          value={values.profession}
          onChange={onChange}
          options={
            filters.professions || []
          }
          placeholder="Search by profession"
        />

        {/* PREFERRED LOCATION (STATE) */}

        <MultiSelectBox
          label="Preferred State"
          name="preferredLocation"
          value={
            values.preferredLocation
          }
          onChange={onChange}
          options={
            filters.indianStates || []
          }
          placeholder="Search and select state"
          searchPlaceholder="Type to search state..."
        />

        {/* DISTRICT / CITY */}

        <MultiSelectBox
          label="Preferred District"
          name="workingLocation"
          value={
            values.workingLocation
          }
          onChange={onChange}
          options={districtOptions}
          placeholder={
            districtOptions.length
              ? "Search and select district / city"
              : "Select a state first"
          }
          searchPlaceholder="Type to search district / city..."
        />

        {/* BUTTONS */}

        <div
          className="
            grid
            grid-cols-2
            gap-1.5
            self-end

            md:col-span-2

            xl:col-span-1
            xl:min-w-72
          "
        >
          {/* SEARCH / APPLY */}

          <Button
            type="submit"
            size="sm"
            loading={loading}
            className="
              h-9
              rounded-md
              px-1.5
              text-[10px]

              md:h-12
              md:px-3
              md:text-sm
            "
          >
            {mode === "home"
              ? "Search"
              : "Apply Filters"}
          </Button>

          {/* RESET */}

          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={onReset}
            disabled={loading}
            className="
              h-9
              rounded-md
              px-1.5
              text-[10px]

              md:h-12
              md:px-3
              md:text-sm
            "
          >
            Reset Filters
          </Button>
        </div>
      </div>
    </form>
  );
};

export default FilterPanel;
