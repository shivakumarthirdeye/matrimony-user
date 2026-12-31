import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import {
  addInterest,
  getAllInterestedProfiles,
  removeInterest as deleteInterest,
} from "../home/homeService";
import { InterestContext } from "./interestContext";

const getProfileId = (profile) => String(profile?.profileId || profile?.id || profile?._id || "");

const mergeProfile = (profiles, profile) => {
  if (!profile?.profileId) return profiles;
  if (profiles.some((item) => item.profileId === profile.profileId)) return profiles;
  return [{ ...profile, interested: true }, ...profiles];
};

export const InterestProvider = () => {
  const routeData = useOutletContext();
  const [profiles, setProfiles] = useState([]);
  const [interestIds, setInterestIds] = useState([]);
  const [interestCount, setInterestCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [interestError, setInterestError] = useState("");
  const [savingIds, setSavingIds] = useState([]);
  const [removingIds, setRemovingIds] = useState([]);
  const [navbarCelebrating, setNavbarCelebrating] = useState(false);

  const refreshInterests = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setInterestError("");

    try {
      const result = await getAllInterestedProfiles();
      setProfiles(result.profiles);
      setInterestIds(result.profiles.map((profile) => String(profile.profileId)));
      setInterestCount(Number(result.pagination?.total ?? result.profiles.length));
      return result;
    } catch (error) {
      setInterestError(error.message || "Unable to load interested profiles.");
      throw error;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const timer = window.setTimeout(() => {
      refreshInterests().catch(() => {
        if (ignore) return;
        setProfiles([]);
        setInterestIds([]);
        setInterestCount(0);
      });
    }, 0);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [refreshInterests]);

  const celebrateNavbar = useCallback(() => {
    setNavbarCelebrating(true);
    window.setTimeout(() => setNavbarCelebrating(false), 1200);
  }, []);

  const saveInterest = useCallback(async (profile) => {
    const profileId = getProfileId(profile);
    if (!profileId) throw new Error("Profile is unavailable for saving.");

    if (interestIds.includes(profileId)) {
      return { alreadySaved: true };
    }

    if (savingIds.includes(profileId)) {
      return { pending: true };
    }

    setSavingIds((current) => [...current, profileId]);

    try {
      const result = await addInterest(profileId);
      const wasAlreadySaved = Boolean(result?.alreadySaved);

      setInterestIds((current) => (current.includes(profileId) ? current : [...current, profileId]));
      setProfiles((current) => mergeProfile(current, profile));
      if (!wasAlreadySaved) setInterestCount((current) => current + 1);
      celebrateNavbar();

      // The local update is instant; this background refresh keeps the UI aligned with the backend.
      refreshInterests({ silent: true }).catch(() => {});
      return result;
    } finally {
      setSavingIds((current) => current.filter((id) => id !== profileId));
    }
  }, [celebrateNavbar, interestIds, refreshInterests, savingIds]);

  const removeInterest = useCallback(async (profile) => {
    const profileId = getProfileId(profile);
    if (!profileId) throw new Error("Profile is unavailable for removal.");

    if (removingIds.includes(profileId)) {
      return { pending: true };
    }

    const wasListed = interestIds.includes(profileId);
    setRemovingIds((current) => [...current, profileId]);

    try {
      const result = await deleteInterest(profileId);

      setInterestIds((current) => current.filter((id) => id !== profileId));
      setProfiles((current) =>
        current.filter((item) => getProfileId(item) !== profileId),
      );
      if (wasListed) setInterestCount((current) => Math.max(current - 1, 0));

      refreshInterests({ silent: true }).catch(() => {});
      return result;
    } finally {
      setRemovingIds((current) => current.filter((id) => id !== profileId));
    }
  }, [interestIds, refreshInterests, removingIds]);

  const value = useMemo(() => ({
    profiles,
    interestCount,
    loading,
    interestError,
    navbarCelebrating,
    refreshInterests,
    saveInterest,
    removeInterest,
    isInterested: (profileId) => interestIds.includes(String(profileId)),
    isSavingInterest: (profileId) => savingIds.includes(String(profileId)),
    isRemovingInterest: (profileId) => removingIds.includes(String(profileId)),
  }), [interestCount, interestError, interestIds, loading, navbarCelebrating, profiles, refreshInterests, removeInterest, removingIds, saveInterest, savingIds]);

  return (
    <InterestContext.Provider value={value}>
      <Outlet context={routeData} />
    </InterestContext.Provider>
  );
};
