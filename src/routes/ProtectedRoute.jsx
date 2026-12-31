import { useCallback, useEffect, useRef, useState } from "react";
import { matchPath, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser } from "../lib/authApi";
import { getHomeDashboard } from "../features/home/homeService";
import { getUserProfile } from "../features/profile/profileService";
import { getActiveMembership } from "../features/membership/membershipService";
import { LogoLoading } from "../components/ui/Skeleton";
import VerificationPromptModal from "../features/verification/VerificationPromptModal";
import {
  getVerificationPromptStatus,
  VERIFICATION_PROMPT_EVENT,
} from "../features/verification/verificationPrompt";
import NetworkErrorPage from "../components/ui/NetworkErrorPage";
import { rememberSharedProfile, takeSharedProfile } from "../utils/sharedProfileLink";

const MAIN_APP_URL = import.meta.env.VITE_MAIN_APP_URL || "http://localhost:3000";
const SESSION_CACHE_KEY = "matrimonyUserSession";
const SESSION_CACHE_TTL = 5 * 60 * 1000;
const HOME_PROMPT_PATHS = new Set(["/", "/dashboard"]);

const readCachedSession = () => {
  try {
    const cached = JSON.parse(window.sessionStorage.getItem(SESSION_CACHE_KEY) || "null");
    if (!cached?.user || Date.now() - cached.cachedAt > SESSION_CACHE_TTL) return null;
    return cached;
  } catch {
    return null;
  }
};

const writeCachedSession = (user, profile) => {
  window.sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify({ user, profile, cachedAt: Date.now() }));
};

const clearCachedSession = () => window.sessionStorage.removeItem(SESSION_CACHE_KEY);

// Pages a member still has to reach while the verification gate is up:
// the selfie check, and Edit Profile in case the photo must be changed
// before the selfie can match it. Every other page is covered.
const VERIFICATION_ALLOWED_PATHS = new Set([
  "/profile/verify-picture-aws",
  "/profile/verify-picture",
  "/profile/edit",
]);

const normalizePromptPath = (pathname) => pathname.replace(/\/+$/, "") || "/";
const isHomePromptPath = (pathname) =>
  HOME_PROMPT_PATHS.has(normalizePromptPath(pathname));

const hasMembershipField = (value) =>
  Boolean(
    value &&
      [
        value,
        value.raw,
        value.profile,
        value.raw?.profile,
      ].some((item) =>
        item &&
        (Object.prototype.hasOwnProperty.call(item, "activeMembership") ||
          Object.prototype.hasOwnProperty.call(item, "membership"))
      )
  );

const loadPromptMembership = async (profileData) => {
  if (hasMembershipField(profileData)) return undefined;

  try {
    return await getActiveMembership();
  } catch {
    return null;
  }
};

const ProtectedRoute = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const cachedSession = readCachedSession();
  const [sessionChecked, setSessionChecked] = useState(() => Boolean(cachedSession));
  const [currentUser, setCurrentUser] = useState(() => cachedSession?.user || null);
  const [headerProfile, setHeaderProfile] = useState(() => cachedSession?.profile || null);
  const [loadingData, setLoadingData] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [sessionNetworkError, setSessionNetworkError] = useState(false);
  const [verificationPrompt, setVerificationPrompt] = useState(null);
  const lastFocusProfileRefreshAt = useRef(0);
  const isProfileRoute = Boolean(matchPath("/profile/*", location.pathname));
  const isHomeRoute = isHomePromptPath(location.pathname);

  const onVerificationAllowedPath = VERIFICATION_ALLOWED_PATHS.has(
    normalizePromptPath(location.pathname)
  );

  // Paid plan but photo / Aadhaar not verified: the gate covers every page
  // and cannot be closed; it goes away only when both are verified.
  const openVerificationPrompt = useCallback(async ({ profileData } = {}) => {
    const promptProfile = profileData || await getUserProfile();
    const promptMembership = await loadPromptMembership(promptProfile);
    const status = getVerificationPromptStatus(promptProfile, promptMembership);

    if (!status.shouldShow) {
      setVerificationPrompt(null);
      return false;
    }

    setVerificationPrompt({ status });
    return true;
  }, []);

  const refreshProfile = useCallback(async () => {
    const profileResult = await getUserProfile();
    setProfile(profileResult);
    setHeaderProfile(profileResult.raw?.profile || null);

    if (verificationPrompt) {
      const promptMembership = await loadPromptMembership(profileResult);
      const status = getVerificationPromptStatus(profileResult, promptMembership);
      setVerificationPrompt((prev) => {
        if (!prev) return prev;
        return status.shouldShow ? { status } : null;
      });
    }

    return profileResult;
  }, [verificationPrompt]);

  useEffect(() => {
    if (!sessionChecked) return undefined;

    const refreshOnReturn = () => {
      if (document.visibilityState !== "visible") return;

      const now = Date.now();
      if (now - lastFocusProfileRefreshAt.current < 30_000) return;

      lastFocusProfileRefreshAt.current = now;
      refreshProfile().catch(() => {});
    };

    window.addEventListener("focus", refreshOnReturn);
    document.addEventListener("visibilitychange", refreshOnReturn);

    return () => {
      window.removeEventListener("focus", refreshOnReturn);
      document.removeEventListener("visibilitychange", refreshOnReturn);
    };
  }, [sessionChecked, refreshProfile]);

  useEffect(() => {
    let ignore = false;
    const timer = window.setTimeout(async () => {
      try {
        const result = await getCurrentUser();
        if (!ignore && result?.user?.status !== "ACTIVE") {
          clearCachedSession();
          rememberSharedProfile(window.location.pathname);
          window.location.replace(MAIN_APP_URL);
          return;
        }
        if (!ignore) {
          writeCachedSession(result.user, result.profile || null);
          setCurrentUser(result.user);
          setHeaderProfile(result.profile || null);
          setSessionChecked(true);
          setSessionNetworkError(false);
        }
      } catch (error) {
        if (ignore) return;

        // A real network failure (backend unreachable/offline) doesn't mean
        // the session is invalid -- don't bounce the user out of the app,
        // show a retry screen instead. Any other error (401/expired/etc.)
        // keeps the existing behavior of sending them to the main site.
        if (error?.isNetworkError) {
          setSessionNetworkError(true);
          return;
        }

        clearCachedSession();
        // Logged out (or session expired) on a shared profile link: keep it
        // so it opens after they log in.
        rememberSharedProfile(window.location.pathname);
        window.location.replace(MAIN_APP_URL);
      }
    }, 0);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Back from logging in after opening a shared profile link: the landing
  // site always returns to Home, so open that profile now. The remembered
  // link is used up on the first check either way.
  useEffect(() => {
    if (!sessionChecked) return;
    const sharedProfilePath = takeSharedProfile();
    if (sharedProfilePath && isHomePromptPath(location.pathname)) {
      navigate(sharedProfilePath, { replace: true });
    }
  }, [sessionChecked, location.pathname, navigate]);

  // Check on the first page after login (any page, not just Home), again
  // on every Home visit, and on every page change while the gate is up
  // (e.g. back from the selfie page, to see whether that finished it).
  const verificationGated = Boolean(verificationPrompt);
  const verificationCheckKey = isHomeRoute || verificationGated ? location.key : "";
  useEffect(() => {
    if (!sessionChecked) return undefined;

    const timer = window.setTimeout(() => {
      openVerificationPrompt().catch(() => {});
    }, 0);

    return () => window.clearTimeout(timer);
  }, [verificationCheckKey, openVerificationPrompt, sessionChecked]);

  useEffect(() => {
    const onVerificationPrompt = () => {
      openVerificationPrompt().catch(() => {});
    };

    window.addEventListener(VERIFICATION_PROMPT_EVENT, onVerificationPrompt);
    return () => window.removeEventListener(VERIFICATION_PROMPT_EVENT, onVerificationPrompt);
  }, [openVerificationPrompt]);

  useEffect(() => {
    if (!sessionChecked) return undefined;

    let ignore = false;
    const timer = window.setTimeout(async () => {
      try {
        setLoadError("");
        setLoadingData(true);
        if (!dashboard) {
          const dashboardResult = await getHomeDashboard(
            currentUser,
            headerProfile?.basicInfo?.gender,
          );
          if (!ignore) setDashboard(dashboardResult);
        }
        if (isProfileRoute) {
          const profileResult = await getUserProfile();
          if (!ignore) {
            setProfile(profileResult);
            setHeaderProfile(profileResult.raw?.profile || null);
          }
        } else if (!ignore) {
          setProfile(null);
        }
      } catch (error) {
        if (!ignore) setLoadError(error.message || "Unable to load your account details.");
      } finally {
        if (!ignore) setLoadingData(false);
      }
    }, 0);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [currentUser, dashboard, isProfileRoute, sessionChecked]);

  if (sessionNetworkError) return <NetworkErrorPage />;
  if (!sessionChecked) return <LogoLoading />;
  if ((!dashboard || (isProfileRoute && !profile)) && loadingData) {
    return <LogoLoading />;
  }
  if (loadError) {
    return <NetworkErrorPage title="Something Went Wrong" message={loadError} />;
  }
  if (!dashboard || (isProfileRoute && !profile)) return null;

  return (
    <>
      <Outlet context={{ dashboard, profile, headerProfile, currentUser, refreshProfile }} />
      <VerificationPromptModal
        open={Boolean(verificationPrompt) && !onVerificationAllowedPath}
        status={verificationPrompt?.status}
        onVerified={refreshProfile}
        userName={profile?.firstName || profile?.name || ""}
      />
    </>
  );
};

export default ProtectedRoute;
