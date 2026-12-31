import { initializeApp } from "firebase/app";
import { deleteToken, getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const isConfigured = () => Object.values(firebaseConfig).every(Boolean) && Boolean(import.meta.env.VITE_FIREBASE_VAPID_KEY);
const PUSH_TOKEN_KEY = "matrimonyPushToken";
const SERVICE_WORKER_VERSION = "12.15.0";
let messagingPromise;

export const getBrowserNotificationPermission = () => {
  if (typeof window === "undefined" || !("Notification" in window)) return "unavailable";
  return Notification.permission;
};

// Must be invoked directly from a browser gesture. Do not await Firebase work before this call.
export const requestBrowserNotificationPermission = () => {
  if (typeof window === "undefined" || !("Notification" in window)) return Promise.resolve("unavailable");
  return Notification.requestPermission();
};

const getWebMessaging = async () => {
  if (!isConfigured() || !(await isSupported())) return null;
  if (!messagingPromise) messagingPromise = Promise.resolve(getMessaging(initializeApp(firebaseConfig)));
  return messagingPromise;
};

const getDeviceId = () => {
  const key = "matrimonyNotificationDeviceId";
  let deviceId = window.localStorage.getItem(key);
  if (!deviceId) {
    deviceId = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(key, deviceId);
  }
  return deviceId;
};

export const requestWebPushToken = async ({ permission } = {}) => {
  const resolvedPermission = permission || await requestBrowserNotificationPermission();
  if (resolvedPermission !== "granted") return { permissionDenied: true };
  if (!("serviceWorker" in navigator)) return { disabled: true };
  const messaging = await getWebMessaging();
  if (!messaging) return { disabled: true };

  const query = new URLSearchParams({ ...firebaseConfig, swVersion: SERVICE_WORKER_VERSION }).toString();
  const registration = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${query}`);
  await registration.update();
  const token = await getToken(messaging, { vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY, serviceWorkerRegistration: registration });
  if (token) window.localStorage.setItem(PUSH_TOKEN_KEY, token);
  return token ? { token, deviceId: getDeviceId() } : { disabled: true };
};

export const listenForForegroundPush = async (callback) => {
  const messaging = await getWebMessaging();
  if (!messaging) return () => {};
  return onMessage(messaging, callback);
};

export const getStoredWebPushToken = () => window.localStorage.getItem(PUSH_TOKEN_KEY);

export const clearWebPushToken = async () => {
  const token = getStoredWebPushToken();
  window.localStorage.removeItem(PUSH_TOKEN_KEY);
  const messaging = await getWebMessaging();
  if (messaging) await deleteToken(messaging).catch(() => {});
  return token;
};

export const showForegroundNotification = (payload, onClick) => {
  if (Notification.permission !== "granted" || !payload?.notification) return;
  const title = payload.notification.title || "Shubha Kalyana";
  const options = {
    body: payload.notification.body || "You have a new notification.",
    icon: "/favicon.svg",
    badge: "/favicon.svg",
    data: { url: payload?.data?.url || "/" },
  };

  const attachClickHandler = (alert) => {
    alert.onclick = () => {
      window.focus();
      onClick?.();
      alert.close();
    };
  };

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => registration.showNotification(title, options))
      .catch(() => {
        const alert = new Notification(title, options);
        attachClickHandler(alert);
      });
    return;
  }

  const alert = new Notification(title, options);
  attachClickHandler(alert);
};
