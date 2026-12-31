import { useMemo, useState } from "react";
import { useOnboardingText } from "../i18n/onboardingText";
import ChipGroup from "../components/ui/ChipGroup";
import OnboardingShell from "../components/onboarding/OnboardingShell";
import SelectInput from "../components/ui/SelectInput";
import SearchableSelect from "../components/ui/SearchableSelect";
import TextareaInput from "../components/ui/TextareaInput";
import TextInput from "../components/ui/TextInput";
import { saveProfileDetails } from "../lib/onboardingApi";
import { getDistrictOptionsForStates } from "./districtsByState";
import {
  dietOptions,
  employmentTypeOptions,
  annualIncomeSlabOptions,
  educationOptions,
  habitOptions,
  hobbyGroups,
  indianStateOptions,
  maritalStatusOptions,
  nakshatraOptions,
  rashiOptions,
  professionOptions,
} from "./onboardingOptions";
import { getStepProgress } from "./onboardingSteps";
import {
  HOBBY_GROUP_LIMIT,
  addedChip,
  countInGroup,
  hobbyLimitMessage,
  initialOthersGroups,
} from "../utils/hobbySelection";

const profileScreens = [
  { key: "physical", titleKey: "details.physicalTitle", highlightKey: "details.physicalHighlight" },
  { key: "education", titleKey: "details.educationTitle", highlightKey: "details.educationHighlight" },
  { key: "family", titleKey: "details.familyTitle", highlightKey: "details.familyHighlight" },
  { key: "horoscope", titleKey: "details.horoscopeTitle", highlightKey: "details.horoscopeHighlight" },
  { key: "address", titleKey: "details.addressTitle", highlightKey: "details.addressHighlight" },
  { key: "employment", titleKey: "details.employmentTitle", highlightKey: "details.employmentHighlight" },
  { key: "about", titleKey: "details.aboutTitle", highlightKey: "details.aboutHighlight" },
  { key: "hobbies", titleKey: "details.hobbiesTitle", highlightKey: "details.hobbiesHighlight" },
];

// Red * shown next to every field the client marked mandatory.
const Required = () => <span className="text-[#dc003d]"> *</span>;

const initialForm = {
  maritalStatus: "",
  heightFeet: "",
  heightInches: "",
  weight: "",
  diet: "",
  smoking: "",
  drinking: "",
  healthCondition: "",
  healthConditionDetails: "",
  highestQualification: "",
  college: "",
  employedType: "",
  jobType: "",
  annualIncome: "",
  isCustomIncome: false,
  totalExperienceYears: "",
  totalExperienceMonths: "",
  isCustomExperience: false,
  designation: "",
  companyName: "",
  typeOfBusiness: "",
  companyLocation: "",
  linkedInProfile: "",
  fatherName: "",
  fatherOccupation: "",
  motherName: "",
  motherOccupation: "",
  familyType: "",
  brothers: "",
  sisters: "",
  rashi: "",
  nakshatra: "",
  hobbiesAndInterests: [],
  aboutMe: "",
  currentAddressLine1: "",
  currentAddressLine2: "",
  currentDistrict: "",
  currentState: "",
  currentIsNri: false,
  currentCountry: "",
  currentStateOrProvince: "",
  currentPostalCode: "",
  sameAsCurrent: false,
  permanentAddressLine1: "",
  permanentAddressLine2: "",
  permanentDistrict: "",
  permanentState: "",
  permanentIsNri: false,
  permanentCountry: "",
  permanentStateOrProvince: "",
  permanentPostalCode: "",
};

const toText = (value) => {
  if (value === null || value === undefined) return "";
  return String(value);
};

const isNriAddress = (address) => address?.residenceType === "NRI";

const applyAddress = (target, prefix, address = {}) => {
  const isNri = isNriAddress(address);
  target[`${prefix}IsNri`] = isNri;
  target[`${prefix}AddressLine1`] = address.addressLine1 || "";
  target[`${prefix}AddressLine2`] = address.addressLine2 || "";
  target[`${prefix}District`] = address.district || "";
  target[`${prefix}State`] = address.state || "";
  target[`${prefix}Country`] = address.country || "";
  target[`${prefix}StateOrProvince`] = address.stateOrProvince || "";
  target[`${prefix}PostalCode`] = address.postalCode || "";
};

const buildInitialForm = (profile) => {
  if (!profile) return initialForm;

  const basic = profile.basicInfo || {};
  const form = {
    ...initialForm,
    maritalStatus: basic.maritalStatus || "",
    heightFeet: toText(basic.height?.feet),
    heightInches: toText(basic.height?.inches),
    weight: toText(basic.weight?.value),
    diet: profile.lifestyle?.diet || "",
    smoking: profile.lifestyle?.smoking || "",
    drinking: profile.lifestyle?.drinking || "",
    healthCondition:
      profile.healthDisclosure?.hasCondition === true
        ? "YES"
        : profile.healthDisclosure?.hasCondition === false
          ? "NO"
          : "",
    healthConditionDetails: profile.healthDisclosure?.details || "",
    highestQualification: profile.education?.highestQualification || "",
    college: profile.education?.college || "",
    employedType: profile.employment?.employedType || "",
    jobType: profile.employment?.jobType || "",
    annualIncome: profile.employment?.annualIncome || "",
    isCustomIncome: false,
    totalExperienceYears: toText(profile.employment?.totalExperienceYears),
    totalExperienceMonths: toText(profile.employment?.totalExperienceMonths),
    designation: profile.employment?.designation || "",
    companyName: profile.employment?.companyName || "",
    typeOfBusiness: profile.employment?.typeOfBusiness || "",
    companyLocation: profile.employment?.companyLocation || "",
    linkedInProfile: profile.employment?.linkedInProfile || "",
    fatherName: profile.family?.fatherName || "",
    fatherOccupation: profile.family?.fatherOccupation || "",
    motherName: profile.family?.motherName || "",
    motherOccupation: profile.family?.motherOccupation || "",
    familyType: profile.family?.familyType || "",
    brothers: toText(profile.family?.brothers),
    sisters: toText(profile.family?.sisters),
    rashi: profile.horoscopeDetail?.rashi || "",
    nakshatra: profile.horoscopeDetail?.nakshatra || "",
    hobbiesAndInterests: profile.hobbiesAndInterests || [],
    aboutMe: profile.about?.aboutMe || "",
    sameAsCurrent: Boolean(profile.address?.permanent?.sameAsCurrent),
  };

  applyAddress(form, "current", profile.address?.current);
  applyAddress(form, "permanent", profile.address?.permanent);

  return form;
};

const toNumber = (value) => {
  if (value === "" || value === null || value === undefined) return undefined;
  const number = Number(value);
  return Number.isNaN(number) ? undefined : number;
};

const addIfValue = (target, key, value) => {
  if (value === "" || value === null || value === undefined) return;
  target[key] = value;
};

const buildProfilePayload = (form) => {
  const payload = {};

  const height = {};
  addIfValue(height, "feet", toNumber(form.heightFeet));
  addIfValue(height, "inches", toNumber(form.heightInches));
  if (Object.keys(height).length) payload.height = height;

  if (form.weight) {
    payload.weight = {
      value: toNumber(form.weight),
      units: "KG",
    };
  }

  addIfValue(payload, "maritalStatus", form.maritalStatus);

  const lifestyle = {};
  addIfValue(lifestyle, "diet", form.diet);
  addIfValue(lifestyle, "smoking", form.smoking);
  addIfValue(lifestyle, "drinking", form.drinking);
  if (Object.keys(lifestyle).length) payload.lifestyle = lifestyle;

  if (form.healthCondition) {
    payload.healthDisclosure = {
      hasCondition: form.healthCondition === "YES",
      details:
        form.healthCondition === "YES"
          ? form.healthConditionDetails.trim()
          : undefined,
    };
  }

  const education = {};
  addIfValue(education, "highestQualification", form.highestQualification.trim());
  addIfValue(education, "college", form.college.trim());
  if (Object.keys(education).length) payload.education = education;

  const employment = {};
  const isBusinessEmployment = form.employedType === "BUSINESS";
  const isJobEmployment = ["PRIVATE", "GOVERNMENT", "SEMI_GOVERNMENT"].includes(form.employedType);
  addIfValue(employment, "employedType", form.employedType);
  if (["GOVERNMENT", "SEMI_GOVERNMENT"].includes(form.employedType)) {
    addIfValue(employment, "jobType", form.jobType);
  }
  addIfValue(employment, "annualIncome", form.annualIncome);
  if (isJobEmployment) {
    addIfValue(employment, "totalExperienceYears", toNumber(form.totalExperienceYears));
    addIfValue(employment, "totalExperienceMonths", toNumber(form.totalExperienceMonths));
  }
  addIfValue(employment, "designation", form.designation.trim());
  addIfValue(employment, "companyName", form.companyName.trim());
  if (isBusinessEmployment) {
    addIfValue(employment, "typeOfBusiness", form.typeOfBusiness.trim());
  }
  addIfValue(employment, "companyLocation", form.companyLocation.trim());
  if (isJobEmployment) {
    addIfValue(employment, "linkedInProfile", form.linkedInProfile.trim());
  }
  if (Object.keys(employment).length) payload.employment = employment;
  const family = {};
  addIfValue(family, "fatherName", form.fatherName.trim());
  addIfValue(family, "fatherOccupation", form.fatherOccupation.trim());
  addIfValue(family, "motherName", form.motherName.trim());
  addIfValue(family, "motherOccupation", form.motherOccupation.trim());
  addIfValue(family, "familyType", form.familyType);
  addIfValue(family, "brothers", toNumber(form.brothers));
  addIfValue(family, "sisters", toNumber(form.sisters));
  if (Object.keys(family).length) payload.family = family;

  const horoscopeDetail = {};
  addIfValue(horoscopeDetail, "rashi", form.rashi);
  addIfValue(horoscopeDetail, "nakshatra", form.nakshatra);
  if (Object.keys(horoscopeDetail).length) payload.horoscopeDetail = horoscopeDetail;

  if (form.hobbiesAndInterests.length) {
    payload.hobbiesAndInterests = form.hobbiesAndInterests;
  }

  if (form.aboutMe.trim()) {
    payload.about = { aboutMe: form.aboutMe.trim() };
  }

  const current = {};
  current.residenceType = form.currentIsNri ? "NRI" : "INDIA";
  addIfValue(current, "addressLine1", form.currentAddressLine1.trim());
  addIfValue(current, "addressLine2", form.currentAddressLine2.trim());
  if (form.currentIsNri) {
    addIfValue(current, "country", form.currentCountry.trim());
    addIfValue(current, "stateOrProvince", form.currentStateOrProvince.trim());
    addIfValue(current, "postalCode", form.currentPostalCode.trim());
  } else {
    addIfValue(current, "district", form.currentDistrict.trim());
    addIfValue(current, "state", form.currentState.trim());
  }

  const permanent = form.sameAsCurrent
    ? { ...current, sameAsCurrent: true }
    : { sameAsCurrent: false };
  if (!form.sameAsCurrent) {
    permanent.residenceType = form.permanentIsNri ? "NRI" : "INDIA";
    addIfValue(permanent, "addressLine1", form.permanentAddressLine1.trim());
    addIfValue(permanent, "addressLine2", form.permanentAddressLine2.trim());
    if (form.permanentIsNri) {
      addIfValue(permanent, "country", form.permanentCountry.trim());
      addIfValue(permanent, "stateOrProvince", form.permanentStateOrProvince.trim());
      addIfValue(permanent, "postalCode", form.permanentPostalCode.trim());
    } else {
      addIfValue(permanent, "district", form.permanentDistrict.trim());
      addIfValue(permanent, "state", form.permanentState.trim());
    }
  }

  if (Object.keys(current).length || Object.keys(permanent).length > 1) {
    payload.address = { current, permanent };
  }

  return payload;
};

const getStoredScreenIndex = () => {
  if (typeof window === "undefined") return 0;
  const stored = Number(window.localStorage.getItem("profileDetailsScreenIndex"));
  return Number.isFinite(stored) && stored >= 0 ? stored : 0;
};

const getStoredForm = (fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    const stored = window.localStorage.getItem("profileDetailsFormDraft");
    if (!stored) return fallback;
    return { ...fallback, ...JSON.parse(stored) };
  } catch {
    return fallback;
  }
};

const persistFormDraft = (form) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("profileDetailsFormDraft", JSON.stringify(form));
};

const ProfileDetailsForm = ({ onCompleted, onBack, onClose, initialProfile, parentStep }) => {
  const t = useOnboardingText();
  const [screenIndex, setScreenIndex] = useState(getStoredScreenIndex);
  const [form, setForm] = useState(() => getStoredForm(buildInitialForm(initialProfile)));
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const screen = profileScreens[screenIndex];
  const progress = useMemo(() => {
    if (!parentStep) return 0;
    return getStepProgress(parentStep, screenIndex);
  }, [parentStep, screenIndex]);

  const updateField = (name, value) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      persistFormDraft(next);
      return next;
    });
    let fieldError = "";
    if (name === "heightInches" && value !== "" && Number(value) > 11) {
      fieldError = "Inches must be between 0 and 11";
    }
    if (name === "heightFeet" && value !== "" && (Number(value) < 3 || Number(value) > 8)) {
      fieldError = "Feet must be between 3 and 8";
    }
    if (name === "weight" && value !== "" && (Number(value) < 20 || Number(value) > 250)) {
      fieldError = "Weight must be between 20 and 250 KG";
    }
    if (name === "totalExperienceYears" && value !== "" && Number(value) > 50) {
      fieldError = "Years cannot exceed 50";
    }
    if (name === "totalExperienceMonths" && value !== "" && Number(value) > 11) {
      fieldError = "Months must be between 0 and 11";
    }
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
    setApiError("");
  };
  const validateCurrentScreen = () => {
    const nextErrors = {};

    if (screen.key === "physical") {
      if (!form.maritalStatus) {
        nextErrors.maritalStatus = "Marital status is required";
      }

      if (!form.heightFeet) {
        nextErrors.heightFeet = "Height (feet) is required";
      } else if (Number(form.heightFeet) < 3 || Number(form.heightFeet) > 8) {
        nextErrors.heightFeet = "Enter valid feet";
      }

      if (!form.heightInches) {
        nextErrors.heightInches = "Height (inches) is required";
      } else if (Number(form.heightInches) < 0 || Number(form.heightInches) > 11) {
        nextErrors.heightInches = "Enter 0 to 11 inches";
      }

      if (!form.weight) {
        nextErrors.weight = "Weight is required";
      } else if (Number(form.weight) < 20 || Number(form.weight) > 250) {
        nextErrors.weight = "Enter valid weight";
      }

      if (!form.smoking) {
        nextErrors.smoking = "Smoking is required";
      }

      if (!form.drinking) {
        nextErrors.drinking = "Drinking is required";
      }

      if (!form.healthCondition) {
        nextErrors.healthCondition = "Please select yes or no";
      }

      if (form.healthCondition === "YES" && !form.healthConditionDetails.trim()) {
        nextErrors.healthConditionDetails = "Please add a brief note";
      }
    }

    if (screen.key === "education") {
      if (!form.highestQualification) {
        nextErrors.highestQualification = "Highest qualification is required";
      }

      if (!form.college.trim()) {
        nextErrors.college = "College / University is required";
      }
    }

    if (screen.key === "employment") {
      if (!form.employedType) {
        nextErrors.employedType = "Employment type is required";
      }

      if (!String(form.annualIncome).trim()) {
        nextErrors.annualIncome = "Annual income is required";
      }

      // Each of these is only asked for certain employment types, so it is
      // only required when the field is actually on screen.
      const isBusiness = form.employedType === "BUSINESS";
      const isGovernmentEmployment =
        form.employedType === "GOVERNMENT" || form.employedType === "SEMI_GOVERNMENT";
      const isJob =
        form.employedType === "PRIVATE" ||
        form.employedType === "GOVERNMENT" ||
        form.employedType === "SEMI_GOVERNMENT";

      if (isJob) {
        if (!String(form.totalExperienceYears).trim()) {
          nextErrors.totalExperienceYears = "Experience is required";
        }

        if (!String(form.totalExperienceMonths).trim()) {
          nextErrors.totalExperienceMonths = "Experience is required";
        }
      }

      if (isGovernmentEmployment && !form.jobType) {
        nextErrors.jobType = "Job type is required";
      }

      if (isJob || isBusiness) {
        if (!form.designation.trim()) {
          nextErrors.designation = "This field is required";
        }

        if (!form.companyName.trim()) {
          nextErrors.companyName = isBusiness
            ? "Firm name is required"
            : "Company name is required";
        }

        if (!form.companyLocation.trim()) {
          nextErrors.companyLocation = isBusiness
            ? "Firm location is required"
            : "Company location is required";
        }
      }
    }

    if (screen.key === "family") {
      if (!form.fatherName.trim()) {
        nextErrors.fatherName = "Father's name is required";
      }
      if (!form.motherName.trim()) {
        nextErrors.motherName = "Mother's name is required";
      }
      if (!form.familyType) {
        nextErrors.familyType = "Family type is required";
      }

      if (!form.fatherOccupation.trim()) {
        nextErrors.fatherOccupation = "Father's occupation is required";
      }

      if (!form.motherOccupation.trim()) {
        nextErrors.motherOccupation = "Mother's occupation is required";
      }

      // "0" is a valid answer here, so only an empty value is an error.
      if (String(form.brothers).trim() === "") {
        nextErrors.brothers = "Number of brothers is required";
      }

      if (String(form.sisters).trim() === "") {
        nextErrors.sisters = "Number of sisters is required";
      }
    }

    if (screen.key === "horoscope") {
      if (!form.rashi) {
        nextErrors.rashi = "Rashi is required";
      }

      if (!form.nakshatra) {
        nextErrors.nakshatra = "Nakshatra is required";
      }
    }

    if (screen.key === "about") {
      if (!form.aboutMe.trim()) {
        nextErrors.aboutMe = "Please tell us about yourself";
      } else if (form.aboutMe.length > 2000) {
        nextErrors.aboutMe = "Bio can be up to 2000 characters";
      }
    }

    if (screen.key === "address") {
      // Same rules for the current and the permanent address; the permanent
      // one is skipped when it is marked the same as the current one.
      const checkAddress = (prefix) => {
        const field = (name) => `${prefix}${name}`;

        if (!form[field("AddressLine1")].trim()) {
          nextErrors[field("AddressLine1")] = "Address is required";
        }

        if (form[field("IsNri")]) {
          if (!form[field("Country")].trim()) {
            nextErrors[field("Country")] = "Country is required";
          }

          return;
        }

        if (!form[field("State")].trim()) {
          nextErrors[field("State")] = "State is required";
        }

        if (!form[field("District")].trim()) {
          nextErrors[field("District")] = "District is required";
        }
      };

      checkAddress("current");

      if (!form.sameAsCurrent) {
        checkAddress("permanent");
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitProfile = async () => {
    if (!validateCurrentScreen()) return;

    try {
      setLoading(true);
      setApiError("");
      await saveProfileDetails(buildProfilePayload(form));
      onCompleted?.();
    } catch (err) {
      setApiError(err.message || "Unable to save profile details.");
    } finally {
      setLoading(false);
    }
  };

  const next = () => {
    if (!validateCurrentScreen()) return;

    if (screenIndex === profileScreens.length - 1) {
      submitProfile();
      return;
    }

    const nextIndex = screenIndex + 1;
    window.localStorage.setItem("profileDetailsScreenIndex", String(nextIndex));
    setScreenIndex(nextIndex);
  };

  const back = () => {
    if (screenIndex === 0) {
      onBack?.();
      return;
    }

    const prevIndex = screenIndex - 1;
    window.localStorage.setItem("profileDetailsScreenIndex", String(prevIndex));
    setScreenIndex(prevIndex);
  };

  const skip = () => {
    if (!validateCurrentScreen()) return;

    if (screenIndex === profileScreens.length - 1) {
      submitProfile();
      return;
    }

    const nextIndex = screenIndex + 1;
    window.localStorage.setItem("profileDetailsScreenIndex", String(nextIndex));
    setScreenIndex(nextIndex);
  };

  return (
    <OnboardingShell
      title={t(screen.titleKey)}
      highlight={t(screen.highlightKey)}
      progress={progress}
      onBack={back}
      onNext={next}
      onClose={onClose}
      onSecondary={skip}
      loading={loading}
      nextText={
        screenIndex === profileScreens.length - 1
          ? t("common.finish")
          : t("common.next")
      }

      contentClassName="max-w-2xl"
      errors={errors}
    >
      {screen.key === "physical" ? (
        <PhysicalScreen form={form} errors={errors} updateField={updateField} />
      ) : null}
      {screen.key === "education" ? (
        <EducationScreen form={form} errors={errors} updateField={updateField} />
      ) : null}
      {screen.key === "employment" ? (
        <EmploymentScreen form={form} errors={errors} updateField={updateField} />
      ) : null}
      {screen.key === "family" ? (
        <FamilyScreen form={form} errors={errors} updateField={updateField} />
      ) : null}
      {screen.key === "horoscope" ? (
        <HoroscopeScreen form={form} errors={errors} updateField={updateField} />
      ) : null}
      {screen.key === "hobbies" ? (
        <HobbiesScreen form={form} updateField={updateField} />
      ) : null}
      {screen.key === "about" ? (
        <AboutScreen form={form} errors={errors} updateField={updateField} />
      ) : null}
      {screen.key === "address" ? (
        <AddressScreen form={form} errors={errors} updateField={updateField} />
      ) : null}

      {apiError ? (
        <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-600">
          {apiError}
        </p>
      ) : null}
    </OnboardingShell>
  );
};

const optionNodes = (options, placeholder) => (
  <>
    <option value="">{placeholder}</option>
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </>
);

const PhysicalScreen = ({ form, errors, updateField }) => {
  const t = useOnboardingText();

  return (
  <div className="mx-auto flex max-w-md flex-col gap-8 text-left">
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.maritalStatus")}<Required /></h2>
      <SelectInput
        name="maritalStatus"
        value={form.maritalStatus}
        error={errors.maritalStatus}
        onChange={(event) => updateField("maritalStatus", event.target.value)}
      >
        {optionNodes(maritalStatusOptions, "Select Your Marital Status")}
      </SelectInput>
    </div>

    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.height")}<Required /></h2>
      <div className="grid grid-cols-2 gap-5">
        <TextInput
          name="heightFeet"
          numericOnly
          maxLength={1}
          placeholder={t("details.feet")}
          suffix="ft"
          value={form.heightFeet}
          error={errors.heightFeet}
          onChange={(event) => updateField("heightFeet", event.target.value)}
        />
        <TextInput
          name="heightInches"
          numericOnly
          maxLength={2}
          placeholder={t("details.inches")}
          suffix="in"
          value={form.heightInches}
          error={errors.heightInches}
          onChange={(event) => updateField("heightInches", event.target.value)}
        />
      </div>
    </div>

    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.weight")}<Required /></h2>
      <TextInput
        name="weight"
        numericOnly
        maxLength={3}
        placeholder={t("details.weightPlaceholder")}
        suffix="kg"
        value={form.weight}
        error={errors.weight}
        onChange={(event) => updateField("weight", event.target.value)}
      />
    </div>

    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.diet")}</h2>
      <div className="flex justify-center">
        <ChipGroup
          options={dietOptions}
          value={form.diet}
          multiple={false}
          onChange={(value) => updateField("diet", value)}
        />
      </div>
    </div>

    <div className="grid w-full gap-8 sm:grid-cols-2 sm:gap-5">
      <div className="w-full">
        <h2 className="mb-4 text-xl">{t("details.smoking")}<Required /></h2>
        <SelectInput
          name="smoking"
          error={errors.smoking}
          value={form.smoking}
          onChange={(event) => updateField("smoking", event.target.value)}
        >
          {optionNodes(habitOptions, "Select smoking habit")}
        </SelectInput>
      </div>
      <div className="w-full">
        <h2 className="mb-4 text-xl">{t("details.drinking")}<Required /></h2>
        <SelectInput
          name="drinking"
          error={errors.drinking}
          value={form.drinking}
          onChange={(event) => updateField("drinking", event.target.value)}
        >
          {optionNodes(habitOptions, "Select drinking habit")}
        </SelectInput>
      </div>
    </div>

    <div className="w-full space-y-4 text-left">
      <div>
        <h2 className="mb-4 text-xl">
          Is there any ongoing health condition you’d like us to be aware of?
          <Required />
        </h2>
        <SelectInput
          name="healthCondition"
          error={errors.healthCondition}
          value={form.healthCondition}
          onChange={(event) => {
            updateField("healthCondition", event.target.value);
            if (event.target.value === "NO") updateField("healthConditionDetails", "");
          }}
        >
          <option value="">{t("details.healthSelect")}</option>
          <option value="NO">No</option>
          <option value="YES">Yes</option>
        </SelectInput>
      </div>

      {form.healthCondition === "YES" ? (
        <div>
          <h2 className="mb-4 text-xl">Please share a brief note — only what you’re comfortable sharing.</h2>
          <TextareaInput
            name="healthConditionDetails"
            placeholder={t("details.healthNotePlaceholder")}
            value={form.healthConditionDetails}
            error={errors.healthConditionDetails}
            maxLength={500}
            onChange={(event) => updateField("healthConditionDetails", event.target.value)}
          />
        </div>
      ) : null}
    </div>
  </div>
);
};

const EducationScreen = ({ form, errors, updateField }) => {
  const t = useOnboardingText();

  return (
  <div className="mx-auto flex max-w-md flex-col gap-8 text-left">
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.highestQualification")}<Required /></h2>
      <SearchableSelect
        name="highestQualification"
        value={form.highestQualification}
        error={errors.highestQualification}
        onChange={(event) => updateField("highestQualification", event.target.value)}
        options={educationOptions}
        placeholder="Select highest qualification"
        searchPlaceholder="Search qualification..."
      />
    </div>
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.college")}<Required /></h2>
      <TextInput
        name="college"
        placeholder={t("details.collegePlaceholder")}
        value={form.college}
        error={errors.college}
        onChange={(event) => updateField("college", event.target.value)}
      />
    </div>
  </div>
);
};

const IncomeField = ({ value, isCustom, onChangeValue, onToggleCustom, error }) => {
  const t = useOnboardingText();

  return (
  <div className="w-full">
    <h2 className="mb-4 text-xl">{t("details.annualIncome")}<Required /></h2>
    {isCustom ? (
      <>
        <TextInput
          name="annualIncome"
          numericOnly
          maxLength={10}
          placeholder={t("details.incomePlaceholder")}
          value={value}
          error={error}
          onChange={(event) => onChangeValue(event.target.value)}
        />
        <button
          type="button"
          onClick={() => onToggleCustom(false)}
          className="mt-2 cursor-pointer text-xs font-medium text-[#dc003d] underline"
        >
          {t("common.chooseFromListInstead")}
        </button>
      </>
    ) : (
      <SelectInput
        name="annualIncome"
        value={value}
        error={error}
        onChange={(event) => {
          if (event.target.value === "__other__") {
            onToggleCustom(true);
            onChangeValue("");
            return;
          }
          onChangeValue(event.target.value);
        }}
      >
        <option value="">{t("details.incomeSlab")}</option>
        {annualIncomeSlabOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        <option value="__other__">{t("common.writeYourOwn")}</option>
      </SelectInput>
    )}
  </div>
);
};

const EXPERIENCE_PRESETS = [
  { value: "0-1", label: "Less than 1 year", years: 0, months: 6 },
  { value: "1-2", label: "1 - 2 years", years: 1, months: 6 },
  { value: "2-5", label: "2 - 5 years", years: 3, months: 6 },
  { value: "5-10", label: "5 - 10 years", years: 7, months: 6 },
  { value: "10-15", label: "10 - 15 years", years: 12, months: 6 },
  { value: "15-20", label: "15 - 20 years", years: 17, months: 6 },
  { value: "20+", label: "More than 20 years", years: 22, months: 0 },
];

const ExperienceField = ({ years, months, isCustom, errors, onChangeYears, onChangeMonths, onToggleCustom }) => {
  const t = useOnboardingText();

  return (
  <div className="w-full">
    <h2 className="mb-4 text-xl">{t("details.totalExperience")}<Required /></h2>
    {isCustom ? (
      <>
        <div className="grid grid-cols-2 gap-5">
          <TextInput
            name="totalExperienceYears"
            numericOnly
            maxLength={2}
            placeholder={t("details.yearsPlaceholder")}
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
            name="totalExperienceMonths"
            numericOnly
            maxLength={2}
            placeholder={t("details.monthsPlaceholder")}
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
          {t("common.chooseFromListInstead")}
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
        <option value="">{t("details.selectExperience")}</option>
        {EXPERIENCE_PRESETS.map((preset) => (
          <option key={preset.value} value={preset.value}>
            {preset.label}
          </option>
        ))}
        <option value="__other__">{t("details.experienceOther")}</option>
      </SelectInput>
    )}
  </div>
);
};

const EmploymentScreen = ({ form, errors, updateField }) => {
  const t = useOnboardingText();

  const type = form.employedType;
  const isBusiness = type === "BUSINESS";
  const isGovernmentEmployment = type === "GOVERNMENT" || type === "SEMI_GOVERNMENT";
  const isManualDesignation =
    type === "GOVERNMENT" || type === "SEMI_GOVERNMENT" || isBusiness;
  const isAgriculture = type === "AGRICULTURE";
  const isJob = type === "PRIVATE" || type === "GOVERNMENT" || type === "SEMI_GOVERNMENT";

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8 text-left">
      <div className="w-full">
        <h2 className="mb-4 text-xl">
          Employment Type
          <Required />
          {isBusiness && (
            <span className="ml-2 text-sm font-normal text-[#dc003d]">
              (If Business is selected, fields will change)
            </span>
          )}
          {isAgriculture && (
            <span className="ml-2 text-sm font-normal text-[#dc003d]">
              (If Agriculture is selected, fields will change)
            </span>
          )}
        </h2>
        <SelectInput
          name="employedType"
          value={form.employedType}
          error={errors.employedType}
          onChange={(event) => {
            updateField("employedType", event.target.value);
          }}
        >
          {optionNodes(employmentTypeOptions, "Select employment type")}
        </SelectInput>
      </div>

      {(isJob || isBusiness) && (
        <div className="w-full">
          <h2 className="mb-4 text-xl">{isGovernmentEmployment ? "Name of the department" : t("details.youWorkAs")}<Required /></h2>
          {isManualDesignation ? (
            <TextInput
              name="designation"
              value={form.designation}
              error={errors.designation}
              placeholder={isGovernmentEmployment ? "Enter your department." : "Enter your designation"}
              onChange={(event) => updateField("designation", event.target.value)}
            />
          ) : (
            <SelectInput
              name="designation"
              value={form.designation}
              error={errors.designation}
              onChange={(event) => updateField("designation", event.target.value)}
            >
              {optionNodes(professionOptions, "Select your designation")}
            </SelectInput>
          )}
        </div>
      )}

      {isJob && (
        <div className="w-full">
          <h2 className="mb-4 text-xl">{isGovernmentEmployment ? "Work as" : t("details.youWorkWith")}<Required /></h2>
          <TextInput
            name="companyName"
            error={errors.companyName}
            placeholder={isGovernmentEmployment ? "Designation" : t("details.companyPlaceholder")}
            value={form.companyName}
            onChange={(event) => updateField("companyName", event.target.value)}
          />
        </div>
      )}

      {isBusiness && (
        <>
          <div className="w-full">
            <h2 className="mb-4 text-xl">{t("details.firmName")}<Required /></h2>
            <TextInput
              name="companyName"
              error={errors.companyName}
              placeholder={t("details.firmNamePlaceholder")}
              value={form.companyName}
              onChange={(event) => updateField("companyName", event.target.value)}
            />
          </div>
          <div className="w-full">
            <h2 className="mb-4 text-xl">{t("details.typeOfBusiness")}</h2>
            <TextInput
              name="typeOfBusiness"
              value={form.typeOfBusiness}
              placeholder="Enter type of business"
              onChange={(event) => updateField("typeOfBusiness", event.target.value)}
            />
          </div>
        </>
      )}

      {(isJob || isBusiness) && (
        <div className="w-full">
          <h2 className="mb-4 text-xl">
            {isBusiness ? t("details.firmLocation") : isGovernmentEmployment ? "Work location" : t("details.companyLocation")}
            <Required />
          </h2>
          <TextInput
            name="companyLocation"
            error={errors.companyLocation}
            placeholder={
              isBusiness
                ? t("details.firmLocationPlaceholder")
                : isGovernmentEmployment ? "Enter your work location" : t("details.companyLocationPlaceholder")
            }
            value={form.companyLocation}
            onChange={(event) => updateField("companyLocation", event.target.value)}
          />
        </div>
      )}

      <IncomeField
        value={form.annualIncome}
        isCustom={form.isCustomIncome}
        error={errors.annualIncome}
        onChangeValue={(value) => updateField("annualIncome", value)}
        onToggleCustom={(next) => updateField("isCustomIncome", next)}
      />

      {isJob && (
        <ExperienceField
          years={form.totalExperienceYears}
          months={form.totalExperienceMonths}
          isCustom={form.isCustomExperience}
          errors={errors}
          onChangeYears={(value) => updateField("totalExperienceYears", value)}
          onChangeMonths={(value) => updateField("totalExperienceMonths", value)}
          onToggleCustom={(next) => updateField("isCustomExperience", next)}
        />
      )}

      {isGovernmentEmployment && (
        <div className="w-full">
          <h2 className="mb-4 text-xl">Job Type<Required /></h2>
          <SelectInput
            name="jobType"
            value={form.jobType}
            error={errors.jobType}
            onChange={(event) => updateField("jobType", event.target.value)}
          >
            {optionNodes([
              { label: "Permanent", value: "PERMANENT" },
              { label: "Contractor", value: "CONTRACTOR" },
            ], "Select job type")}
          </SelectInput>
        </div>
      )}

      {!isAgriculture && !isBusiness && (
        <div className="w-full">
          <h2 className="mb-4 text-xl">{t("details.linkedin")}</h2>
          <TextInput
            type="url"
            placeholder="https://linkedin.com/in/your-name"
            value={form.linkedInProfile}
            onChange={(event) => updateField("linkedInProfile", event.target.value)}
          />
        </div>
      )}
    </div>
  );
};

const SIBLING_PRESETS = ["0", "1", "2", "3", "4"];
const SIBLING_LABELS = { "0": "None", "1": "One", "2": "Two", "3": "Three", "4": "Four" };

const SiblingCountField = ({ label, name, error, value, onChange, familyType }) => {
  const t = useOnboardingText();

  const isPreset = SIBLING_PRESETS.includes(value) || value === "";
  const [isCustom, setIsCustom] = useState(!isPreset);
  const maxAllowed = familyType === "JOINT" ? 20 : 10;

  return (
    <div className="w-full">
      <h2 className="mb-4 text-xl">
        {label}
        <Required />
      </h2>
      {isCustom ? (
        <>
          <TextInput
            name={name}
            error={error}
            numericOnly
            maxLength={2}
            placeholder={t("details.enterNumber")}
            value={value}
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
          name={name}
          error={error}
          value={value}
          onChange={(event) => {
            if (event.target.value === "__other__") {
              setIsCustom(true);
              onChange("");
              return;
            }
            onChange(event.target.value);
          }}
        >
          <option value="">{t("common.select")}</option>
          {SIBLING_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {SIBLING_LABELS[preset]}
            </option>
          ))}
          <option value="__other__">{t("common.other")}</option>
        </SelectInput>
      )}
      {isCustom && (
        <button
          type="button"
          onClick={() => {
            setIsCustom(false);
            onChange("");
          }}
          className="mt-2 cursor-pointer text-xs font-medium text-[#dc003d] underline"
        >
          {t("common.chooseFromListInstead")}
        </button>
      )}
    </div>
  );
};

const FamilyScreen = ({ form, errors, updateField }) => {
  const t = useOnboardingText();

  return (
  <div className="mx-auto flex max-w-md flex-col gap-8 text-left">
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.fatherName")}<Required /></h2>
      <TextInput
        name="fatherName"
        placeholder={t("details.fatherNamePlaceholder")}
        value={form.fatherName}
        error={errors.fatherName}
        onChange={(event) => updateField("fatherName", event.target.value)}
      />
    </div>
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.fatherOccupation")}<Required /></h2>
      <TextInput
        name="fatherOccupation"
        error={errors.fatherOccupation}
        placeholder={t("details.fatherOccupationPlaceholder")}
        value={form.fatherOccupation}
        onChange={(event) => updateField("fatherOccupation", event.target.value)}
      />
    </div>
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.motherName")}<Required /></h2>
      <TextInput
        name="motherName"
        placeholder={t("details.motherNamePlaceholder")}
        value={form.motherName}
        error={errors.motherName}
        onChange={(event) => updateField("motherName", event.target.value)}
      />
    </div>
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.motherOccupation")}<Required /></h2>
      <TextInput
        name="motherOccupation"
        error={errors.motherOccupation}
        placeholder={t("details.motherOccupationPlaceholder")}
        value={form.motherOccupation}
        onChange={(event) => updateField("motherOccupation", event.target.value)}
      />
    </div>

    <div className="grid w-full gap-8 sm:grid-cols-3 sm:gap-5">
      <div className="w-full">
        <h2 className="mb-4 text-xl">{t("details.familyType")}<Required /></h2>
        <SelectInput
          name="familyType"
          value={form.familyType}
          error={errors.familyType}
          onChange={(event) => updateField("familyType", event.target.value)}
        >
          <option value="">{t("details.selectFamilyType")}</option>
          <option value="JOINT">{t("details.joint")}</option>
          <option value="NUCLEAR">{t("details.nuclear")}</option>
        </SelectInput>
      </div>
      <SiblingCountField
        label={t("details.brothers")}
        name="brothers"
        error={errors.brothers}
        value={form.brothers}
        onChange={(value) => updateField("brothers", value)}
        familyType={form.familyType}
      />
      <SiblingCountField
        label={t("details.sisters")}
        name="sisters"
        error={errors.sisters}
        value={form.sisters}
        onChange={(value) => updateField("sisters", value)}
        familyType={form.familyType}
      />
    </div>
  </div>
);
};

const HoroscopeScreen = ({ form, errors, updateField }) => {
  const t = useOnboardingText();

  return (
  <div className="mx-auto flex max-w-md flex-col gap-8 text-left">
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.rashi")}<Required /></h2>
      <SelectInput
        name="rashi"
        error={errors.rashi}
        value={form.rashi}
        onChange={(event) => updateField("rashi", event.target.value)}
      >
        {optionNodes(rashiOptions, "Select your Rashi")}
      </SelectInput>
    </div>
    <div className="w-full">
      <h2 className="mb-4 text-xl">{t("details.nakshatra")}<Required /></h2>
      <SelectInput
        name="nakshatra"
        error={errors.nakshatra}
        value={form.nakshatra}
        onChange={(event) => updateField("nakshatra", event.target.value)}
      >
        {optionNodes(nakshatraOptions, "Select your Nakshatra")}
      </SelectInput>
    </div>
  </div>
);
};

const HobbiesScreen = ({ form, updateField }) => {
  // Each hobby group has its own "Others" chip, but they all share the
  // literal string "Others" in form.hobbiesAndInterests -- previously that
  // meant clicking any one of them lit up all three, since they were
  // indistinguishable. Tracked here separately, per group, so each toggles
  // independently; form.hobbiesAndInterests still only ever stores plain
  // "Others" (once, if any group has it active), so the saved data shape
  // is completely unchanged.
  const [othersActiveGroups, setOthersActiveGroups] = useState(() =>
    initialOthersGroups(form.hobbiesAndInterests)
  );
  // Max 3 picks per section; shown under the section that hit the limit.
  const [limitNotice, setLimitNotice] = useState(null);

  return (
    <div className="space-y-10 text-center">
      {hobbyGroups.map((group) => {
        const nonOthersSelected = form.hobbiesAndInterests.filter(
          (item) => item !== "Others"
        );
        const groupValue = othersActiveGroups.has(group.title)
          ? [...nonOthersSelected, "Others"]
          : nonOthersSelected;

        return (
          <section key={group.title}>
            <h2 className="mb-5 text-2xl ">{group.title}</h2>
            <ChipGroup
              options={group.options}
              value={groupValue}
              onChange={(nextValue) => {
                if (
                  addedChip(groupValue, nextValue) &&
                  countInGroup(form.hobbiesAndInterests, othersActiveGroups, group) >=
                    HOBBY_GROUP_LIMIT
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
                  const currentHasOthers =
                    form.hobbiesAndInterests.includes("Others");
                  updateField(
                    "hobbiesAndInterests",
                    currentHasOthers ? [...plain, "Others"] : plain
                  );
                  return;
                }

                // This group's Others chip was toggled.
                const nextGroups = new Set(othersActiveGroups);
                if (isOthersActiveNow) nextGroups.add(group.title);
                else nextGroups.delete(group.title);
                setOthersActiveGroups(nextGroups);

                updateField(
                  "hobbiesAndInterests",
                  nextGroups.size > 0 ? [...plain, "Others"] : plain
                );
              }}
            />
            {limitNotice?.group === group.title ? (
              <p className="mt-3 text-sm font-medium text-red-600" role="alert">
                {limitNotice.text}
              </p>
            ) : null}
          </section>
        );
      })}
    </div>
  );
};

const AboutScreen = ({ form, errors, updateField }) => {
  const t = useOnboardingText();

  return (
  <div>
    <h2 className="mb-4 text-xl">
      {t("details.aboutYouLabel")}
      <Required />
    </h2>
    <TextareaInput
      name="aboutMe"
      placeholder={t("details.bioPlaceholder")}
      value={form.aboutMe}
      error={errors.aboutMe}
      maxLength={2000}
      onChange={(event) => updateField("aboutMe", event.target.value)}
    />
  </div>
);
};

const AddressScreen = ({ form, errors, updateField }) => {
  const t = useOnboardingText();

  return (
  <div className="space-y-10">
    <AddressFields
      title={t("details.currentAddress")}
      prefix="current"
      form={form}
      errors={errors}
      updateField={updateField}
    />

    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 className="text-xl">{t("details.permanentAddress")}</h2>
      <label className="flex items-center gap-3 text-base font-semibold">
        <input
          type="checkbox"
          checked={form.sameAsCurrent}
          onChange={(event) => updateField("sameAsCurrent", event.target.checked)}
          className="h-5 w-5 accent-[#dc003d]"
        />
        {t("details.sameAsCurrent")}
      </label>
    </div>

    {!form.sameAsCurrent ? (
      <AddressFields
        prefix="permanent"
        form={form}
        errors={errors}
        updateField={updateField}
      />
    ) : null}
  </div>
);
};

const AddressFields = ({ title, prefix, form, errors, updateField }) => {
  const t = useOnboardingText();

  const key = (field) => `${prefix}${field}`;
  const isNri = form[key("IsNri")];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {title ? <h2 className="text-xl">{title}</h2> : <span />}
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-800">
          <input
            type="checkbox"
            checked={isNri}
            onChange={(event) => updateField(key("IsNri"), event.target.checked)}
            className="h-4 w-4 accent-[#dc003d]"
          />
          NRI
        </label>
      </div>
      <TextInput
        name={key("AddressLine1")}
        placeholder={`${t("details.addressLine1")} *`}
        value={form[key("AddressLine1")]}
        error={errors[key("AddressLine1")]}
        onChange={(event) => updateField(key("AddressLine1"), event.target.value)}
      />
      <TextInput
        name={key("AddressLine2")}
        placeholder={t("details.addressLine2")}
        value={form[key("AddressLine2")]}
        onChange={(event) => updateField(key("AddressLine2"), event.target.value)}
      />
      {isNri ? (
        <>
          <TextInput
            placeholder={`${t("details.country")} *`}
            value={form[key("Country")]}
            onChange={(event) => updateField(key("Country"), event.target.value)}
          />
          <TextInput
            placeholder={t("details.stateProvince")}
            value={form[key("StateOrProvince")]}
            onChange={(event) => updateField(key("StateOrProvince"), event.target.value)}
          />
          <TextInput
            placeholder={t("details.postalCode")}
            value={form[key("PostalCode")]}
            numericOnly
            maxLength={12}
            onChange={(event) => updateField(key("PostalCode"), event.target.value)}
          />
        </>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <SearchableSelect
              name={key("State")}
              value={form[key("State")]}
              error={errors[key("State")]}
              onChange={(event) => {
                updateField(key("State"), event.target.value);
                // District options depend on the selected state -- clear it
                // so a stale district from a different state can't remain.
                updateField(key("District"), "");
              }}
              options={indianStateOptions}
              placeholder="Select State *"
              searchPlaceholder="Search state..."
            />
            <SelectInput
              name={key("District")}
              value={form[key("District")]}
              error={errors[key("District")]}
              disabled={!form[key("State")]}
              onChange={(event) => updateField(key("District"), event.target.value)}
            >
              {optionNodes(
                getDistrictOptionsForStates(
                  form[key("State")] ? [form[key("State")]] : []
                ),
                form[key("State")]
                  ? `${t("details.selectDistrict")} *`
                  : t("details.selectStateFirst")
              )}
            </SelectInput>
          </div>
        </>
      )}
    </section>
  );
};

export default ProfileDetailsForm;
