import { useCallback, useEffect, useState } from "react";
import { getNavbarCounts } from "./navbarCountsApi";

const POLL_INTERVAL_MS = 45_000;

// Shared badge counts for the navbar's Chat / Interest / Connection labels.
// Notifications already has its own live NotificationContext and keeps
// using that — this only covers the three that didn't have a count source.
export const useNavbarCounts = () => {
  const [counts, setCounts] = useState({
    chatUnreadCount: 0,
    interestCount: 0,
    connectionCount: 0,
  });

  const refresh = useCallback(async () => {
    try {
      const data = await getNavbarCounts();
      setCounts({
        chatUnreadCount: Number(data?.chatUnreadCount || 0),
        interestCount: Number(data?.interestCount || 0),
        connectionCount: Number(data?.connectionCount || 0),
      });
    } catch {
      // keep previous counts on failure
    }
  }, []);

  useEffect(() => {
    refresh();

    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);

    const interval = window.setInterval(refresh, POLL_INTERVAL_MS);

    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(interval);
    };
  }, [refresh]);

  return { ...counts, refresh };
};
