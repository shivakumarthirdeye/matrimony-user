import { useEffect, useState } from "react";
import { logoutCurrentUser } from "../../../lib/authApi";
import { unregisterNotificationDevice } from "../../../lib/notificationApi";
import { clearWebPushToken, getStoredWebPushToken } from "../../../lib/firebaseMessaging";

const MAIN_APP_URL = import.meta.env.VITE_MAIN_APP_URL || "http://localhost:3000";
const SESSION_CACHE_KEY = "matrimonyUserSession";

const Logout = () => {
  const [message, setMessage] = useState("Logging you out...");

  useEffect(() => {
    let ignore = false;

    const logout = async () => {
      try {
        window.sessionStorage.removeItem(SESSION_CACHE_KEY);
        const pushToken = getStoredWebPushToken();
        if (pushToken) await unregisterNotificationDevice(pushToken).catch(() => {});
        await clearWebPushToken().catch(() => {});
        await logoutCurrentUser();
      } catch {
        if (!ignore) setMessage("Session already ended. Redirecting...");
      } finally {
        if (!ignore) {
          window.location.replace(MAIN_APP_URL);
        }
      }
    };

    logout();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-5 text-center">
      <p className="text-sm font-semibold text-gray-700">{message}</p>
    </main>
  );
};

export default Logout;
