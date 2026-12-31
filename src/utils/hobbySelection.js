import { hobbyGroups } from "../onboarding/onboardingOptions";

// Client rule: at most 3 picks per section (its "Others" chip included).
export const HOBBY_GROUP_LIMIT = 3;

export const hobbyLimitMessage = (groupTitle) =>
  `You can select only ${HOBBY_GROUP_LIMIT} hobbies from ${groupTitle}.`;

const namedCount = (hobbies, group) =>
  hobbies.filter((hobby) => hobby !== "Others" && group.options.includes(hobby)).length;

export const countInGroup = (hobbies, othersActiveGroups, group) =>
  namedCount(hobbies, group) + (othersActiveGroups.has(group.title) ? 1 : 0);

// A saved "Others" never recorded which section it came from. Show it in
// the first section that still has room, so it takes one slot -- not one
// slot in every section, which would wrongly block picks elsewhere.
export const initialOthersGroups = (hobbies) => {
  if (!hobbies.includes("Others")) return new Set();
  const withRoom = hobbyGroups.find((group) => namedCount(hobbies, group) < HOBBY_GROUP_LIMIT);
  return new Set([(withRoom || hobbyGroups[0]).title]);
};

// The chip the user just turned on in this section, if any.
export const addedChip = (previous, next) => next.find((item) => !previous.includes(item));
