import { useEffect, useMemo, useState } from "react";
import { useOnboardingText } from "../i18n/onboardingText";

import MultiSelectDropdown from "../components/ui/MultiSelectDropdown";
import OnboardingShell from "../components/onboarding/OnboardingShell";
import TextInput from "../components/ui/TextInput";

import {
  getCastes,
  savePartnerPreference,
} from "../lib/onboardingApi";

import {
  educationOptions,
  getPreferredMaritalStatusOptions,
  residentOptions,
} from "./onboardingOptions";

const ANY_CASTE_VALUE = "ANY_CASTE";

const initialForm = {
  caste: [],
  subCaste: [],
  education: [],
  ressident: [],
  ageMin: "",
  ageMax: "",
  maritalStatus: [],
};

const PARTNER_PREF_DRAFT_KEY =
  "partnerPreferenceFormDraft";

const getStoredPreferenceForm = (fallback) => {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const stored = window.localStorage.getItem(
      PARTNER_PREF_DRAFT_KEY
    );

    if (!stored) {
      return fallback;
    }

    return {
      ...fallback,
      ...JSON.parse(stored),
    };
  } catch {
    return fallback;
  }
};

const persistPreferenceDraft = (form) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    PARTNER_PREF_DRAFT_KEY,
    JSON.stringify(form)
  );
};

const toArray = (value) => {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
};

const toIdArray = (value) => {
  return toArray(value)
    .map((item) => item?._id || item)
    .filter(Boolean);
};

const buildInitialForm = (preference) => {
  if (!preference) {
    return initialForm;
  }

  return {
    ...initialForm,

    caste: toIdArray(preference.caste),

    subCaste: toArray(preference.subCaste),

    education: toArray(preference.education),

    ressident: toArray(preference.ressident),

    ageMin: preference.ageRange?.min
      ? String(preference.ageRange.min)
      : "",

    ageMax: preference.ageRange?.max
      ? String(preference.ageRange.max)
      : "",

    maritalStatus: toArray(
      preference.maritalStatus
    ),
  };
};

const toNumber = (value) => {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return undefined;
  }

  const number = Number(value);

  return Number.isNaN(number)
    ? undefined
    : number;
};

/*
 * Build the backend payload.
 *
 * IMPORTANT:
 *
 * ANY_CASTE is only a frontend/UI value.
 *
 * If Any Caste is selected, we DO NOT send
 * "ANY_CASTE" to the backend.
 *
 * Instead, we omit the caste field completely.
 * This means there is no caste restriction.
 */
const buildPayload = (form) => {
  const payload = {};

  /*
   * Any Caste means no caste restriction.
   *
   * If ANY_CASTE is selected, do not send caste.
   *
   * If specific castes are selected, send only
   * their actual MongoDB IDs.
   */
  const hasAnyCaste = form.caste.includes(
    ANY_CASTE_VALUE
  );

  const specificCastes = form.caste.filter(
    (casteId) => casteId !== ANY_CASTE_VALUE
  );

  if (
    !hasAnyCaste &&
    specificCastes.length
  ) {
    payload.caste = specificCastes;
  }

  /*
   * Do not send sub-caste when Any Caste is selected.
   *
   * Otherwise the backend could receive a sub-caste
   * restriction while the user has selected Any Caste.
   */
  if (
    !hasAnyCaste &&
    form.subCaste.length
  ) {
    payload.subCaste = form.subCaste;
  }

  if (form.education.length) {
    payload.education = form.education;
  }

  if (form.ressident.length) {
    payload.ressident = form.ressident;
  }

  if (form.maritalStatus.length) {
    payload.maritalStatus =
      form.maritalStatus;
  }

  if (form.ageMin || form.ageMax) {
    payload.ageRange = {};

    if (form.ageMin) {
      payload.ageRange.min = toNumber(
        form.ageMin
      );
    }

    if (form.ageMax) {
      payload.ageRange.max = toNumber(
        form.ageMax
      );
    }
  }

  return payload;
};

const PartnerPreferenceForm = ({
  onCompleted,
  onBack,
  onClose,
  initialPreference,
  progress = 0,
  gender,
}) => {
  const t = useOnboardingText();
  const [form, setForm] = useState(() =>
    getStoredPreferenceForm(
      buildInitialForm(initialPreference)
    )
  );

  const [castes, setCastes] = useState([]);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [loadingCastes, setLoadingCastes] =
    useState(true);

  /*
   * Load caste options.
   */
  useEffect(() => {
    let ignore = false;

    const loadCastes = async () => {
      try {
        setLoadingCastes(true);

        const result = await getCastes();

        if (!ignore) {
          const casteData =
            result?.castes || [];

          setCastes(casteData);

        }
      } catch {
        if (!ignore) {
          setApiError(
            "Unable to load caste options. You can retry or continue without them."
          );
        }
      } finally {
        if (!ignore) {
          setLoadingCastes(false);
        }
      }
    };

    loadCastes();

    return () => {
      ignore = true;
    };
  }, []);

  /*
   * Any Caste is a frontend-only value.
   */
  const isAnyCasteSelected =
    form.caste.includes(
      ANY_CASTE_VALUE
    );

  /*
   * Caste dropdown options.
   *
   * Any Caste is added as a UI-only option.
   *
   * IMPORTANT:
   * It does NOT represent a database caste.
   */
  const casteOptions = useMemo(() => {
    const options = castes.map(
      (caste) => ({
        value: caste._id,

        label: caste.casteName,
      })
    );

    /*
     * Add Any Caste at the beginning.
     *
     * This is a special frontend value.
     */
    return [
      {
        value: ANY_CASTE_VALUE,
        label: "Any Caste",
      },
      ...options,
    ];
  }, [castes]);

  /*
   * Get sub-castes for selected castes.
   *
   * If Any Caste is selected, there is no
   * specific caste restriction, so we don't
   * show a sub-caste restriction either.
   */
  const selectedSubCastes = useMemo(() => {
    if (
      !form.caste.length ||
      isAnyCasteSelected
    ) {
      return [];
    }

    const selectedCasteRecords =
      castes.filter((caste) =>
        form.caste.includes(
          caste._id
        )
      );

    const values =
      selectedCasteRecords.flatMap(
        (caste) =>
          caste.subCastes || []
      );

    return [...new Set(values)]
      .sort()
      .map((item) => ({
        value: item,
        label: item,
      }));
  }, [
    castes,
    form.caste,
    isAnyCasteSelected,
  ]);

  /*
   * Update form fields.
   */
  const updateField = (
    name,
    value
  ) => {
    setForm((prev) => {
      let next;

      /*
       * CASTE
       */
      if (name === "caste") {
        /*
         * If Any Caste is selected, remove all
         * specific caste selections.
         *
         * Example:
         *
         * ["Brahmin", "ANY_CASTE"]
         *
         * becomes:
         *
         * ["ANY_CASTE"]
         */
        if (
          value.includes(
            ANY_CASTE_VALUE
          )
        ) {
          next = {
            ...prev,

            caste: [
              ANY_CASTE_VALUE,
            ],

            /*
             * Any Caste means there is no
             * sub-caste restriction.
             */
            subCaste: [],
          };
        } else {
          /*
           * Only actual caste IDs remain here.
           */
          const selectedCastes =
            castes.filter((caste) =>
              value.includes(
                caste._id
              )
            );

          const allowedSubCastes =
            selectedCastes.flatMap(
              (caste) =>
                caste.subCastes || []
            );

          next = {
            ...prev,

            caste: value,

            subCaste:
              prev.subCaste.filter(
                (item) =>
                  allowedSubCastes.includes(
                    item
                  )
              ),
          };
        }
      }

      /*
       * ALL OTHER FIELDS
       */
      else {
        next = {
          ...prev,
          [name]: value,
        };
      }

      persistPreferenceDraft(next);

      return next;
    });

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setApiError("");
  };

  /*
   * Validate age fields.
   */
  const validate = () => {
    const nextErrors = {};

    if (
      form.ageMin &&
      Number(form.ageMin) < 18
    ) {
      nextErrors.ageMin =
        "Minimum age should be at least 18";
    }

    if (
      form.ageMax &&
      Number(form.ageMax) > 80
    ) {
      nextErrors.ageMax =
        "Maximum age should be 80 or below";
    }

    if (
      form.ageMin &&
      form.ageMax &&
      Number(form.ageMin) >
        Number(form.ageMax)
    ) {
      nextErrors.ageMax =
        "Maximum age should be greater than minimum age";
    }

    setErrors(nextErrors);

    return (
      Object.keys(nextErrors)
        .length === 0
    );
  };

  /*
   * Submit partner preference.
   */
  const submit = async (
    skip = false
  ) => {
    if (
      !skip &&
      !validate()
    ) {
      return;
    }

    try {
      setLoading(true);
      setApiError("");

      const payload = skip
        ? {}
        : buildPayload(form);

      console.log(
        "Partner Preference Payload:",
        payload
      );

      await savePartnerPreference(
        payload
      );

      if (
        typeof onCompleted ===
        "function"
      ) {
        onCompleted();
      }
    } catch (err) {
      setApiError(
        err.message ||
          "Unable to save partner preference."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingShell
      title={t("partner.title")}
      highlight={t("partner.highlight")}
      progress={progress}
      onBack={onBack}
      onNext={() =>
        submit(false)
      }
      onSecondary={() =>
        submit(true)
      }
      onClose={onClose}
      loading={loading}

      contentClassName="max-w-2xl"
      errors={errors}
    >
      <div className="space-y-7">
        {/* Caste */}
        <section>
          {loadingCastes ? (
            <div>
              <h2 className="mb-4 text-xl">
                {t("partner.caste")}
              </h2>

              <p className="rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-600">
                {t("partner.loadingCastes")}
              </p>
            </div>
          ) : (
            <div>
              <h2 className="mb-4 text-xl">
                {t("partner.caste")}
              </h2>

              <MultiSelectDropdown
                searchable
                searchPlaceholder="Search caste..."
                placeholder={t("partner.selectCaste")}
                options={casteOptions}
                value={form.caste}
                onChange={(value) =>
                  updateField(
                    "caste",
                    value
                  )
                }
              />
            </div>
          )}
        </section>

        {/* Sub Caste */}
        {selectedSubCastes.length ? (
          <section>
            <h2 className="mb-4 text-xl">
              {t("partner.subCaste")}
            </h2>

            <MultiSelectDropdown
              placeholder={t("partner.selectSubCaste")}
              options={
                selectedSubCastes
              }
              value={
                form.subCaste
              }
              onChange={(value) =>
                updateField(
                  "subCaste",
                  value
                )
              }
            />
          </section>
        ) : null}

        {/* Education */}
        <section>
          <h2 className="mb-4 text-xl">
            {t("partner.education")}
          </h2>

          <MultiSelectDropdown
            searchable
            searchPlaceholder="Search education..."
            placeholder={t("partner.selectEducation")}
            options={
              educationOptions
            }
            value={
              form.education
            }
            onChange={(value) =>
              updateField(
                "education",
                value
              )
            }
          />
        </section>

        {/* Resident */}
        <section>
          <h2 className="mb-4 text-xl">
            {t("partner.resident")}
          </h2>

          <MultiSelectDropdown
            placeholder={t("partner.selectResident")}
            options={
              residentOptions
            }
            value={
              form.ressident
            }
            onChange={(value) =>
              updateField(
                "ressident",
                value
              )
            }
          />
        </section>

        {/* Age */}
        <section>
          <h2 className="mb-4 text-xl">
            {t("partner.age")}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextInput
              label={t("partner.minAge")}
              name="ageMin"
              type="number"
              min="18"
              max="80"
              value={
                form.ageMin
              }
              onChange={(event) =>
                updateField(
                  "ageMin",
                  event.target
                    .value
                )
              }
              error={
                errors.ageMin
              }
            />

            <TextInput
              label={t("partner.maxAge")}
              name="ageMax"
              type="number"
              min="18"
              max="80"
              value={
                form.ageMax
              }
              onChange={(event) =>
                updateField(
                  "ageMax",
                  event.target
                    .value
                )
              }
              error={
                errors.ageMax
              }
            />
          </div>
        </section>

        {/* Marital Status */}
        <section>
          <h2 className="mb-4 text-xl">
            {t("partner.maritalStatus")}
          </h2>

          <MultiSelectDropdown
            placeholder={t("partner.selectMaritalStatus")}
            options={
              getPreferredMaritalStatusOptions(gender)
            }
            value={
              form.maritalStatus
            }
            onChange={(value) =>
              updateField(
                "maritalStatus",
                value
              )
            }
          />
        </section>

        {apiError ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {apiError}
          </p>
        ) : null}
      </div>
    </OnboardingShell>
  );
};

export default PartnerPreferenceForm;
