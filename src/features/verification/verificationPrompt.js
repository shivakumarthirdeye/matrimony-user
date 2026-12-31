export const VERIFICATION_PROMPT_EVENT = "matrimony:show-verification-prompt";

const toArray = (value) => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

const getProfile = (value) => value?.raw?.profile || value?.profile || value || {};

const unwrapMembership = (membership) => {
  if (
    membership &&
    Object.prototype.hasOwnProperty.call(membership, "data") &&
    Object.prototype.hasOwnProperty.call(membership, "success")
  ) {
    return membership.data || null;
  }

  return membership || null;
};

const getMembership = (value, override) => {
  if (override !== undefined) return unwrapMembership(override);

  const sources = [value, value?.raw, value?.profile, value?.raw?.profile];
  const activeSource = sources.find((item) =>
    item && Object.prototype.hasOwnProperty.call(item, "activeMembership")
  );
  if (activeSource) return unwrapMembership(activeSource.activeMembership);

  const membershipSource = sources.find((item) =>
    item && Object.prototype.hasOwnProperty.call(item, "membership")
  );
  return unwrapMembership(membershipSource?.membership);
};

const getMembershipPlanName = (membership) => {
  if (typeof membership === "string") return membership;

  return (
    membership?.planSnapshot?.planName ||
    membership?.plan?.planName ||
    membership?.plan?.name ||
    membership?.planName ||
    ""
  );
};

export const hasActivePaidMembership = (value, membershipOverride) => {
  const membership = getMembership(value, membershipOverride);
  if (!membership) return false;

  const planName = getMembershipPlanName(membership);
  if (/\bfree\b/i.test(planName)) return false;

  const status = String(membership.status || "ACTIVE").toUpperCase();
  if (status !== "ACTIVE") return false;

  if (membership.endDate) {
    const endTime = new Date(membership.endDate).getTime();
    if (Number.isFinite(endTime) && endTime <= Date.now()) return false;
  }

  const price = Number(
    membership.amount ??
      membership.planSnapshot?.price ??
      membership.plan?.price ??
      membership.price,
  );

  if (Number.isFinite(price)) return price > 0;

  return Boolean(planName || membership._id || membership.id);
};

const getCurrentProfilePhoto = (profile) => {
  const photos = toArray(profile?.photos);
  return photos.find((photo) => photo?.isProfilePhoto) || photos[0] || null;
};

export const isProfilePictureVerified = (value) => {
  const profile = getProfile(value);
  const profilePhoto = getCurrentProfilePhoto(profile);
  const profilePhotoId = profilePhoto?.publicId || profilePhoto?.url || "";
  const verification = profile?.profilePictureVerification || {};

  return Boolean(
    profilePhotoId &&
      verification.isVerified &&
      verification.profilePicturePublicId === profilePhotoId,
  );
};

export const isAadhaarNumberVerified = (value) => {
  const profile = getProfile(value);
  const aadhaarStatus = String(profile?.aadhaarVerification?.status || "").toUpperCase();
  const hypersignStatus = String(
    profile?.hypersignAadhaarVerification?.status || "",
  ).toUpperCase();

  return aadhaarStatus === "VERIFIED" || hypersignStatus === "VERIFIED";
};

export const isProfileFullyVerified = (value) =>
  isProfilePictureVerified(value) && isAadhaarNumberVerified(value);

export const getVerificationPromptStatus = (value, membership) => {
  const profilePhotoVerified = isProfilePictureVerified(value);
  const aadhaarNumberVerified = isAadhaarNumberVerified(value);
  
  const hasMembershipPlan = hasActivePaidMembership(value, membership);

  return {
    profilePhotoVerified,
    aadhaarNumberVerified,
    hasMembershipPlan,
    shouldShow: hasMembershipPlan && (!profilePhotoVerified || !aadhaarNumberVerified),
  };
};

export const dispatchVerificationPrompt = () => {
  window.dispatchEvent(new CustomEvent(VERIFICATION_PROMPT_EVENT));
};
