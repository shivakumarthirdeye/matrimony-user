import { useEffect, useMemo, useState } from "react";
import { Lock } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import Button from "../../../components/ui/Button";
import ChipGroup from "../../../components/ui/ChipGroup";
import MultiSelectDropdown from "../../../components/ui/MultiSelectDropdown";
import SelectInput from "../../../components/ui/SelectInput";
import SearchableSelect from "../../../components/ui/SearchableSelect";
import TextInput from "../../../components/ui/TextInput";
import EditSection from "../components/EditSection";
import ProfileShell from "../components/ProfileShell";
import { getCommunityOptions, updateUserProfile } from "../profileService";
import GalleryPhotoRow from "../../../components/profile/GalleryPhotoRow";
import {
  dietOptions,
  educationOptions,
  employmentTypeOptions,
  habitOptions,
  hobbyGroups,
  indianStateOptions,
  maritalStatusOptions,
  getPreferredMaritalStatusOptions,
  nakshatraOptions,
  professionOptions,
  rashiOptions,
  residentOptions,
  annualIncomeSlabOptions,
} from "../../../onboarding/onboardingOptions";
import { getDistrictOptionsForStates } from "../../../onboarding/districtsByState";
import {
  HOBBY_GROUP_LIMIT,
  addedChip,
  countInGroup,
  hobbyLimitMessage,
  initialOthersGroups,
} from "../../../utils/hobbySelection";

const genderOptions = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

// Matches FormField's label styling exactly, for the handful of custom
// (non-TextInput/SelectInput) fields on this screen that can't use its
// `label` prop directly, so every field label on the page looks the same.
const fieldLabelClassName = "mb-1 block text-xs font-semibold text-gray-900 sm:mb-2 sm:text-base";

// Field-level edit limits for the self-serve Edit Profile screen (must match
// LIMITED_FIELD_LIMITS in matrimony-server/src/modules/user/user.service.js).
// Groups with a limit > 1 (employment/lifestyle/hobbiesAndInterests) are
// gated as a whole section further down, not through this per-field config.
const LIMITED_FIELD_LIMITS = {
  height: 1,
  weight: 1,
  rashi: 1,
  nakshatra: 1,
  address: 1,
  employment: 3,
  lifestyle: 5,
  hobbiesAndInterests: 5,
};

const getEditsUsed = (editLocks, key) => {
  const state = editLocks?.[key];
  if (!state) return 0;
  if (typeof state.editsUsed === "number") return state.editsUsed;
  return state.locked ? 1 : 0;
};

const getRemainingEdits = (editLocks, key) => LIMITED_FIELD_LIMITS[key] - getEditsUsed(editLocks, key);

const isGroupLocked = (editLocks, changeRequests, unlockedForEdit, key) => {
  const isPending = (changeRequests || []).some((cr) => cr.field === key && cr.status === "PENDING");
  if (isPending) return true;
  if (unlockedForEdit?.has(key)) return false;
  return getRemainingEdits(editLocks, key) <= 0;
};

const fieldGroups = {
  basic: [
    { label: "First Name", key: "firstName", disabled: true },
    { label: "Last Name", key: "lastName", disabled: true },
    { label: "Gender", key: "gender", type: "select", options: genderOptions, disabled: true },
    { label: "Profile Type", key: "profileType", disabled: true },
    { label: "Date of Birth", key: "dateOfBirth", type: "date", disabled: true },
    { label: "Weight", key: "weight", type: "number", maxLength: 3, suffix: "kg", lockedWhenFilled: true, required: true },
    { label: "Height Feet", key: "heightFeet", type: "number", maxLength: 1, suffix: "ft", lockedWhenFilled: true, lockKey: "height", required: true },
    { label: "Height Inches", key: "heightInches", type: "number", maxLength: 2, suffix: "in", lockedWhenFilled: true, lockKey: "height", required: true },
    { label: "Marital Status", key: "maritalStatus", type: "select", options: maritalStatusOptions, disabled: true },
    { label: "Rashi", key: "rashi", type: "select", options: rashiOptions, lockedWhenFilled: true, required: true },
    { label: "Nakshatra", key: "nakshatra", type: "select", options: nakshatraOptions, lockedWhenFilled: true, required: true },
  ],
    community: [
    { label: "Sub-Caste", key: "subCaste", disabled: true },
    { label: "Religion", key: "religion", disabled: true },
  ],
    contact: [
    { label: "Mobile Number", key: "mobile", disabled: true },
    { label: "Email ID", key: "email", disabled: true },
  ],
  professional: [
    { label: "Company Type", key: "companyType", type: "select", options: employmentTypeOptions, required: true },
  ],
  education: [
    {
      label: "Highest Qualification",
      key: "highestQualification",
      type: "select",
      options: educationOptions,
      disabled: true,
    },
    { label: "University / College", key: "university", disabled: true },
  ],
  family: [
    { label: "Father Name", key: "fatherName", disabled: true },
    { label: "Father Occupation", key: "fatherOccupation", disabled: true },
    { label: "Mother Name", key: "motherName", disabled: true },
    { label: "Mother Occupation", key: "motherOccupation", disabled: true },
    { label: "Family Type", key: "familyType", type: "select", options: [{ value: "JOINT", label: "Joint" }, { value: "NUCLEAR", label: "Nuclear" }], disabled: true },
  ],
};

const hasValue = (value) => String(value ?? "").trim() !== "";

const optionNodes = (options, placeholder = "Select", currentValue = "") => {
  const hasCurrentValue = currentValue
    ? options.some((option) => String(option.value) === String(currentValue))
    : true;

  return (
    <>
      <option value="">{placeholder}</option>
      {!hasCurrentValue ? <option value={currentValue}>{currentValue}</option> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </>
  );
};

const Fields = ({ fields, form, setField, errors, editLocks, changeRequests, unlockedForEdit, onRequestChange }) =>
  fields.map((field) => {
    const lockKey = field.lockKey || field.key;
    const isLockable = Boolean(field.lockedWhenFilled);
    const hasLock = isLockable && Boolean(editLocks?.[lockKey]?.locked);
    const isPending =
      isLockable && (changeRequests || []).some((cr) => cr.field === lockKey && cr.status === "PENDING");
    const isUnlockedForEdit = unlockedForEdit?.has(lockKey);
    const locked = Boolean(field.disabled) || (hasLock && !isUnlockedForEdit) || isPending;

    return (
      <ProfileField
        key={field.key}
        field={field}
        value={form[field.key]}
        error={errors[field.key]}
        locked={locked}
        pending={isPending}
        onRequestChange={() => onRequestChange?.(lockKey)}
        onChange={(value) => setField(field.key, value)}
      />
    );
  });

const EXPERIENCE_PRESETS = [
  { value: "0-1", label: "Less than 1 year", years: 0, months: 6 },
  { value: "1-2", label: "1 - 2 years", years: 1, months: 6 },
  { value: "2-5", label: "2 - 5 years", years: 3, months: 6 },
  { value: "5-10", label: "5 - 10 years", years: 7, months: 6 },
  { value: "10-15", label: "10 - 15 years", years: 12, months: 6 },
  { value: "15-20", label: "15 - 20 years", years: 17, months: 6 },
  { value: "20+", label: "More than 20 years", years: 22, months: 0 },
];

const ExperienceField = ({ years, months, isCustom, errors, onChangeYears, onChangeMonths, onToggleCustom }) => (
  <div>
    <span className={fieldLabelClassName}>
      Total Experience
      <RequiredMark />
    </span>
    {isCustom ? (
      <>
        <div className="grid grid-cols-2 gap-5">
          <TextInput
            numericOnly
            maxLength={2}
            placeholder="Years"
            suffix="yrs"
            value={years}
            error={errors.totalExperienceYears}
            onChange={(event) => {
              const raw = event.target.value.replace(/\D/g, "");
              const capped = raw && Number(raw) > 50 ? "50" : raw;
              onChangeYears(capped);
            }}
          />
          <TextInput
            numericOnly
            maxLength={2}
            placeholder="Months"
            suffix="mo"
            value={months}
            error={errors.totalExperienceMonths}
            onChange={(event) => {
              const raw = event.target.value.replace(/\D/g, "");
              const capped = raw && Number(raw) > 11 ? "11" : raw;
              onChangeMonths(capped);
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            onToggleCustom(false);
            onChangeYears("");
            onChangeMonths("");
          }}
          className="mt-2 cursor-pointer text-xs font-medium text-[#dc003d] underline"
        >
          Choose from list instead
        </button>
      </>
    ) : (
      <SelectInput
        value={
          EXPERIENCE_PRESETS.find((p) => String(p.years) === String(years) && String(p.months) === String(months))
            ?.value || ""
        }
        onChange={(event) => {
          if (event.target.value === "__other__") {
            onToggleCustom(true);
            onChangeYears("");
            onChangeMonths("");
            return;
          }
          const preset = EXPERIENCE_PRESETS.find((p) => p.value === event.target.value);
          if (preset) {
            onChangeYears(String(preset.years));
            onChangeMonths(String(preset.months));
          }
        }}
      >
        <option value="">Select experience</option>
        {EXPERIENCE_PRESETS.map((preset) => (
          <option key={preset.value} value={preset.value}>
            {preset.label}
          </option>
        ))}
        <option value="__other__">Other (enter exact years/months)</option>
      </SelectInput>
    )}
  </div>
);

const SIBLING_PRESETS = ["0", "1", "2", "3", "4"];
const SIBLING_LABELS = { "0": "None", "1": "One", "2": "Two", "3": "Three", "4": "Four" };

const SiblingCountField = ({ label, value, onChange, familyType }) => {
  const isPreset = SIBLING_PRESETS.includes(String(value)) || !value;
  const [isCustom, setIsCustom] = useState(!isPreset);
  const maxAllowed = familyType === "JOINT" ? 20 : 10;

  return (
    <div>
      <span className={fieldLabelClassName}>{label}</span>
      {isCustom ? (
        <>
          <TextInput
            numericOnly
            maxLength={2}
            placeholder="Enter number"
            value={value || ""}
            onChange={(event) => {
              const raw = event.target.value.replace(/\D/g, "");
              const capped = raw && Number(raw) > maxAllowed ? String(maxAllowed) : raw;
              onChange(capped);
            }}
          />
          <p className="mt-1 text-xs text-gray-400">
            Max {maxAllowed} for a {familyType === "JOINT" ? "joint" : "nuclear"} family
          </p>
        </>
      ) : (
        <SelectInput
          value={value || ""}
          onChange={(event) => {
            if (event.target.value === "__other__") {
              setIsCustom(true);
              onChange("");
              return;
            }
            onChange(event.target.value);
          }}
        >
          <option value="">Select</option>
          {SIBLING_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {SIBLING_LABELS[preset]}
            </option>
          ))}
          <option value="__other__">Other</option>
        </SelectInput>
      )}
    </div>
  );
};

// Caste is fully locked on the self-serve Edit Profile screen (not in the
// client's list of editable fields) -- displayed only, no edit or request
// path, unlike the related but separately-editable Sub-Caste field above.
const CasteField = ({ form, communityOptions }) => {
  const displayValue = form.isCustomCaste
    ? form.customCasteName
    : communityOptions.castes.find((c) => c._id === form.caste)?.casteName || form.caste;

  return (
    <TextInput
      label={<LockedFieldLabel>Caste</LockedFieldLabel>}
      value={displayValue || ""}
      disabled
      className={lockedFieldClassName}
    />
  );
};

// Each hobby group has its own "Others" chip, but they all share the
// literal string "Others" in the saved hobbies list -- previously that
// meant toggling any one of them lit up all three, since they were
// indistinguishable. Tracked here separately, per group, so each toggles
// independently; the saved list still only ever contains plain "Others"
// (once, if any group has it active), so the saved data shape is
// completely unchanged.
const HobbiesEditor = ({ hobbies, onChange }) => {
  const [othersActiveGroups, setOthersActiveGroups] = useState(() =>
    initialOthersGroups(hobbies)
  );
  // Max 3 picks per section; shown under the section that hit the limit.
  const [limitNotice, setLimitNotice] = useState(null);

  return (
    <>
      {hobbyGroups.map((group) => {
        const groupOptions = group.options.map((option) => ({
          value: option,
          label: option,
        }));
        const nonOthersSelected = hobbies.filter((item) => item !== "Others");
        const groupValue = othersActiveGroups.has(group.title)
          ? [...nonOthersSelected, "Others"]
          : nonOthersSelected;

        return (
          <section key={group.title}>
            <h3 className="mb-3 text-sm font-semibold text-gray-700">
              {group.title}
            </h3>

            <ChipGroup
              options={groupOptions}
              value={groupValue}
              onChange={(nextValue) => {
                if (
                  addedChip(groupValue, nextValue) &&
                  countInGroup(hobbies, othersActiveGroups, group) >= HOBBY_GROUP_LIMIT
                ) {
                  setLimitNotice({ group: group.title, text: hobbyLimitMessage(group.title) });
                  return;
                }
                setLimitNotice(null);

                const wasOthersActive = groupValue.includes("Others");
                const isOthersActiveNow = nextValue.includes("Others");
                const plain = nextValue.filter((item) => item !== "Others");

                if (wasOthersActive === isOthersActiveNow) {
                  // A normal chip was toggled -- keep "Others" presence
                  // exactly as it currently is in the saved data.
                  const currentHasOthers = hobbies.includes("Others");
                  onChange(currentHasOthers ? [...plain, "Others"] : plain);
                  return;
                }

                // This group's Others chip was toggled.
                const nextGroups = new Set(othersActiveGroups);
                if (isOthersActiveNow) nextGroups.add(group.title);
                else nextGroups.delete(group.title);
                setOthersActiveGroups(nextGroups);

                onChange(nextGroups.size > 0 ? [...plain, "Others"] : plain);
              }}
            />
            {limitNotice?.group === group.title ? (
              <p className="mt-2 text-sm font-medium text-red-600" role="alert">
                {limitNotice.text}
              </p>
            ) : null}
          </section>
        );
      })}
    </>
  );
};

const EditProfile = ({ profile }) => {
    const [form, setForm] = useState(profile.edit);
  const [currentProfile, setCurrentProfile] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [communityOptions, setCommunityOptions] = useState({ castes: [], religions: [] });
  const [unlockedForEdit, setUnlockedForEdit] = useState(() => new Set());
  const editLocks = profile.editLocks || {};
  const changeRequests = profile.changeRequests || [];

  const handleRequestChange = (fieldKey) => {
    setUnlockedForEdit((prev) => {
      const next = new Set(prev);
      next.add(fieldKey);
      return next;
    });
  };
  const navigate = useNavigate();
  const { refreshProfile } = useOutletContext();

  useEffect(() => {
    let ignore = false;
    getCommunityOptions()
      .then((options) => {
        if (!ignore) setCommunityOptions(options);
      })
      .catch(() => {
        if (!ignore) setError("Unable to load religion and caste options.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  const preferredCasteOptions = useMemo(
    () =>
      communityOptions.castes
        .map((caste) => ({ value: caste._id, label: caste.casteName })),
    [communityOptions.castes],
  );

  const preferredSubCasteOptions = useMemo(
    () =>
      [
        ...new Set(
          communityOptions.castes
            .filter((caste) => form.preferredCasteIds.includes(caste._id))
            .flatMap((caste) => caste.subCastes || []),
        ),
      ].map((item) => ({ value: item, label: item })),
    [communityOptions.castes, form.preferredCasteIds],
  );

  const communityFields = useMemo(
    () => [
      {
        label: "Religion",
        key: "religion",
        type: "select",
        options: communityOptions.religions.map((religion) => ({ value: religion, label: religion })),
        disabled: true,
      },
      {
        label: "Sub-Caste",
        key: "subCaste",
        type: "select",
        options: (communityOptions.castes.find((c) => c._id === form.caste)?.subCastes || []).map(
          (subCaste) => ({ value: subCaste, label: subCaste }),
        ),
        disabled: true,
      },
    ],
    [communityOptions.religions, communityOptions.castes, form.caste],
  );

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setError("");
  };

  const setPreferredCastes = (casteIds) => {
    const selected = communityOptions.castes.filter((caste) => casteIds.includes(caste._id));
    const allowedSubs = selected.flatMap((caste) => caste.subCastes || []);
    setForm((prev) => ({
      ...prev,
      preferredCasteIds: casteIds,
      preferredSubCasteValues: prev.preferredSubCasteValues.filter((item) =>
        allowedSubs.includes(item),
      ),
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validateProfileForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      setError("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const nextProfile = await updateUserProfile(form);
      setCurrentProfile(nextProfile);
      await refreshProfile?.();
      navigate("/profile", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to update profile");
    } finally {
      setSaving(false);
    }
  };


  return (
    <ProfileShell
      title="Edit Profile"
      subtitle="Manage your personal, family, and partner preference details"
    >
      <form onSubmit={submit} className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="grid gap-8 md:grid-cols-[190px_1fr]">
            <div>
              <span className="inline-flex items-center gap-2">
                <h2 className="text-xl font-bold text-gray-950">Profile Photo</h2>
                <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </span>
              <img
                src={currentProfile.photo}
                alt={currentProfile.name}
                className="mt-3 h-44 w-44 object-cover"
              />
              <div className="relative mt-3">
                <p className="text-justify text-xs italic leading-4 text-gray-950">
                  <span className="font-bold text-[#d9043d]">*</span> Profile and gallery photos cannot be changed from here. Please contact support if you need to update them.
                </p>
              </div>

              <GalleryPhotoRow
                photos={currentProfile.galleryPhotos || []}
                readOnly
                title="Gallery Photos"
              />
            </div>

            <label>
              <span className={fieldLabelClassName}>
                About Me / Bio
              </span>
              <div className="relative">
                <textarea
                  value={form.about}
                  onChange={(event) => setField("about", event.target.value)}
                  placeholder="Tell us about yourself..."
                  maxLength={2000}
                  className={`h-52 w-full resize-none rounded-lg border p-4 pb-7 text-sm outline-none focus:border-[#d9043d] focus:ring-2 focus:ring-[#d9043d]/10 ${
                    errors.about ? "border-red-500" : "border-gray-200"
                  }`}
                />
                <span className="pointer-events-none absolute bottom-2 right-3 text-xs font-medium text-gray-400">
                  {(form.about || "").length}/2000
                </span>
              </div>
              {errors.about ? <p className="mt-1 text-xs font-medium text-red-600">{errors.about}</p> : null}
            </label>
          </div>
        </section>

                <EditSection title="Basic Details">
          <Fields
            fields={fieldGroups.basic}
            form={form}
            setField={setField}
            errors={errors}
            editLocks={editLocks}
            changeRequests={changeRequests}
            unlockedForEdit={unlockedForEdit}
            onRequestChange={handleRequestChange}
          />
        </EditSection>

        <EditSection title="Community Details" note="Changing caste details requires profile review.">
          <CasteField form={form} communityOptions={communityOptions} />
                    <Fields
            fields={communityFields}
            form={form}
            setField={setField}
            errors={errors}
            editLocks={editLocks}
            changeRequests={changeRequests}
            unlockedForEdit={unlockedForEdit}
            onRequestChange={handleRequestChange}
          />
        </EditSection>

        <EditSection title="Contact Details" note="Mobile and email changes require OTP verification.">
          <Fields fields={fieldGroups.contact} form={form} setField={setField} errors={errors} />
          <div className="md:col-span-2">
            <GroupLockNotice
              groupKey="address"
              label="address"
              editLocks={editLocks}
              changeRequests={changeRequests}
              unlockedForEdit={unlockedForEdit}
              onRequestChange={handleRequestChange}
            />
          </div>
          <fieldset
            disabled={isGroupLocked(editLocks, changeRequests, unlockedForEdit, "address")}
            className="contents"
          >
            <AddressEditor form={form} setField={setField} errors={errors} />
          </fieldset>
        </EditSection>

        <EditSection title="Professional Details">
          <div className="md:col-span-2">
            <GroupLockNotice
              groupKey="employment"
              label="employment details"
              editLocks={editLocks}
              changeRequests={changeRequests}
              unlockedForEdit={unlockedForEdit}
              onRequestChange={handleRequestChange}
            />
          </div>
          <fieldset
            disabled={isGroupLocked(editLocks, changeRequests, unlockedForEdit, "employment")}
            className="contents"
          >
          <Fields fields={fieldGroups.professional} form={form} setField={setField} errors={errors} />

          {(() => {
            const isBusiness = form.companyType === "BUSINESS";
            const isGovernmentEmployment =
              form.companyType === "GOVERNMENT" || form.companyType === "SEMI_GOVERNMENT";
            const isManualDesignation = isGovernmentEmployment || isBusiness;
            const isJob =
              form.companyType === "PRIVATE" ||
              form.companyType === "GOVERNMENT" ||
              form.companyType === "SEMI_GOVERNMENT";

            return (
              <>
                {(isJob || isBusiness) ? (
                  isManualDesignation ? (
                    <TextInput
                      label={
                        <>
                          {isGovernmentEmployment ? "Name of the department" : "You work as"}
                          <RequiredMark />
                        </>
                      }
                      value={form.profession || ""}
                      placeholder={isGovernmentEmployment ? "Enter your department." : "Enter your designation"}
                      error={errors.profession}
                      onChange={(event) => setField("profession", event.target.value)}
                    />
                  ) : (
                    <SelectInput
                      label={<>You work as<RequiredMark /></>}
                      value={form.profession || ""}
                      error={errors.profession}
                      onChange={(event) => setField("profession", event.target.value)}
                    >
                      {optionNodes(professionOptions, "Select your designation", form.profession)}
                    </SelectInput>
                  )
                ) : null}

                {isJob ? (
                  <TextInput
                    label={<>{isGovernmentEmployment ? "Work as" : "You work with"}<RequiredMark /></>}
                    placeholder={isGovernmentEmployment ? "Designation" : undefined}
                    value={form.companyName || ""}
                    error={errors.companyName}
                    onChange={(event) => setField("companyName", event.target.value)}
                  />
                ) : null}

                {isBusiness ? (
                  <>
                    <TextInput
                      label={<>Firm Name<RequiredMark /></>}
                      value={form.companyName || ""}
                      error={errors.companyName}
                      onChange={(event) => setField("companyName", event.target.value)}
                    />
                    <TextInput
                      label="Type of Business"
                      value={form.typeOfBusiness || ""}
                      placeholder="Enter type of business"
                      onChange={(event) => setField("typeOfBusiness", event.target.value)}
                    />
                  </>
                ) : null}

                {(isJob || isBusiness) ? (
                  <TextInput
                    label={
                      <>
                        {isBusiness ? "Firm Location" : isGovernmentEmployment ? "Work location" : "Company Location"}
                        <RequiredMark />
                      </>
                    }
                    value={form.workLocation || ""}
                    error={errors.workLocation}
                    onChange={(event) => setField("workLocation", event.target.value)}
                  />
                ) : null}

                <div>
                  <span className={fieldLabelClassName}>
                    Add your Annual Income Details
                  </span>
                  {form.isCustomIncome ? (
                    <>
                      <TextInput
                        numericOnly
                        maxLength={10}
                        placeholder="Enter annual income"
                        value={form.annualIncome}
                        error={errors.annualIncome}
                        onChange={(event) => setField("annualIncome", event.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setField("isCustomIncome", false);
                          setField("annualIncome", "");
                        }}
                        className="mt-2 cursor-pointer text-xs font-medium text-[#dc003d] underline"
                      >
                        Choose from list instead
                      </button>
                    </>
                  ) : (
                    <SelectInput
                      value={form.annualIncome || ""}
                      error={errors.annualIncome}
                      onChange={(event) => {
                        if (event.target.value === "__other__") {
                          setField("isCustomIncome", true);
                          setField("annualIncome", "");
                          return;
                        }
                        setField("annualIncome", event.target.value);
                      }}
                    >
                      <option value="">Select Income Slab</option>
                      {annualIncomeSlabOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                      <option value="__other__">Write your own</option>
                    </SelectInput>
                  )}
                </div>

                {isJob ? (
                  <ExperienceField
                    years={form.totalExperienceYears}
                    months={form.totalExperienceMonths}
                    isCustom={form.isCustomExperience}
                    errors={errors}
                    onChangeYears={(value) => setField("totalExperienceYears", value)}
                    onChangeMonths={(value) => setField("totalExperienceMonths", value)}
                    onToggleCustom={(next) => setField("isCustomExperience", next)}
                  />
                ) : null}

                {isGovernmentEmployment ? (
                  <SelectInput
                    label={<>Job Type<RequiredMark /></>}
                    value={form.jobType || ""}
                    error={errors.jobType}
                    onChange={(event) => setField("jobType", event.target.value)}
                  >
                    {optionNodes(
                      [
                        { value: "PERMANENT", label: "Permanent" },
                        { value: "CONTRACTOR", label: "Contractor" },
                      ],
                      "Select job type",
                      form.jobType,
                    )}
                  </SelectInput>
                ) : null}

                {isJob ? (
                  <TextInput
                    label="LinkedIn Link"
                    type="url"
                    placeholder="https://linkedin.com/in/your-name"
                    value={form.linkedin || ""}
                    onChange={(event) => setField("linkedin", event.target.value)}
                  />
                ) : null}
              </>
            );
          })()}
          </fieldset>
        </EditSection>

                <EditSection title="Education Details">
          <Fields
            fields={fieldGroups.education}
            form={form}
            setField={setField}
            errors={errors}
            editLocks={editLocks}
            changeRequests={changeRequests}
            unlockedForEdit={unlockedForEdit}
            onRequestChange={handleRequestChange}
          />
        </EditSection>

        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-bold text-gray-950">Lifestyle & Health</h2>
          <GroupLockNotice
            groupKey="lifestyle"
            label="lifestyle & health"
            editLocks={editLocks}
            changeRequests={changeRequests}
            unlockedForEdit={unlockedForEdit}
            onRequestChange={handleRequestChange}
          />
          <fieldset
            disabled={isGroupLocked(editLocks, changeRequests, unlockedForEdit, "lifestyle")}
            className="contents"
          >
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <ProfileSelect
              label="Diet"
              value={form.diet}
              onChange={(value) => setField("diet", value)}
              options={dietOptions}
            />
            <ProfileSelect
              label={<>{"Smoking"}<RequiredMark /></>}
              value={form.smoking}
              onChange={(value) => setField("smoking", value)}
              options={habitOptions}
            />
            <ProfileSelect
              label={<>{"Drinking"}<RequiredMark /></>}
              value={form.drinking}
              onChange={(value) => setField("drinking", value)}
              options={habitOptions}
            />
            </div>
          <div className="mt-5">
            <SelectInput
              label="Is there any ongoing health condition you would like us to be aware of?"
              value={form.healthCondition || ""}
              onChange={(event) => {
                setField("healthCondition", event.target.value);
                if (event.target.value === "NO") setField("healthConditionDetails", "");
              }}
            >
              <option value="">Select yes or no</option>
              <option value="NO">No</option>
              <option value="YES">Yes</option>
            </SelectInput>
          </div>
          {form.healthCondition === "YES" ? (
            <label className="mt-5 block">
              <span className={fieldLabelClassName}>
                Please share a brief note, only what you are comfortable sharing.
              </span>
              <textarea
                value={form.healthConditionDetails}
                maxLength={500}
                onChange={(event) => setField("healthConditionDetails", event.target.value)}
                placeholder="Briefly describe the condition or any relevant support needs"
                className={`h-28 w-full resize-none rounded-lg border p-4 text-sm outline-none focus:border-[#d9043d] focus:ring-2 focus:ring-[#d9043d]/10 ${
                  errors.healthConditionDetails ? "border-red-500" : "border-gray-200"
                }`}
              />
              {errors.healthConditionDetails ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.healthConditionDetails}
                </p>
              ) : null}
            </label>
          ) : null}
          </fieldset>
        </section>

        <EditSection title="Family Details">
          <fieldset disabled className="contents">
            <Fields fields={fieldGroups.family} form={form} setField={setField} errors={errors} />
            <SiblingCountField
              label="Brother"
              value={form.brother}
              onChange={(value) => setField("brother", value)}
              familyType={form.familyType}
            />
            <SiblingCountField
              label="Sister"
              value={form.sister}
              onChange={(value) => setField("sister", value)}
              familyType={form.familyType}
            />
          </fieldset>
        </EditSection>

        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-bold text-gray-950">Hobbies & Interests</h2>
          <GroupLockNotice
            groupKey="hobbiesAndInterests"
            label="hobbies & interests"
            editLocks={editLocks}
            changeRequests={changeRequests}
            unlockedForEdit={unlockedForEdit}
            onRequestChange={handleRequestChange}
          />
          <fieldset
            disabled={isGroupLocked(editLocks, changeRequests, unlockedForEdit, "hobbiesAndInterests")}
            className="contents"
          >
          <div className="mt-4 space-y-6">
            <HobbiesEditor
              hobbies={form.selectedHobbies || []}
              onChange={(value) => setField("selectedHobbies", value)}
            />
          </div>
          </fieldset>
        </section>

        <EditSection title="Partner Preferences">
          <div className="md:col-span-2">
            <span className={fieldLabelClassName}>Preferred Age</span>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <select
                value={form.preferredAgeMin || ""}
                onChange={(event) => {
                  const value = event.target.value;
                  setField("preferredAgeMin", value);
                  if (form.preferredAgeMax && Number(form.preferredAgeMax) < Number(value)) {
                    setField("preferredAgeMax", "");
                  }
                }}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-base text-gray-800 outline-none transition focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15"
              >
                <option value="">From</option>
                {Array.from({ length: 90 - 18 + 1 }, (_, i) => 18 + i).map((age) => (
                  <option key={age} value={age}>
                    {age} years
                  </option>
                ))}
              </select>

              <span className="text-sm font-semibold text-gray-500">To</span>

              <select
                value={form.preferredAgeMax || ""}
                onChange={(event) => setField("preferredAgeMax", event.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-base text-gray-800 outline-none transition focus:border-[#dc003d] focus:ring-2 focus:ring-[#dc003d]/15"
              >
                <option value="">To</option>
                {Array.from({ length: 90 - 18 + 1 }, (_, i) => 18 + i)
                  .filter((age) => !form.preferredAgeMin || age >= Number(form.preferredAgeMin))
                  .map((age) => (
                    <option key={age} value={age}>
                      {age} years
                    </option>
                  ))}
              </select>
            </div>
            {(errors.preferredAgeMin || errors.preferredAgeMax) && (
              <p className="mt-2 text-xs text-red-500">
                {errors.preferredAgeMin || errors.preferredAgeMax}
              </p>
            )}
          </div>

          <div className="md:col-span-2 grid gap-5 md:grid-cols-3">
            <MultiSelectDropdown
              searchable
              searchPlaceholder="Search caste..."
              label="Preferred Caste"
              placeholder="Select preferred caste"
              options={preferredCasteOptions}
              value={form.preferredCasteIds}
              onChange={setPreferredCastes}
            />
            <MultiSelectDropdown
              label="Preferred Sub Caste"
              placeholder="Select preferred sub caste"
              options={preferredSubCasteOptions}
              value={form.preferredSubCasteValues}
              onChange={(value) => setField("preferredSubCasteValues", value)}
            />
          </div>

          <div className="md:col-span-2 grid gap-5 md:grid-cols-2">
            <MultiSelectDropdown
              searchable
              searchPlaceholder="Search education..."
              label="Preferred Education"
              placeholder="Select preferred education"
              options={educationOptions}
              value={form.preferredEducationValues}
              onChange={(value) => setField("preferredEducationValues", value)}
            />
            <MultiSelectDropdown
              label="Preferred Marital Status"
              placeholder="Select preferred marital status"
              options={getPreferredMaritalStatusOptions(form.gender)}
              value={form.preferredMaritalStatusValues}
              onChange={(value) => setField("preferredMaritalStatusValues", value)}
            />
            <MultiSelectDropdown
              label="Preferred Resident"
              placeholder="Select preferred resident"
              options={residentOptions}
              value={form.preferredResidentValues}
              onChange={(value) => setField("preferredResidentValues", value)}
            />
          </div>
        </EditSection>

        {error ? (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error}
          </p>
        ) : null}

        <Button type="submit" fullWidth className="rounded-md" loading={saving}>
          Update Profile
        </Button>
      </form>
    </ProfileShell>
  );
};

export default EditProfile;

const ProfileSelect = ({ label, value, onChange, options }) => (
  <SelectInput label={label} value={value || ""} onChange={(event) => onChange(event.target.value)}>
    {optionNodes(options, "Select", value)}
  </SelectInput>
);

const lockedFieldClassName =
  "!h-14 !rounded-xl !border-[#dfe3ea] !bg-[#f3f4f7] !px-4 !text-base !font-medium !text-slate-500 disabled:!cursor-not-allowed disabled:!bg-[#f3f4f7] disabled:!text-slate-500 disabled:!opacity-100";

const LockedFieldLabel = ({ children }) => (
  <span className="inline-flex items-center gap-2 text-base font-semibold text-slate-700">
    {children}
    <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
  </span>
);

const RequestChangeButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="cursor-pointer text-xs font-semibold text-[#dc003d] underline"
  >
    Request Change
  </button>
);

const PendingApprovalBadge = () => (
  <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
    Pending Approval
  </span>
);

const Tier1Label = ({ label, showAction, pending, onRequestChange }) => (
  <span className="flex w-full items-center justify-between gap-2">
    <LockedFieldLabel>{label}</LockedFieldLabel>
    {showAction ? (
      pending ? <PendingApprovalBadge /> : <RequestChangeButton onClick={onRequestChange} />
    ) : null}
  </span>
);

// Banner shown above a multi-field group (employment / lifestyle / hobbies)
// that shares one edit-limit counter across all of its fields. While edits
// remain it just shows a small reminder; once exhausted it replaces that
// reminder with the same "Request Change" action used by single-field Tier 1
// labels, and the group's fields render inside a disabled <fieldset>.
const GroupLockNotice = ({ groupKey, label, editLocks, changeRequests, unlockedForEdit, onRequestChange }) => {
  const limit = LIMITED_FIELD_LIMITS[groupKey];
  const remaining = getRemainingEdits(editLocks, groupKey);
  const isPending = (changeRequests || []).some((cr) => cr.field === groupKey && cr.status === "PENDING");
  const isRevealed = unlockedForEdit?.has(groupKey);
  const isLocked = remaining <= 0 && !isRevealed && !isPending;

  if (isPending) {
    return (
      <div className="mb-4">
        <PendingApprovalBadge />
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 px-4 py-3">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800">
          <Lock className="h-4 w-4" aria-hidden="true" />
          You've used all your free edits for {label}.
        </span>
        <RequestChangeButton onClick={() => onRequestChange?.(groupKey)} />
      </div>
    );
  }

  if (remaining < limit) {
    return (
      <p className="mb-3 text-xs font-medium text-amber-600">
        You can edit {label} {remaining} more time{remaining === 1 ? "" : "s"} before admin approval is required.
      </p>
    );
  }

  return null;
};

// Red * for the fields the client marked mandatory. A locked field keeps its
// own label (with the "request change" action), so the mark is added only
// where the user can actually type.
const RequiredMark = () => <span className="text-[#dc003d]"> *</span>;

const ProfileField = ({ field, value, onChange, locked, pending, onRequestChange, error }) => {
  const label = locked ? (
    field.lockedWhenFilled ? (
      <Tier1Label
        label={field.label}
        showAction
        pending={pending}
        onRequestChange={onRequestChange}
      />
    ) : (
      <LockedFieldLabel>{field.label}</LockedFieldLabel>
    )
  ) : field.required ? (
    <>
      {field.label}
      <RequiredMark />
    </>
  ) : (
    field.label
  );
  const lockedClassName = locked ? lockedFieldClassName : "";

  if (field.type === "select") {
    return (
      <SelectInput
        label={label}
        value={value || ""}
        disabled={locked}
        error={error}
        className={lockedClassName}
        onChange={(event) => onChange(event.target.value)}
      >
        {optionNodes(field.options, `Select ${field.label.toLowerCase()}`, value)}
      </SelectInput>
    );
  }

  return (
    <TextInput
      label={label}
      value={value || ""}
      type={field.type === "date" ? "date" : field.type === "url" ? "url" : "text"}
      numericOnly={field.type === "number"}
      maxLength={field.maxLength}
      suffix={field.suffix}
      disabled={locked}
      error={error}
      className={lockedClassName}
      onChange={(event) => onChange(event.target.value)}
    />
  );
};

const validateProfileForm = (form) => {
  const errors = {};

  // The same fields the client marked mandatory during sign-up. A field is
  // only checked when it is actually part of this form, so nothing a user
  // cannot edit here can block them.
  const requireValue = (key, message) => {
    if (String(form[key] ?? "").trim() === "") errors[key] = message;
  };

  // Marital status, religion, education, and family details are fully
  // locked on this screen (not in the client's list of editable fields),
  // so they can never be fixed by the user here and are not validated.
  requireValue("heightFeet", "Height is required");
  requireValue("heightInches", "Height is required");
  requireValue("weight", "Weight is required");
  requireValue("smoking", "Smoking is required");
  requireValue("drinking", "Drinking is required");
  requireValue("healthCondition", "Please select yes or no");
  requireValue("rashi", "Rashi is required");
  requireValue("nakshatra", "Nakshatra is required");
  requireValue("about", "Please tell us about yourself");
  requireValue("companyType", "Employment type is required");
  requireValue("annualIncome", "Annual income is required");

  const isBusiness = form.companyType === "BUSINESS";
  const isGovernmentEmployment =
    form.companyType === "GOVERNMENT" || form.companyType === "SEMI_GOVERNMENT";
  const isJob =
    form.companyType === "PRIVATE" ||
    form.companyType === "GOVERNMENT" ||
    form.companyType === "SEMI_GOVERNMENT";

  if (isJob || isBusiness) {
    requireValue("profession", "This field is required");
    requireValue("companyName", isBusiness ? "Firm name is required" : "Company name is required");
    // Bound field is "workLocation" (labeled Company/Firm/Work Location
    // depending on employment type) -- this used to check a "companyLocation"
    // key that never existed on the form, so it always flagged an error here
    // and silently blocked saving for every PRIVATE/GOVERNMENT/SEMI_GOVERNMENT/
    // BUSINESS profile, regardless of whether the field was actually filled in.
    requireValue(
      "workLocation",
      isBusiness ? "Firm location is required" : isGovernmentEmployment ? "Work location is required" : "Company location is required",
    );
  }

  if (isGovernmentEmployment) {
    requireValue("jobType", "Job type is required");
  }

  if (isJob) {
    if (
      String(form.totalExperienceYears ?? "").trim() === "" &&
      String(form.totalExperienceMonths ?? "").trim() === ""
    ) {
      errors.totalExperienceYears = "Experience is required";
    }
  }

  // Address: state and district in India, country when NRI.
  const checkAddress = (prefix) => {
    const field = (name) => `${prefix}${name}`;

    if (String(form[field("AddressLine1")] ?? "").trim() === "") {
      errors[field("AddressLine1")] = "Address is required";
    }

    if (form[field("IsNri")]) {
      if (String(form[field("Country")] ?? "").trim() === "") {
        errors[field("Country")] = "Country is required";
      }
      return;
    }

    if (String(form[field("State")] ?? "").trim() === "") {
      errors[field("State")] = "State is required";
    }

    if (String(form[field("District")] ?? "").trim() === "") {
      errors[field("District")] = "District is required";
    }
  };

  checkAddress("current");
  if (!form.sameAsCurrent) checkAddress("permanent");

  const numberInRange = (key, min, max, message) => {
    if (!form[key]) return;
    const value = Number(form[key]);
    if (Number.isNaN(value) || value < min || value > max) errors[key] = message;
  };

  numberInRange("heightFeet", 3, 8, "Feet must be between 3 and 8");
  numberInRange("heightInches", 0, 11, "Inches must be between 0 and 11");
  numberInRange("weight", 20, 250, "Weight must be between 20 and 250 KG");
  if (form.totalExperienceYears && Number(form.totalExperienceYears) > 50) {
    errors.totalExperienceYears = "Years cannot exceed 50";
  }
  if (form.totalExperienceMonths && Number(form.totalExperienceMonths) > 11) {
    errors.totalExperienceMonths = "Months must be between 0 and 11";
  }

  if (form.about?.length > 2000) errors.about = "Bio can be up to 2000 characters";
  if (form.healthCondition === "YES" && !form.healthConditionDetails.trim()) {
    errors.healthConditionDetails = "Please add a brief note";
  }
  if (
    form.preferredAgeMin &&
    form.preferredAgeMax &&
    Number(form.preferredAgeMin) > Number(form.preferredAgeMax)
  ) {
    errors.preferredAgeMax = "Maximum age should be greater than minimum age";
  }
  numberInRange("preferredAgeMin", 18, 80, "Minimum age must be 18 to 80");
  numberInRange("preferredAgeMax", 18, 80, "Maximum age must be 18 to 80");

  return errors;
};

const AddressEditor = ({ form, setField, errors }) => (
  <div className="md:col-span-2 space-y-8">
    <AddressFields
      title="Present Address"
      prefix="current"
      form={form}
      setField={setField}
      errors={errors}
    />

    <div className="space-y-5 border-t border-gray-100 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-base font-bold text-gray-950">Permanent Address</h3>
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={Boolean(form.sameAsCurrent)}
            onChange={(event) => setField("sameAsCurrent", event.target.checked)}
            className="h-4 w-4 accent-[#dc003d]"
          />
          Same as present address
        </label>
      </div>

      {!form.sameAsCurrent ? (
        <AddressFields
          prefix="permanent"
          form={form}
          setField={setField}
          errors={errors}
        />
      ) : null}
    </div>
  </div>
);

const AddressFields = ({ title, prefix, form, setField, errors }) => {
  const key = (field) => `${prefix}${field}`;
  const isNri = Boolean(form[key("IsNri")]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {title ? <h3 className="text-base font-bold text-gray-950">{title}</h3> : <span />}
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={isNri}
            onChange={(event) => setField(key("IsNri"), event.target.checked)}
            className="h-4 w-4 accent-[#dc003d]"
          />
          NRI
        </label>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <TextInput
            label={<>{"Address Line 1"}<RequiredMark /></>}
            value={form[key("AddressLine1")] || ""}
            error={errors[key("AddressLine1")]}
            onChange={(event) => setField(key("AddressLine1"), event.target.value)}
          />
        </div>

        <div className="md:col-span-2">
          <TextInput
            label="Address Line 2 (optional)"
            value={form[key("AddressLine2")] || ""}
            onChange={(event) => setField(key("AddressLine2"), event.target.value)}
          />
        </div>

        {isNri ? (
          <>
            <TextInput
              label={<>{"Country"}<RequiredMark /></>}
              value={form[key("Country")] || ""}
              onChange={(event) => setField(key("Country"), event.target.value)}
            />
            <TextInput
              label="State / Province"
              value={form[key("StateOrProvince")] || ""}
              onChange={(event) => setField(key("StateOrProvince"), event.target.value)}
            />
            <TextInput
              label="Postal Code"
              value={form[key("PostalCode")] || ""}
              numericOnly
              maxLength={12}
              onChange={(event) => setField(key("PostalCode"), event.target.value)}
            />
          </>
        ) : (
          <>
            <SearchableSelect
              label={<>{"State"}<RequiredMark /></>}
              value={form[key("State")] || ""}
              onChange={(event) => {
                setField(key("State"), event.target.value);
                // District options depend on the selected state -- clear it
                // so a stale district from a different state can't remain.
                setField(key("District"), "");
              }}
              options={indianStateOptions}
              placeholder="Select state"
              searchPlaceholder="Search state..."
            />
            <SelectInput
              label={<>{"District"}<RequiredMark /></>}
              value={form[key("District")] || ""}
              disabled={!form[key("State")]}
              onChange={(event) => setField(key("District"), event.target.value)}
            >
              {optionNodes(
                getDistrictOptionsForStates(
                  form[key("State")] ? [form[key("State")]] : []
                ),
                form[key("State")] ? "Select district" : "Select state first",
                form[key("District")]
              )}
            </SelectInput>
          </>
        )}
      </div>
    </section>
  );
};
