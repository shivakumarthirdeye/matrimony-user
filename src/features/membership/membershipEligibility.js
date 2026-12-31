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

export const getMembershipPlanName = (membership) =>
  unwrapMembership(membership)?.planSnapshot?.planName ||
  unwrapMembership(membership)?.plan?.planName ||
  unwrapMembership(membership)?.plan?.name ||
  unwrapMembership(membership)?.planName ||
  "";

export const canVerifyProfilePhotoWithMembership = () => true;

export const getMembershipPlanDisplayName = (membership) =>
  getMembershipPlanName(membership) || "Free Plan";
