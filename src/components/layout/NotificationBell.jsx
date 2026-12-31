import { Bell } from "lucide-react";
import { useLocation } from "react-router-dom";

import { useNotifications } from "../../features/notifications/notificationContext";

const NotificationBell = () => {
  const { unreadCount } = useNotifications();
  const { pathname } = useLocation();
  const isActive = pathname === "/notifications";

  return (
    <a
      href="/notifications"
      aria-current={isActive ? "page" : undefined}
      className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
        isActive ? "text-[#d9043d]" : "text-gray-900 hover:text-[#d9043d]"
      }`}
      aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
    >
      <Bell className="h-6 w-6" />
      {unreadCount > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d9043d] px-1 text-[11px] font-bold text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      ) : null}
    </a>
  );
};

export const MobileNotificationButton = ({ onNavigate }) => {
  const { unreadCount } = useNotifications();
  const { pathname } = useLocation();
  const isActive = pathname === "/notifications";

  return (
    <a
      href="/notifications"
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
        isActive
          ? "bg-rose-50 text-[#d9043d]"
          : "text-gray-800 hover:bg-gray-50 hover:text-[#d9043d]"
      }`}
      aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
    >
      <span className="relative inline-flex items-center">
        Notifications
        {unreadCount > 0 ? (
          <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d9043d] px-1 text-[11px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </span>
    </a>
  );
};

export default NotificationBell;
