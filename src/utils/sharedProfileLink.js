// Shared profile links are this web app's own View Profile address,
// e.g. https://user.shubhakalyana.com/user/<userId>, shared from the web app
// or the mobile app. Someone who opens one while logged out is sent to the
// landing site to log in or sign up; the profile is remembered here (this
// browser only, for a while) and opened right after they log in.
const STORAGE_KEY = "sharedProfileReturn";
const KEEP_FOR_MS = 30 * 60 * 1000;
// Only a real View Profile path may be stored, so this can't be used to
// send anyone elsewhere after login.
const PROFILE_PATH = /^\/user\/[a-f0-9]{24}$/i;

export const buildSharedProfileUrl = (userId) =>
  `${window.location.origin}/user/${encodeURIComponent(String(userId || ""))}`;

export const rememberSharedProfile = (pathname) => {
  const path = String(pathname || "").replace(/\/+$/, "");
  if (!PROFILE_PATH.test(path)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ path, savedAt: Date.now() }));
  } catch {
    // Storage blocked (private mode etc.): they just land on Home after login.
  }
};

// Returns the remembered profile path once (and forgets it), or "".
export const takeSharedProfile = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    window.localStorage.removeItem(STORAGE_KEY);
    if (!saved || Date.now() - Number(saved.savedAt) > KEEP_FOR_MS) return "";
    return PROFILE_PATH.test(saved.path) ? saved.path : "";
  } catch {
    return "";
  }
};
