const unwrapMembership = (membership) => {
  if (
    membership &&
    typeof membership === "object" &&
    Object.prototype.hasOwnProperty.call(membership, "success") &&
    Object.prototype.hasOwnProperty.call(membership, "data")
  ) {
    return membership.data || null;
  }

  return membership || null;
};

const getMembershipPlanName = (membership) =>
  membership?.planSnapshot?.planName ||
  membership?.plan?.planName ||
  membership?.plan?.name ||
  membership?.planName ||
  "";

const isFreePlanName = (planName) =>
  String(planName || "").trim().toLowerCase() === "free plan";

const getRemainingUnlocks = (access) => {
  const remaining = Number(access?.profileUnlocksRemaining || 0);
  return Number.isFinite(remaining) ? Math.max(remaining, 0) : 0;
};

const formatValidUntil = (date) => {
  if (!date) return "";

  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "";

  return `Valid until ${value.toLocaleDateString("en-IN")}`;
};

const getNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const hasPaidMembership = (membership) => {
  if (!membership) return false;

  const planName = getMembershipPlanName(membership);
  if (isFreePlanName(planName)) return false;

  const amount = getNumber(
    membership.amount ??
      membership.planSnapshot?.price ??
      membership.plan?.price ??
      membership.price,
  );
  const accessLimit = getNumber(
    membership.planSnapshot?.accessLimit ??
      membership.plan?.accessLimit ??
      membership.accessLimit,
  );

  if (!planName && (amount === 0 || accessLimit === 0)) return false;

  return Boolean(planName || membership._id || membership.id);
};

export const buildMembershipSummary = (membershipValue, accessValue) => {
  const membership = unwrapMembership(membershipValue);
  const remaining = getRemainingUnlocks(accessValue);
  const paidMembership = hasPaidMembership(membership);

  return {
    plan: paidMembership ? getMembershipPlanName(membership) || "Membership Plan" : "Free Plan",
    cta: paidMembership ? "View membership" : "Upgrade Now",
    remaining,
    hasPaidPlan: paidMembership,
    validUntilLabel: paidMembership ? formatValidUntil(membership?.endDate) : "",
    unlocksLabel: paidMembership
      ? `${remaining} profile unlock${remaining === 1 ? "" : "s"} remaining`
      : " ",
  };
};
