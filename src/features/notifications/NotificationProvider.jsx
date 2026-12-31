import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useNavigate, useOutletContext } from "react-router-dom";
import { getNotifications, getUnreadNotificationCount, markAllNotificationsRead, markNotificationRead, registerNotificationDevice } from "../../lib/notificationApi";
import { getBrowserNotificationPermission, listenForForegroundPush, requestBrowserNotificationPermission, requestWebPushToken, showForegroundNotification } from "../../lib/firebaseMessaging";
import { NotificationContext } from "./notificationContext";

export const NotificationProvider = () => {
  const routeData = useOutletContext();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pushState, setPushState] = useState(() => {
    const permission = getBrowserNotificationPermission();
    return permission === "granted" ? "checking" : permission;
  });
  const [pushError, setPushError] = useState("");

  const refreshNotifications = useCallback(async () => {
    const [list, count] = await Promise.all([getNotifications({ limit: 20 }), getUnreadNotificationCount()]);
    setNotifications(list.notifications || []);
    setUnreadCount(count.unreadCount || 0);
  }, []);

  useEffect(() => {
    let ignore = false;
    const timer = window.setTimeout(async () => {
      try { await refreshNotifications(); } finally { if (!ignore) setLoading(false); }
    }, 0);
    return () => { ignore = true; window.clearTimeout(timer); };
  }, [refreshNotifications]);

  useEffect(() => {
    let unsubscribe = () => {};
    listenForForegroundPush((payload) => {
      showForegroundNotification(payload, () => {
        const url = payload?.data?.url;
        if (typeof url === "string" && url.startsWith("/")) navigate(url);
      });
      refreshNotifications().catch(() => {});
    }).then((stop) => { unsubscribe = stop; });
    return () => unsubscribe();
  }, [navigate, refreshNotifications]);

  // Push can be blocked by the browser or an older device; polling keeps the in-app inbox truthful.
  useEffect(() => {
    const interval = window.setInterval(() => refreshNotifications().catch(() => {}), 60_000);
    return () => window.clearInterval(interval);
  }, [refreshNotifications]);

  const registerCurrentDevice = useCallback(async ({ askPermission = false } = {}) => {
    setPushState("loading");
    setPushError("");
    try {
      // Permission prompt must start while the click/tap still has browser user activation.
      const permission = askPermission ? await requestBrowserNotificationPermission() : getBrowserNotificationPermission();
      if (permission !== "granted") {
        setPushState(permission === "denied" ? "denied" : "unavailable");
        return { permissionDenied: permission === "denied" };
      }
      const result = await requestWebPushToken({ permission });
      if (result.token) {
        await registerNotificationDevice({ token: result.token, platform: "WEB", deviceId: result.deviceId, userAgent: navigator.userAgent, appVersion: import.meta.env.VITE_APP_VERSION || "web" });
        setPushState("enabled");
        return result;
      } else setPushState(result.permissionDenied ? "denied" : "unavailable");
      return result;
    } catch (error) {
      setPushState("error");
      setPushError(error?.message || "We could not register this device for alerts.");
      throw error;
    }
  }, []);

  const enablePush = useCallback(() => registerCurrentDevice({ askPermission: true }), [registerCurrentDevice]);

  // If permission is already granted, still refresh/register the FCM token with the backend.
  // Browser permission alone does not mean this device has an active server-side token.
  useEffect(() => {
    if (getBrowserNotificationPermission() !== "granted") return undefined;
    let ignore = false;
    const timer = window.setTimeout(() => {
      registerCurrentDevice({ askPermission: false }).catch(() => {
        if (!ignore) setPushState("error");
      });
    }, 0);
    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [registerCurrentDevice]);

  // Browsers only show the native permission prompt after a real user gesture. This uses the
  // first click/tap anywhere in the signed-in app, rather than hiding the request in the bell.
  useEffect(() => {
    if (pushState !== "default") return undefined;
    const requestOnFirstInteraction = () => { enablePush().catch(() => {}); };
    document.addEventListener("pointerdown", requestOnFirstInteraction, { once: true });
    return () => document.removeEventListener("pointerdown", requestOnFirstInteraction);
  }, [enablePush, pushState]);

  const readNotification = useCallback(async (id) => {
    await markNotificationRead(id);
    setNotifications((items) => items.map((item) => item._id === id ? { ...item, readAt: new Date().toISOString() } : item));
    setUnreadCount((count) => Math.max(count - 1, 0));
  }, []);

  const readAll = useCallback(async () => {
    await markAllNotificationsRead();
    setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
    setUnreadCount(0);
  }, []);

  // Builds the in-app URL for a notification. Type-specific rules run FIRST and take
  // priority over `notification.data.url`, because the backend currently sends urls
  // that either 404 (e.g. "/profile-viewers" instead of "/profile/viewers") or point
  // at a generic list page (e.g. "/interest", "/connection") instead of the specific
  // user's profile. Only unhandled types fall back to whatever the backend supplied.
  const resolveNotificationUrl = useCallback((notification) => {
    const data = notification.data || {};
    const type = String(notification.type || "").toUpperCase();

    const targetProfileId =
      data.profileId || data.actorUserId || data.senderId || data.userId || data.id;

    if (type === "PROFILE_VIEWED" || type.includes("VIEW")) {
      // e.g. "X viewed your profile" -> profile viewers list
      return "/profile/viewers";
    }

    if (
      type === "INTEREST_RECEIVED" ||
      type === "CONNECTION_REQUEST_RECEIVED" ||
      type.includes("INTEREST") ||
      type.includes("REQUEST") ||
      type.includes("ACCEPTED")
    ) {
      // e.g. "X is interested in your profile" / connection request -> that user's profile
      if (targetProfileId) {
        return `/user/${encodeURIComponent(targetProfileId)}`;
      }
    }

    if (type.includes("APPROVED") || type.includes("VERIFIED")) {
      // e.g. "Your profile was approved" -> "Start Exploring Matches" CTA
      return "/dashboard";
    }

    if (typeof data.url === "string" && data.url) {
      return data.url;
    }

    if (type.includes("CHAT") || type.includes("MESSAGE")) {
      if (data.chatId) {
        return `/chat?chatId=${encodeURIComponent(data.chatId)}`;
      }
    }

    if (
      type.includes("PAYMENT") ||
      type.includes("MEMBERSHIP") ||
      type.includes("REMAINING") ||
      type.includes("CREDIT")
    ) {
      return "/membership";
    }

    return "";
  }, []);

  const openNotification = useCallback(async (notification) => {
    // Mark-as-read is best-effort: if it fails (network hiccup, stale session, etc.)
    // we still want the user to land on the right page, so failures here must never
    // block navigation below.
    if (!notification.readAt) {
      try {
        await readNotification(notification._id);
      } catch {
        // Swallow the error; navigation still proceeds.
      }
    }

    const url = resolveNotificationUrl(notification);

    if (typeof url === "string" && url.startsWith("/") && !url.startsWith("//")) {
      navigate(url);
    }
  }, [navigate, readNotification, resolveNotificationUrl]);

  const value = useMemo(() => ({ notifications, unreadCount, loading, pushState, pushError, enablePush, refreshNotifications, readNotification, readAll, openNotification }), [enablePush, loading, notifications, openNotification, pushError, pushState, readAll, readNotification, refreshNotifications, unreadCount]);
  return <NotificationContext.Provider value={value}><Outlet context={routeData} /></NotificationContext.Provider>;
};