import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import { acceptConnectionRequest, getMyConnections, getMyViewedProfiles, getReceivedConnectionRequests, getSentConnectionRequests, sendConnectionRequest } from "../../lib/connectionApi";
import { getNavbarCounts } from "../../lib/navbarCountsApi";
import { CONTACT_VIEWED_EVENT } from "../membership/membershipService";
import { ConnectionContext } from "./connectionContext";
import RequestSuccessModal from "./RequestSuccessModal";
import PendingRequestModal from "./PendingRequestModal";

const ConnectionProvider = () => {
  const routeData = useOutletContext();
  const [sendingIds, setSendingIds] = useState([]);
  const [sentProfileIds, setSentProfileIds] = useState([]);
  const [connectedProfileIds, setConnectedProfileIds] = useState([]);
  const [unlockedProfileIds, setUnlockedProfileIds] = useState([]);
  const [chatUnlockedProfileIds, setChatUnlockedProfileIds] = useState([]);
  const [connectionCount, setConnectionCount] = useState(0);
  const [connectionCountLoading, setConnectionCountLoading] = useState(true);
  const [requestSuccess, setRequestSuccess] = useState(null);
  const [pendingRequest, setPendingRequest] = useState(null);
  // Profile and user ids of everyone whose CONTACT this member has viewed,
  // so each card for that person shows "Profile Viewed" (green) instead of
  // "View Profile" (just opening a profile doesn't count). Loaded from the
  // server, added to the moment a contact is viewed, and re-checked when the
  // tab comes back into view (e.g. a contact viewed in the mobile app).
  const [viewedIds, setViewedIds] = useState(() => new Set());

  const markProfileViewed = useCallback((...ids) => {
    const clean = ids.filter(Boolean).map(String);
    if (!clean.length) return;
    setViewedIds((current) => (clean.every((id) => current.has(id)) ? current : new Set([...current, ...clean])));
  }, []);

  useEffect(() => {
    let ignore = false;
    const load = () =>
      getMyViewedProfiles()
        .then((result) => {
          if (ignore) return;
          const data = result?.data?.profileIds ? result.data : result;
          markProfileViewed(...(data?.profileIds || []), ...(data?.userIds || []));
        })
        .catch(() => {
          // Not critical: cards just show "View Profile" until the next load.
        });

    // A contact was just viewed somewhere in the app: turn that person's
    // cards green now, then reload so cards that only know their user id
    // update too.
    const onContactViewed = (event) => {
      markProfileViewed(event?.detail?.profileId);
      load();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };

    load();
    window.addEventListener(CONTACT_VIEWED_EVENT, onContactViewed);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      ignore = true;
      window.removeEventListener(CONTACT_VIEWED_EVENT, onContactViewed);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [markProfileViewed]);

  const isProfileViewed = useCallback(
    (...ids) => ids.some((id) => id && viewedIds.has(String(id))),
    [viewedIds],
  );

  const refreshConnectionStatus = useCallback(async () => {
    setConnectionCountLoading(true);
    try {
      const [sentResult, connectionResult, navbarCounts] = await Promise.all([
        getSentConnectionRequests({ status: "PENDING", limit: 50 }),
        getMyConnections({ limit: 50 }),
        getNavbarCounts().catch(() => null),
      ]);

      setSentProfileIds((sentResult.requests || []).map((request) => String(request.toProfileId || request.profile?._id)));
      setConnectedProfileIds(
        (connectionResult.connections || [])
          .map((connection) => connection.otherProfileId || connection.profile?._id)
          .filter(Boolean)
          .map(String),
      );
      setUnlockedProfileIds(
        (connectionResult.connections || [])
          .filter((connection) => connection.isContactUnlocked)
          .map((connection) => connection.otherProfileId || connection.profile?._id)
          .filter(Boolean)
          .map(String),
      );
      setChatUnlockedProfileIds(
        (connectionResult.connections || [])
          .filter((connection) => connection.isChatUnlocked)
          .map((connection) => connection.otherProfileId || connection.profile?._id)
          .filter(Boolean)
          .map(String),
      );
      setConnectionCount(Number(navbarCounts?.connectionCount ?? connectionResult.pagination?.total ?? connectionResult.connections?.length ?? 0));
      return { sentResult, connectionResult, navbarCounts };
    } finally {
      setConnectionCountLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const timer = window.setTimeout(async () => {
      try {
        if (!ignore) await refreshConnectionStatus();
      } catch {
        // Request status will be fetched again when the Connections page opens.
        if (!ignore) setConnectionCountLoading(false);
      }
    }, 0);
    return () => { ignore = true; window.clearTimeout(timer); };
  }, [refreshConnectionStatus]);

  const sendRequest = useCallback(async (profile) => {
    const profileId = profile?.profileId || profile?.id || profile?._id;
    if (!profileId) throw new Error("Profile is unavailable for connection request.");
    setSendingIds((items) => [...items, String(profileId)]);
    try {
      let request;
      try {
        request = await sendConnectionRequest(profileId);
      } catch (error) {
        if (error.status !== 409 || !/pending connection request/i.test(error.message)) throw error;

        const received = await getReceivedConnectionRequests({ status: "PENDING", limit: 50 });
        const matchingRequest = (received.requests || []).find((item) => String(item.fromProfileId || item.profile?._id) === String(profileId));
        if (!matchingRequest) throw error;
        setPendingRequest({ request: matchingRequest, profile });
        return { conflict: true };
      }
      setSentProfileIds((items) => items.includes(String(profileId)) ? items : [...items, String(profileId)]);
      setRequestSuccess({ request, profile });
      return request;
    } finally {
      setSendingIds((items) => items.filter((id) => id !== String(profileId)));
    }
  }, []);

  const acceptExistingRequest = async (requestId) => {
    await acceptConnectionRequest(requestId);
    const profileId = pendingRequest?.profile?.profileId || pendingRequest?.profile?.id || pendingRequest?.profile?._id;
    if (profileId) setConnectedProfileIds((items) => items.includes(String(profileId)) ? items : [...items, String(profileId)]);
    setConnectionCount((count) => count + 1);
    refreshConnectionStatus().catch(() => {});
  };
  const value = useMemo(() => ({ connectionCount, connectionCountLoading, refreshConnectionStatus, sendRequest, isSending: (profileId) => sendingIds.includes(String(profileId)), isRequestSent: (profileId) => sentProfileIds.includes(String(profileId)), isConnected: (profileId) => connectedProfileIds.includes(String(profileId)), hasUnlockedContact: (profileId) => unlockedProfileIds.includes(String(profileId)), hasChatUnlocked: (profileId) => chatUnlockedProfileIds.includes(String(profileId)), isProfileViewed, markProfileViewed }), [chatUnlockedProfileIds, connectedProfileIds, connectionCount, connectionCountLoading, isProfileViewed, markProfileViewed, refreshConnectionStatus, sendRequest, sendingIds, sentProfileIds, unlockedProfileIds]);
  return <ConnectionContext.Provider value={value}><Outlet context={routeData} /><RequestSuccessModal state={requestSuccess} onClose={() => setRequestSuccess(null)} /><PendingRequestModal state={pendingRequest} onAccept={acceptExistingRequest} onClose={() => setPendingRequest(null)} /></ConnectionContext.Provider>;
};

export default ConnectionProvider;
