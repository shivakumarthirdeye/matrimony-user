import { useContext, useEffect, useRef, useState } from "react";
import { ChevronDown, Crown, LogOut, Menu, User, X } from "lucide-react";
import { useLocation } from "react-router-dom";

import { API_ORIGIN } from "../../lib/axiosInstance";
import { useNavbarCounts } from "../../lib/useNavbarCounts";
import { InterestContext } from "../../features/interests/interestContext";
import { ConnectionContext } from "../../features/connections/connectionContext";
import { ChatContext } from "../../features/chat/chatContext";
import Container from "./Container";
import NotificationBell, {
  MobileNotificationButton,
} from "./NotificationBell";

const NavBadge = ({ count }) => {
  if (!count) return null;

  return (
    <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d9043d] px-1 text-[11px] font-bold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
};

const RED_LOGO_URL =
  "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/red_logo.webp";

const navItems = [
  { label: "Home", href: "/", activePaths: ["/", "/dashboard"] },
  { label: "Search", href: "/search" },
  { label: "Interest", href: "/interest", countKey: "interestCount" },
  { label: "Chat", href: "/chat", countKey: "chatUnreadCount" },
  { label: "Connection", href: "/connection", countKey: "connectionCount" },
  {
    type: "membership",
    label: "Membership",
    href: "/membership",
    activePaths: ["/membership"],
  },
  { type: "notification" },
  { type: "profile" },
];

const pathMatches = (pathname, path) =>
  pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));

const resolvePhotoUrl = (url) => {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) return url;

  return `${API_ORIGIN}/${String(url)
    .replace(/^\/+/, "")
    .replace(/\\/g, "/")}`;
};

const getProfilePhoto = (profile) => {
  const photos = Array.isArray(profile?.photos) ? profile.photos : [];

  const photo =
    photos.find((item) => item.isProfilePhoto) || photos[0];

  return resolvePhotoUrl(photo?.url);
};

const getUserName = (user, profile) => {
  const basic = profile?.basicInfo || {};

  return (
    [basic.firstName || user?.firstName, basic.lastName || user?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    user?.profileCode ||
    user?.mobile ||
    "My Profile"
  );
};

const ProfileMenu = ({ routeData, mobile = false }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const currentUser = routeData?.currentUser || {};

  const headerProfile =
    routeData?.headerProfile ||
    routeData?.profile?.raw?.profile ||
    null;

  const name = getUserName(currentUser, headerProfile);
  const photoUrl = getProfilePhoto(headerProfile);
  const initial = name.trim().charAt(0).toUpperCase() || "U";

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2 text-left shadow-sm transition hover:border-rose-100 hover:bg-rose-50/40 cursor-pointer ${
          mobile ? "w-full" : ""
        }`}
        aria-label={`Open profile menu for ${name}`}
        aria-expanded={open}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt=""
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-base font-bold text-[#d9043d]">
            {initial}
          </span>
        )}

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-500 transition ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div
          className={`${
            mobile
              ? "static mt-2 w-full"
              : "absolute right-0 top-full mt-3 w-48"
          } z-50 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl`}
        >
          <div className="border-b border-gray-100 px-4 pb-3 pt-2">
            <p className="truncate text-sm font-semibold text-gray-950">
              {name}
            </p>
          </div>

          <a
            href="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-800 transition hover:bg-gray-50 hover:text-[#d9043d]"
          >
            <User className="h-5 w-5" />
            <span>My Profile</span>
          </a>

          <a
            href="/logout"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-rose-500 transition hover:bg-rose-50"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </a>
        </div>
      ) : null}
    </div>
  );
};

// Cycles "Membership Plan" -> "Upgrade Now" -> "Membership Plan" ... where
// the current label slides up and out while the next one slides in from
// below (matching the reference animation the client sent -- Shaadi.com's
// navbar text carousel). Pure CSS loop: the track repeats the first label a
// third time so the animation can jump back to 0% at the end of its cycle
// without any visible snap (that third slot looks identical to the first).
const MembershipNavButton = ({ isActive, fullWidth = false, onNavigate }) => {
  return (
    <a
      href="/membership"
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={`relative inline-flex h-10 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-[#d9043d] px-4 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#bd0035] ${
        fullWidth ? "w-full" : "w-45"
      }`}
    >
      <Crown className="h-4 w-4 shrink-0" />
      <span className="relative inline-block h-5 w-31 shrink-0 overflow-hidden">
        <span className="navbar-membership-track absolute inset-x-0 top-0 flex flex-col">
          <span className="flex h-5 items-center justify-center whitespace-nowrap">
            Membership Plan
          </span>
          <span className="flex h-5 items-center justify-center whitespace-nowrap">
            Upgrade Now
          </span>
          <span className="flex h-5 items-center justify-center whitespace-nowrap">
            Membership Plan
          </span>
        </span>
      </span>

      <span
        aria-hidden="true"
        className="navbar-membership-shine pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/55 to-transparent"
      />
    </a>
  );
};

const Navbar = ({ routeData = null }) => {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const polledCounts = useNavbarCounts();

  // Interest/Connection/Chat already track their own counts live (instant
  // local updates on save/accept/reject, and sockets for chat) via the
  // providers these routes are already wrapped in -- read straight from
  // those contexts so the badge updates immediately instead of waiting for
  // the next 45s poll or window focus. Falls back to the polled value if a
  // context isn't mounted (defensive only; Navbar always renders inside all
  // three providers today) or hasn't loaded yet.
  const interestsCtx = useContext(InterestContext);
  const connectionsCtx = useContext(ConnectionContext);
  const chatCtx = useContext(ChatContext);

  const navbarCounts = {
    interestCount: interestsCtx?.interestCount ?? polledCounts.interestCount,
    connectionCount: connectionsCtx?.connectionCount ?? polledCounts.connectionCount,
    chatUnreadCount: chatCtx?.unreadCount ?? polledCounts.chatUnreadCount,
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-white">
      <Container>
        <nav className="flex h-[82px] items-center justify-between gap-5">
          {/* Logo */}
          <div className="min-w-[184px] flex-1">
            <a
              href="/"
              className="flex w-fit items-center"
              aria-label="Shubha Kalyana home"
            >
              <img
                src={RED_LOGO_URL}
                alt="Shubha Kalyana"
                // Smaller than before (166/186px) so the logo sits in line
                // with the nav links instead of dominating the bar.
                className="h-auto w-[136px] object-contain sm:w-[152px]"
              />
            </a>
          </div>

          {/* Desktop Navigation */}
          <ul className="hidden min-w-0 flex-1 items-center justify-end gap-12 text-[20px] lg:flex xl:gap-15">
            {navItems.map((item) => {
              const isActive =
                (!item.type || item.type === "membership") &&
                (item.activePaths || [item.href]).some((path) =>
                  pathMatches(pathname, path)
                );

              return (
                <li
                  key={item.type || item.label}
                  className="shrink-0"
                >
                  {item.type === "notification" ? (
                    <span className="text-[18px] font-medium text-gray-900">
                      <NotificationBell />
                    </span>
                  ) : item.type === "profile" ? (
                    <ProfileMenu routeData={routeData} />
                  ) : item.type === "membership" ? (
                    <MembershipNavButton isActive={isActive} />
                  ) : (
                    <a
                      href={item.href}
                      aria-current={
                        isActive ? "page" : undefined
                      }
                      className={`relative inline-flex h-10 items-center font-medium transition ${
                        isActive
                          ? "text-[#d9043d]"
                          : "text-gray-900 hover:text-[#d9043d]"
                      }`}
                    >
                      <span className="relative inline-flex items-center">
                        {item.label}
                        {item.countKey ? (
                          <NavBadge count={navbarCounts[item.countKey]} />
                        ) : null}
                      </span>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Mobile Menu */}
          <div
            className="relative lg:hidden"
            ref={menuRef}
          >
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex h-11 w-11 items-center justify-center rounded-md text-gray-900 transition hover:bg-rose-50 hover:text-[#d9043d] cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            {menuOpen ? (
              <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-lg border border-gray-100 bg-white p-2 shadow-xl">
                <div className="flex flex-col gap-1 text-sm font-medium">
                  {navItems.map((item) => {
                    const isActive =
                      (!item.type || item.type === "membership") &&
                      (item.activePaths || [item.href]).some(
                        (path) => pathMatches(pathname, path)
                      );

                    return item.type === "notification" ? (
                      <div key="mobile-notification">
                        <MobileNotificationButton
                          onNavigate={() => setMenuOpen(false)}
                        />
                      </div>
                    ) : item.type === "profile" ? (
                      <div
                        key="mobile-profile"
                        className="px-1 py-1"
                      >
                        <ProfileMenu
                          routeData={routeData}
                          mobile
                        />
                      </div>
                    ) : item.type === "membership" ? (
                      <div
                        key="mobile-membership"
                        className="px-1 py-1"
                      >
                        <MembershipNavButton
                          isActive={isActive}
                          fullWidth
                          onNavigate={() => setMenuOpen(false)}
                        />
                      </div>
                    ) : (
                      <a
                        key={item.label}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={
                          isActive ? "page" : undefined
                        }
                        className={`rounded-lg px-3 py-2.5 transition ${
                          isActive
                            ? "bg-rose-50 text-[#d9043d]"
                            : "text-gray-800 hover:bg-gray-50 hover:text-[#d9043d]"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span className="relative inline-flex items-center">
                            {item.label}
                            {item.countKey ? (
                              <NavBadge count={navbarCounts[item.countKey]} />
                            ) : null}
                          </span>
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </nav>
      </Container>
    </header>
  );
};

export default Navbar;