import { API_ORIGIN, apiRequest } from "../../lib/axiosInstance";
import { hobbyGroups } from "../../onboarding/onboardingOptions";

const request = (path, options = {}) => apiRequest({
  url: `/user/me${path}`,
  ...options,
});

// const formatAge = (dob) => {
//   if (!dob) return "-";
//   const birthDate = new Date(dob);
//   if (Number.isNaN(birthDate.getTime())) return "-";
//   const today = new Date();
//   let age = today.getFullYear() - birthDate.getFullYear();
//   const monthDiff = today.getMonth() - birthDate.getMonth();
//   if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
//     age -= 1;
//   }
//   return `${age} years`;
// };

const formatDate = (date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-GB");
};

const formatHeight = (height) => {
  if (!height?.feet && !height?.inches) return "";
  const feet = Number(height.feet || 0);
  const inches = Number(height.inches || 0);
  const cm = Math.round((feet * 12 + inches) * 2.54);
  return `${feet}'${inches}" (${cm} cm)`;
};

const formatWeight = (weight) => {
  if (!weight?.value) return "";
  return `${weight.value} ${String(weight.units || "KG").toLowerCase()}`;
};

const INCOME_SLAB_LABELS = {
  BELOW_3L: "Below ₹3 Lakhs",
  "3L_5L": "₹3 – ₹5 Lakhs",
  "5L_10L": "₹5 – ₹10 Lakhs",
  "10L_20L": "₹10 – ₹20 Lakhs",
  "20L_50L": "₹20 – ₹50 Lakhs",
  ABOVE_50L: "Above ₹50 Lakhs",
};

const formatIncomeSlab = (value) => {
  if (!value) return "";
  return INCOME_SLAB_LABELS[value] || value;
};

const formatExperience = (years, months) => {
  const y = Number(years) || 0;
  const m = Number(months) || 0;

  if (!y && !m) return "";

  const parts = [];
  if (y) parts.push(`${y} ${y === 1 ? "Year" : "Years"}`);
  if (m) parts.push(`${m} ${m === 1 ? "Month" : "Months"}`);

  return parts.join(" ");
};

const titleCase = (value) => {
  if (!value) return "";
  return String(value)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const profileTypeFromGender = (gender) => {
  const normalizedGender = String(gender || "").trim().toUpperCase();
  if (normalizedGender === "MALE") return "Groom";
  if (normalizedGender === "FEMALE") return "Bride";
  return "";
};

const toArray = (value) => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

const toAbsolutePhotoUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//.test(url)) return url;
  return `${API_ORIGIN}/${url.replace(/\\/g, "/")}`;
};

const profilePhotoUrl = (profile) => {
  const photos = toArray(profile?.photos);
  const photo = photos.find((item) => item.isProfilePhoto);
  if (!photo?.url) return "/profile/avatar.png";
  return toAbsolutePhotoUrl(photo.url);
};

const currentProfilePhoto = (profile) => {
  const photos = toArray(profile?.photos);
  return photos.find((item) => item.isProfilePhoto) || null;
};

const galleryPhotosOf = (profile) => {
  const photos = toArray(profile?.photos);
  return photos
    .filter((item) => !item.isProfilePhoto)
    .map((item) => ({
      publicId: item.publicId,
      url: toAbsolutePhotoUrl(item.url),
    }));
};

const isProfilePictureVerified = (profile) => {
  const photo = currentProfilePhoto(profile);
  const photoId = photo?.publicId || photo?.url || "";
  const verification = profile?.profilePictureVerification || {};

  return Boolean(
    photoId &&
      verification.isVerified &&
      verification.profilePicturePublicId === photoId
  );
};

const isAadhaarNumberVerified = (profile) => {
  const aadhaarStatus = String(profile?.aadhaarVerification?.status || "").toUpperCase();
  const hypersignStatus = String(
    profile?.hypersignAadhaarVerification?.status || "",
  ).toUpperCase();
  return aadhaarStatus === "VERIFIED" || hypersignStatus === "VERIFIED";
};

const isProfileVerified = (profile) => {
  return isProfilePictureVerified(profile) && isAadhaarNumberVerified(profile);
};

const addressText = (address) => {
  if (!address) return "";
  return [
    address.addressLine1,
    address.addressLine2,
    address.district,
    address.state || address.stateOrProvince,
    address.postalCode,
    address.country && address.country !== "India" ? address.country : "",
  ]
    .filter(Boolean)
    .join(", ");
};

const displayList = (items) => {
  return toArray(items)
    .map((item) => {
      if (!item) return "";
      if (typeof item === "object") {
        return item.casteName || item.name || item.title || "";
      }
      return item;
    })
    .filter(Boolean)
    .join(", ");
};

const displayTitleList = (items) => {
  return toArray(items)
    .map((item) => titleCase(item))
    .filter(Boolean)
    .join(", ");
};

const missingDetails = (profile, partnerPreference) => {
  const items = [];
  if (!toArray(profile?.photos).length) items.push("Profile Photo missing");
  if (!profile?.family?.fatherName || !profile?.family?.motherName) {
    items.push("Family details incomplete");
  }
  if (!profile?.education?.highestQualification) items.push("Education not added");
  if (!partnerPreference) items.push("Partner preferences missing");
  if (!toArray(profile?.hobbiesAndInterests).length) {
    items.push("Hobbies & Interests not added");
  }
  return items;
};

const parseHeight = (value) => {
  const match = String(value || "").match(/(\d+)'?\s*(\d+)?/);
  if (!match) return undefined;
  return {
    feet: Number(match[1]),
    inches: Number(match[2] || 0),
  };
};

const parseWeight = (value) => {
  const match = String(value || "").match(/(\d+)/);
  if (!match) return undefined;
  return {
    value: Number(match[1]),
    units: "KG",
  };
};

const parseIncome = (value) => {
  const match = String(value || "").match(/(\d+)/);
  return match ? Number(match[1]) : undefined;
};

const parseExperience = (value) => {
  const match = String(value || "").match(/(\d+)/);
  return match ? Number(match[1]) : undefined;
};

const parsePreferredAge = (value) => {
  const match = String(value || "").match(/(\d+)\D+(\d+)/);
  if (!match) return undefined;
  return {
    min: Number(match[1]),
    max: Number(match[2]),
  };
};

const parseDateInput = (value) => {
  const text = String(value || "").trim();
  if (!text) return undefined;
  const gb = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (gb) return `${gb[3]}-${gb[2].padStart(2, "0")}-${gb[1].padStart(2, "0")}`;
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

const parseEnumText = (value) => {
  if (!value) return undefined;
  return String(value).trim().toUpperCase().replace(/\s+/g, "_");
};

const addressValue = (value) => String(value ?? "").trim();

const isNriAddress = (address) => address?.residenceType === "NRI";

const applyAddressEditFields = (target, prefix, address = {}) => {
  target[`${prefix}IsNri`] = isNriAddress(address);
  target[`${prefix}AddressLine1`] = address.addressLine1 || "";
  target[`${prefix}AddressLine2`] = address.addressLine2 || "";
  target[`${prefix}District`] = address.district || "";
  target[`${prefix}State`] = address.state || "";
  target[`${prefix}Country`] = address.country || "";
  target[`${prefix}StateOrProvince`] = address.stateOrProvince || "";
  target[`${prefix}PostalCode`] = address.postalCode || "";
};

const addressEditFields = (address = {}) => {
  const edit = {
    sameAsCurrent: Boolean(address.permanent?.sameAsCurrent),
  };
  applyAddressEditFields(edit, "current", address.current);
  applyAddressEditFields(edit, "permanent", address.permanent);
  return edit;
};

const buildAddressPart = (form, prefix) => {
  const isNri = Boolean(form[`${prefix}IsNri`]);

  return {
    residenceType: isNri ? "NRI" : "INDIA",
    addressLine1: addressValue(form[`${prefix}AddressLine1`]),
    addressLine2: addressValue(form[`${prefix}AddressLine2`]),
    district: isNri ? "" : addressValue(form[`${prefix}District`]),
    state: isNri ? "" : addressValue(form[`${prefix}State`]),
    country: isNri ? addressValue(form[`${prefix}Country`]) : "India",
    stateOrProvince: isNri ? addressValue(form[`${prefix}StateOrProvince`]) : "",
    postalCode: isNri ? addressValue(form[`${prefix}PostalCode`]) : "",
  };
};

const buildAddressPayload = (form) => {
  const current = buildAddressPart(form, "current");

  return {
    current,
    permanent: form.sameAsCurrent
      ? { ...current, sameAsCurrent: true }
      : { ...buildAddressPart(form, "permanent"), sameAsCurrent: false },
  };
};

const allHobbies = hobbyGroups.flatMap((group) => group.options);

export const normalizeProfileResponse = (data) => {
  const user = data?.user || {};
  const profile = data?.profile || {};
  const preference = data?.partnerPreference || data?.partnerPrefrence || null;
  const basic = profile.basicInfo || {};
  const casteName = basic.customCasteName || basic.caste?.casteName || "";
  const fullName = [basic.firstName || user.firstName, basic.lastName || user.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return {
    raw: data,
    name: fullName || "My Profile",
    profileCode: user.profileCode || "",
    photo: profilePhotoUrl(profile),
    galleryPhotos: galleryPhotosOf(profile),
    verified: isProfileVerified(profile),
    profilePictureVerified: isProfilePictureVerified(profile),
    aadhaarNumberVerified: isAadhaarNumberVerified(profile),
    profilePictureVerification:
      profile?.profilePictureVerification || null,
    currentPlan: "Free Plan",
    about: profile.about?.aboutMe || "",
    summary: {
      dateOfBirth: formatDate(basic.dob),
      religion: basic.religion || "-",
      caste: casteName || "-",
      subCaste: basic.subCaste || "-",
      maritalStatus: titleCase(basic.maritalStatus) || "-",
      profileType: profileTypeFromGender(basic.gender) || "-",
    },
    missingDetails: missingDetails(profile, preference),
    contact: {
      whatsapp: user.mobile || "-",
      phone: user.mobile || "-",
      email: user.email || "-",
      presentAddress: addressText(profile.address?.current),
      permanentAddress: addressText(profile.address?.permanent),
    },
    basic: {
      firstName: basic.firstName || user.firstName || "",
      lastName: basic.lastName || user.lastName || "",
      gender: titleCase(basic.gender),
      profileType: profileTypeFromGender(basic.gender),
      dateOfBirth: formatDate(basic.dob),
      height: formatHeight(basic.height),
      weight: formatWeight(basic.weight),
      maritalStatus: titleCase(basic.maritalStatus),
      rashi: titleCase(profile.horoscopeDetail?.rashi),
      nakshatra: profile.horoscopeDetail?.nakshatra || "",
    },
    community: {
      religion: basic.religion || "",
      caste: casteName || "",
      subCaste: basic.subCaste || "",
    },
    personal: {
      dateOfBirth: formatDate(basic.dob),
      height: formatHeight(basic.height),
      weight: formatWeight(basic.weight),
      diet: titleCase(profile.lifestyle?.diet),
      lifestyle: [
        profile.lifestyle?.smoking ? `${titleCase(profile.lifestyle.smoking)} smoker` : "",
        profile.lifestyle?.drinking ? `${titleCase(profile.lifestyle.drinking)} drinker` : "",
      ].filter(Boolean).join(" - "),
      rashi: titleCase(profile.horoscopeDetail?.rashi),
      presentAddress: addressText(profile.address?.current),
      permanentAddress: addressText(profile.address?.permanent),
      nakshatra: profile.horoscopeDetail?.nakshatra || "",
    },
    lifestyleHealth: {
      diet: titleCase(profile.lifestyle?.diet),
      smoking: titleCase(profile.lifestyle?.smoking),
      drinking: titleCase(profile.lifestyle?.drinking),
      healthCondition:
        profile.healthDisclosure?.hasCondition === true
          ? "Yes"
          : profile.healthDisclosure?.hasCondition === false
            ? "No"
            : "",
      healthConditionDetails: profile.healthDisclosure?.details || "",
    },
    hobbies: {
      selectedHobbies: displayList(profile.hobbiesAndInterests),
    },
    employment: {
      profession: profile.employment?.designation || "",
      companyName: profile.employment?.companyName || "",
      annualIncome: formatIncomeSlab(profile.employment?.annualIncome),
      experience: formatExperience(
        profile.employment?.totalExperienceYears,
        profile.employment?.totalExperienceMonths,
      ),
      workLocation: profile.employment?.companyLocation || "",
      companyType: titleCase(profile.employment?.employedType),
      jobType: titleCase(profile.employment?.jobType),
      typeOfBusiness: titleCase(profile.employment?.typeOfBusiness),
      linkedin: profile.employment?.linkedInProfile || "",
    },
    education: {
      highestQualification: profile.education?.highestQualification || "",
      college: profile.education?.college || "",
    },
    family: {
      fatherName: profile.family?.fatherName || "",
      fatherOccupation: profile.family?.fatherOccupation || "",
      brothers: profile.family?.brothers ?? "",
      motherName: profile.family?.motherName || "",
      motherOccupation: profile.family?.motherOccupation || "",
      sister: profile.family?.sisters ?? "",
    },
        partnerPreferences: {
      preferredCaste: displayList(preference?.caste),
      preferredSubcaste: displayList(preference?.subCaste),
      preferredEducation: displayList(preference?.education),
      preferredMaritalStatus: displayTitleList(preference?.maritalStatus),
      preferredResident: displayList(preference?.ressident || preference?.resident),
      preferredAge: preference?.ageRange
        ? `${preference.ageRange.min || ""}-${preference.ageRange.max || ""}`
        : "",
    },
    editLocks: profile.editLocks || {},
    changeRequests: profile.changeRequests || [],
    recentlyUpdated: profile.recentlyUpdated || { flagged: false, fields: [] },
    edit: {
      about: profile.about?.aboutMe || "",
      firstName: basic.firstName || user.firstName || "",
      lastName: basic.lastName || user.lastName || "",
      gender: basic.gender || "",
      profileType: profileTypeFromGender(basic.gender) || "",
      dateOfBirth: basic.dob ? new Date(basic.dob).toISOString().slice(0, 10) : "",
      weight: basic.weight?.value ? String(basic.weight.value) : "",
      heightFeet: basic.height?.feet ? String(basic.height.feet) : "",
      heightInches:
        basic.height?.inches === 0 || basic.height?.inches
          ? String(basic.height.inches)
          : "",
      maritalStatus: basic.maritalStatus || "",
      rashi: profile.horoscopeDetail?.rashi || "",
      nakshatra: profile.horoscopeDetail?.nakshatra || "",
      caste: basic.caste?._id || basic.caste || "",
      customCasteName: basic.customCasteName || "",
      isCustomCaste: Boolean(basic.customCasteName),
      subCaste: basic.subCaste || "",
      religion: basic.religion || "",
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
      mobile: user.mobile || "",
      email: user.email || "",
      ...addressEditFields(profile.address),
      profession: profile.employment?.designation || "",
      companyName: profile.employment?.companyName || "",
      companyType: profile.employment?.employedType || "",
      jobType: profile.employment?.jobType || "",
      typeOfBusiness: profile.employment?.typeOfBusiness || "",
      annualIncome: profile.employment?.annualIncome || "",
      isCustomIncome: false,
      workLocation: profile.employment?.companyLocation || "",
      totalExperienceYears: profile.employment?.totalExperienceYears
        ? String(profile.employment.totalExperienceYears)
        : "",
      totalExperienceMonths: profile.employment?.totalExperienceMonths
        ? String(profile.employment.totalExperienceMonths)
        : "",
      isCustomExperience: false,
      linkedin: profile.employment?.linkedInProfile || "",
      highestQualification: profile.education?.highestQualification || "",
      university: profile.education?.college || "",
      fatherName: profile.family?.fatherName || "",
      fatherOccupation: profile.family?.fatherOccupation || "",
      motherName: profile.family?.motherName || "",
      motherOccupation: profile.family?.motherOccupation || "",
      brother: String(profile.family?.brothers ?? ""),
      sister: String(profile.family?.sisters ?? ""),
      hobbies: allHobbies,
      selectedHobbies: toArray(profile.hobbiesAndInterests),
      preferredAgeMin: preference?.ageRange?.min ? String(preference.ageRange.min) : "",
      preferredAgeMax: preference?.ageRange?.max ? String(preference.ageRange.max) : "",
      preferredCaste: displayList(preference?.caste),
      preferredSubCaste: displayList(preference?.subCaste),
      preferredCasteIds: toArray(preference?.caste).map((item) => item?._id || item).filter(Boolean),
      preferredSubCasteValues: toArray(preference?.subCaste),
      preferredEducationValues: toArray(preference?.education),
      preferredMaritalStatusValues: toArray(preference?.maritalStatus),
      preferredResidentValues: toArray(preference?.ressident),
    },
  };
};

export const getUserProfile = async () => {
  const data = await request("/profile");
  return normalizeProfileResponse(data);
};

export const updateUserProfile = async (form) => {
  const profilePayload = {
    firstName: form.firstName?.trim() || undefined,
    lastName: form.lastName?.trim() || undefined,
    caste: form.isCustomCaste ? undefined : form.caste || undefined,
    customCasteName: form.isCustomCaste ? form.caste?.trim() : undefined,
        subCaste: form.subCaste || undefined,
    isCustomCaste: form.isCustomCaste,
    religion: form.religion || undefined,
    gender: parseEnumText(form.gender),
    dob: parseDateInput(form.dateOfBirth),
    maritalStatus: parseEnumText(form.maritalStatus),
    height:
      form.heightFeet || form.heightInches
        ? {
            feet: Number(form.heightFeet || 0),
            inches: Number(form.heightInches || 0),
          }
        : parseHeight(form.height),
    weight: form.weight
      ? {
          value: Number(form.weight),
          units: "KG",
        }
      : parseWeight(form.weight),
    horoscopeDetail: {
      rashi: form.rashi || undefined,
      nakshatra: form.nakshatra || undefined,
    },
    hobbiesAndInterests: form.selectedHobbies,
    education: {
      highestQualification: form.highestQualification,
      college: form.university,
    },
    employment: {
      employedType: form.companyType || undefined,
      jobType:
        form.companyType === "GOVERNMENT" || form.companyType === "SEMI_GOVERNMENT"
          ? form.jobType || undefined
          : undefined,
      companyName: form.companyName,
      designation: form.profession,
      typeOfBusiness: form.typeOfBusiness,
      annualIncome: form.annualIncome || undefined,
      companyLocation: form.workLocation,
      totalExperienceYears: form.totalExperienceYears ? Number(form.totalExperienceYears) : undefined,
      totalExperienceMonths: form.totalExperienceMonths ? Number(form.totalExperienceMonths) : undefined,
      linkedInProfile: form.linkedin,
    },
    family: {
      fatherName: form.fatherName,
      fatherOccupation: form.fatherOccupation,
      motherName: form.motherName,
      motherOccupation: form.motherOccupation,
      brothers: Number(form.brother || 0),
      sisters: Number(form.sister || 0),
    },
    about: {
      aboutMe: form.about,
    },
    lifestyle: {
      diet: form.diet || undefined,
      smoking: form.smoking || undefined,
      drinking: form.drinking || undefined,
    },
    address: buildAddressPayload(form),
  };

  if (form.healthCondition) {
    profilePayload.healthDisclosure = {
      hasCondition: form.healthCondition === "YES",
      details:
        form.healthCondition === "YES"
          ? form.healthConditionDetails?.trim()
          : undefined,
    };
  }

  const cleanedProfilePayload = JSON.parse(JSON.stringify(profilePayload));
  await request("/profile", {
    method: "PATCH",
    body: JSON.stringify(cleanedProfilePayload),
  });

  const preferencePayload = {
    ageRange:
      form.preferredAgeMin || form.preferredAgeMax
        ? {
            min: form.preferredAgeMin ? Number(form.preferredAgeMin) : undefined,
            max: form.preferredAgeMax ? Number(form.preferredAgeMax) : undefined,
          }
        : parsePreferredAge(form.preferredAge),
    caste: form.preferredCasteIds || undefined,
    subCaste: form.preferredSubCasteValues || undefined,
    education: form.preferredEducationValues || undefined,
    maritalStatus: form.preferredMaritalStatusValues || undefined,
    ressident: form.preferredResidentValues || undefined,
  };

  await request("/partner-preference", {
    method: "PUT",
    body: JSON.stringify(JSON.parse(JSON.stringify(preferencePayload))),
  });

  return getUserProfile();
};

export const uploadProfilePhoto = async (file) => {
  const formData = new FormData();
  formData.append("profilePhoto", file);

  const data = await request("/profile-photo", {
    method: "POST",
    body: formData,
  });

  return normalizeProfileResponse(data);
};

export const uploadGalleryPhoto = async (file) => {
  const formData = new FormData();
  formData.append("galleryPhoto", file);

  const data = await request("/gallery-photo", {
    method: "POST",
    body: formData,
  });

  return normalizeProfileResponse(data);
};

export const replaceGalleryPhoto = async (publicId, file) => {
  const formData = new FormData();
  formData.append("galleryPhoto", file);
  formData.append("replacePublicId", publicId);

  const data = await request("/gallery-photo", {
    method: "POST",
    body: formData,
  });

  return normalizeProfileResponse(data);
};

export const deleteGalleryPhoto = async (publicId) => {
  const data = await request(`/gallery-photo/${encodeURIComponent(publicId)}`, {
    method: "DELETE",
  });

  return normalizeProfileResponse(data);
};

export const createProfilePictureVerificationSession = async () => {
  return apiRequest({
    url: "/facetec/profile-picture/start",
    method: "POST",
  });
};

export const completeProfilePictureVerification = async (
  externalDatabaseRefID,
) => {
  const data = await apiRequest({
    url: "/facetec/profile-picture/complete",
    method: "POST",
    body: JSON.stringify({ externalDatabaseRefID }),
  });

  return {
    profile: normalizeProfileResponse(data),
    verification: data?.verification || null,
  };
};

export const startFaceLivenessSession = async () => {
  return apiRequest({
    url: "/face-verification/liveness/start",
    method: "POST",
  });
};

export const getFaceLivenessResult = async (sessionId) => {
  return apiRequest({
    url: `/face-verification/liveness/result/${sessionId}`,
    method: "GET",
  });
};

// Surepass selfie check: the server checks liveness, then matches the selfie
// with the profile photo. 90s timeout so a slow check doesn't hang forever.
const SELFIE_VERIFY_TIMEOUT_MS = 90000;

const selfieFormData = (selfieBlob) => {
  const formData = new FormData();
  formData.append("client", "web");
  formData.append("selfie", selfieBlob, `selfie_${Date.now()}.jpg`);
  return formData;
};

// "live" (AWS live check) or "selfie" (selfie check) for this member.
export const getFaceVerificationProvider = async () => {
  return apiRequest({
    url: "/face-verification/provider",
    method: "GET",
  });
};

export const verifySelfiePhoto = async (selfieBlob) => {
  return apiRequest({
    url: "/face-verification/photo-compare",
    method: "POST",
    body: selfieFormData(selfieBlob),
    timeout: SELFIE_VERIFY_TIMEOUT_MS,
  });
};

export const verifySharedSelfiePhoto = async (token, selfieBlob) => {
  return apiRequest({
    url: `/face-verification/shared/${token}/photo-compare`,
    method: "POST",
    body: selfieFormData(selfieBlob),
    timeout: SELFIE_VERIFY_TIMEOUT_MS,
  });
};

export const createVerificationShareLink = async () => {
  return apiRequest({
    url: "/face-verification/share-link",
    method: "POST",
  });
};

export const validateShareToken = async (token) => {
  return apiRequest({
    url: `/face-verification/shared/${token}/validate`,
    method: "GET",
  });
};

export const startSharedFaceLivenessSession = async (token) => {
  return apiRequest({
    url: `/face-verification/shared/${token}/liveness/start`,
    method: "POST",
  });
};

export const getSharedFaceLivenessResult = async (token, sessionId) => {
  return apiRequest({
    url: `/face-verification/shared/${token}/liveness/result/${sessionId}`,
    method: "GET",
  });
};

export const requestSharedAadhaarOtp = async (token, aadhaarNumber, mobileNumber) => {
  return apiRequest({
    url: `/face-verification/shared/${token}/aadhaar/otp/request`,
    method: "POST",
    body: JSON.stringify({ aadhaarNumber, mobileNumber }),
  });
};

export const confirmSharedAadhaarOtp = async (token, otp) => {
  return apiRequest({
    url: `/face-verification/shared/${token}/aadhaar/otp/confirm`,
    method: "POST",
    body: JSON.stringify({ otp }),
  });
};

export const getCommunityOptions = async () => {
  const [casteData, religionData] = await Promise.all([
    apiRequest({ url: "/caste/options" }),
    apiRequest({ url: "/caste/religions" }),
  ]);
  return {
    castes: casteData?.castes || [],
    religions: religionData?.religions || [],
  };
};
