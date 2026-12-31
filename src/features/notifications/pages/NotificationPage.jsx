import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  CheckCircle2,
  CreditCard,
  Heart,
  LoaderCircle,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Container from "../../../components/layout/Container";
import { ListSkeleton } from "../../../components/ui/Skeleton";
import { API_ORIGIN } from "../../../lib/axiosInstance";
import { getNotifications } from "../../../lib/notificationApi";
import { useNotifications } from "../notificationContext";
import profileVerifiedBadge from "../../../assets/images/profileVerifiedBadge.png";
import paymentSuccessful from "../../../assets/images/paymentSuccessful.png";
import membershipExpired from "../../../assets/images/membershipExpired.png";

// Mirrors Navbar.jsx's resolvePhotoUrl
const resolvePhotoUrl = (url) => {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${API_ORIGIN}/${String(url)
    .replace(/^\/+/, "")
    .replace(/\\/g, "/")}`;
};

const PAGE_SIZE = 10;

const defaultPagination = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

const normalizePagination = (pagination, page) => {
  const currentPage = Number(pagination?.page) || page;
  const totalPages = Number(pagination?.totalPages) || 0;

  return {
    ...defaultPagination,
    ...(pagination || {}),
    page: currentPage,
    limit: Number(pagination?.limit) || PAGE_SIZE,
    total: Number(pagination?.total) || 0,
    totalPages,
    hasNextPage:
      typeof pagination?.hasNextPage === "boolean"
        ? pagination.hasNextPage
        : currentPage < totalPages,
    hasPrevPage:
      typeof pagination?.hasPrevPage === "boolean"
        ? pagination.hasPrevPage
        : currentPage > 1,
  };
};

const mergeNotifications = (currentItems, nextItems) => {
  const seen = new Set();

  return [...currentItems, ...nextItems].filter((item) => {
    const key = item?._id;

    if (!key) return true;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

const formatRelativeOrTime = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  const diffMs = Date.now() - parsed.getTime();

  const diffDays = Math.floor(
    diffMs / (1000 * 60 * 60 * 24)
  );

  if (diffDays >= 1 && diffDays < 30) {
    return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  }

  return parsed.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const renderHighlighted = (text, highlight) => {
  if (!text) return null;

  if (highlight) {
    const pattern = new RegExp(
      `(${escapeRegExp(highlight)})`,
      "i"
    );

    const parts = String(text).split(pattern);

    if (parts.length > 1) {
      return parts.map((part, index) =>
        part.toLowerCase() === highlight.toLowerCase() ? (
          <strong
            key={index}
            className="font-semibold text-gray-950"
          >
            {part}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        )
      );
    }
  }

  const parts = String(text).split(/\*\*(.+?)\*\*/g);

  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <strong
        key={index}
        className="font-semibold text-gray-950"
      >
        {part}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    )
  );
};

// Dedicated icon image per notification type, matching the mobile app's
// Figma icons -- for everything else we fall back to the lucide icon below.
const typeImage = (type) => {
  const value = String(type || "").toUpperCase();

  if (value.includes("APPROVED") || value.includes("VERIFIED")) {
    return profileVerifiedBadge;
  }

  if (
    value.includes("MEMBERSHIP") &&
    (value.includes("EXPIR") || value.includes("FAILED"))
  ) {
    return membershipExpired;
  }

  if (value.includes("PAYMENT") && value.includes("SUCCESS")) {
    return paymentSuccessful;
  }

  return null;
};

const typeConfig = (type) => {
  const value = String(type || "").toUpperCase();

  if (
    value.includes("APPROVED") ||
    value.includes("VERIFIED")
  ) {
    return {
      Icon: BadgeCheck,
      className: "bg-amber-50 text-amber-500",
    };
  }

  if (value.includes("PAYMENT")) {
    return {
      Icon: CheckCircle2,
      className: "bg-emerald-50 text-emerald-600",
    };
  }

  if (value.includes("ACCEPTED")) {
    return {
      Icon: UserPlus,
      className: "bg-rose-50 text-[#d9043d]",
    };
  }

  if (value.includes("REQUEST")) {
    return {
      Icon: UserPlus,
      className: "bg-rose-50 text-[#d9043d]",
    };
  }

  if (value.includes("INTEREST")) {
    return {
      Icon: Heart,
      className: "bg-pink-50 text-pink-600",
    };
  }

  if (
    value.includes("MEMBERSHIP") ||
    value.includes("REMAINING") ||
    value.includes("CREDIT")
  ) {
    return {
      Icon: CreditCard,
      className: "bg-red-50 text-red-600",
    };
  }

  if (
    value.includes("CHAT") ||
    value.includes("MESSAGE")
  ) {
    return {
      Icon: MessageCircle,
      className: "bg-sky-50 text-sky-700",
    };
  }

  return {
    Icon: Bell,
    className: "bg-gray-100 text-gray-600",
  };
};

const actionConfig = (item) => {
  const value = String(item?.type || "").toUpperCase();

  if (
    value.includes("CHAT") ||
    value.includes("MESSAGE")
  ) {
    return "Open Chat";
  }

  if (
    value.includes("APPROVED") ||
    value.includes("VERIFIED")
  ) {
    return "Start Exploring Matches";
  }

  if (
    value.includes("MEMBERSHIP") ||
    value.includes("REMAINING") ||
    value.includes("CREDIT")
  ) {
    return "Renew Membership";
  }

  if (
    value.includes("ACCEPTED") &&
    item?.data?.requiresUnlock
  ) {
    return "Unlock Profile";
  }

  if (value.includes("ACCEPTED")) {
    return "View Profile";
  }

  if (value.includes("REQUEST")) {
    return "View Profile";
  }

  if (value.includes("INTEREST")) {
    return "View Profile";
  }

  if (value.includes("PAYMENT")) {
    return "View Payment History";
  }

  return "View";
};

const getAvatarUrl = (item) =>
  resolvePhotoUrl(
    item?.data?.viewerPhoto || item?.data?.senderPhoto
  );

/* =========================================================
   NOTIFICATION ITEM
========================================================= */

const NotificationItem = ({ item, onOpen }) => {
  const unread = !item.readAt;

  const { Icon, className } = typeConfig(item.type);

  const avatarUrl = getAvatarUrl(item);

  const badgeImage = typeImage(item.type);

  const message = item.body || item.title || "";

  const actionLabel = actionConfig(item);

  return (
    <div
      className={`
        flex
        flex-col
        gap-3
        rounded-xl
        border
        p-3
        transition

        sm:flex-row
        sm:items-center
        sm:justify-between
        sm:gap-4
        sm:p-4

        ${
          unread
            ? "border-rose-100"
            : "border-gray-200"
        }

        bg-white
      `}
    >
      {/* LEFT SIDE */}
      <div
        className="
          flex
          min-w-0
          flex-1
          items-start
          gap-3

          sm:gap-4
        "
      >
        {/* AVATAR */}
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt=""
            className="
              h-8
              w-8
              shrink-0
              rounded-full
              object-cover

              sm:h-11
              sm:w-11
            "
          />
        ) : badgeImage ? (
          <img
            src={badgeImage}
            alt=""
            className="
              h-8
              w-8
              shrink-0
              object-contain

              sm:h-11
              sm:w-11
            "
          />
        ) : (
          <span
            className={`
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-full

              sm:h-11
              sm:w-11

              ${className}
            `}
          >
            <Icon
              className="
                h-3.5
                w-3.5

                sm:h-5
                sm:w-5
              "
            />
          </span>
        )}

        {/* MESSAGE */}
        <div className="min-w-0 flex-1">
          <p
            className="
              break-words
              text-[12px]
              leading-[17px]
              text-gray-800

              sm:text-[15px]
              sm:leading-6
            "
          >
            {renderHighlighted(
              message,
              item?.data?.senderName
            )}
          </p>

          {item.createdAt ? (
            <time
              dateTime={item.createdAt}
              className="
                mt-1
                block
                text-[9px]
                font-medium
                text-gray-400

                sm:text-xs
              "
            >
              {formatRelativeOrTime(
                item.createdAt
              )}
            </time>
          ) : null}
        </div>
      </div>

      {/* =====================================================
          CTA BUTTON
      ===================================================== */}
      <div
        className="
          flex
          w-full
          shrink-0
          justify-end

          sm:w-auto
          sm:justify-center
        "
      >
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="
            !flex
            !h-[26px]
            !w-[115px]
            !min-w-[115px]
            !max-w-[115px]
            !shrink-0
            !items-center
            !justify-center
            !overflow-hidden
            !rounded-md
            !border-0
            !bg-[#d9043d]
            !px-1
            !py-0
            !text-center
            !text-[8px]
            !font-semibold
            !leading-[10px]
            !text-white
            !shadow-none
            transition
            hover:!bg-[#bb0034]
            cursor-pointer

            sm:!h-[40px]
            sm:!w-[220px]
            sm:!min-w-[220px]
            sm:!max-w-[220px]
            sm:!px-4
            sm:!text-[14px]
            sm:!leading-normal
          "
          style={{
            fontSize: "8px",
          }}
        >
          <span
            className="
              !block
              !w-full
              !overflow-hidden
              !text-ellipsis
              !whitespace-nowrap
              !text-center
              !text-[8px]
              !leading-[10px]

              sm:!text-[14px]
              sm:!leading-normal
            "
            style={{
              fontSize: "8px",
            }}
          >
            {actionLabel}
          </span>
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   NOTIFICATION PAGE
========================================================= */

const NotificationPage = () => {
  const navigate = useNavigate();

  const {
    unreadCount,
    readAll,
    openNotification,
  } = useNotifications();

  const [items, setItems] = useState([]);

  const [pagination, setPagination] =
    useState(defaultPagination);

  const [loading, setLoading] =
    useState(true);

  const [loadingMore, setLoadingMore] =
    useState(false);

  const [markingAll, setMarkingAll] =
    useState(false);

  const [error, setError] =
    useState("");

  const loadPage = useCallback(
    async (page = 1, replace = true) => {
      try {
        if (replace) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        setError("");

        const result =
          await getNotifications({
            page,
            limit: PAGE_SIZE,
          });

        const nextItems =
          result.notifications || [];

        setItems((current) =>
          replace
            ? nextItems
            : mergeNotifications(
                current,
                nextItems
              )
        );

        setPagination(
          normalizePagination(
            result.pagination,
            page
          )
        );
      } catch (err) {
        setError(
          err.message ||
            "Unable to load notifications."
        );

        if (replace) {
          setItems([]);

          setPagination({
            ...defaultPagination,
            page,
          });
        }
      } finally {
        if (replace) {
          setLoading(false);
        } else {
          setLoadingMore(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadPage(1, true);
    }, 0);

    return () =>
      window.clearTimeout(timer);
  }, [loadPage]);

  const hasUnread = useMemo(
    () =>
      unreadCount > 0 ||
      items.some(
        (item) => !item.readAt
      ),
    [items, unreadCount]
  );

  const handleMarkAllRead = async () => {
    if (!hasUnread || markingAll) {
      return;
    }

    try {
      setMarkingAll(true);
      setError("");

      await readAll();

      const readAt =
        new Date().toISOString();

      setItems((current) =>
        current.map((item) => ({
          ...item,
          readAt:
            item.readAt || readAt,
        }))
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to mark notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const handleOpenNotification = async (
    item
  ) => {
    try {
      setError("");

      if (!item.readAt) {
        const readAt =
          new Date().toISOString();

        setItems((current) =>
          current.map(
            (currentItem) =>
              currentItem._id === item._id
                ? {
                    ...currentItem,
                    readAt,
                  }
                : currentItem
          )
        );
      }

      await openNotification(item);
    } catch (err) {
      setError(
        err.message ||
          "Unable to open notification."
      );
    }
  };

  const hasNextPage = Boolean(
    pagination?.hasNextPage
  );

  return (
    <div className="min-h-full bg-white">
      <Container
        className="
          py-4

          sm:py-10
        "
      >
        {/* HEADER */}
        <div
          className="
            flex
            items-center
            justify-between
            gap-3
          "
        >
          <div
            className="
              flex
              items-center
              gap-2

              sm:gap-3
            "
          >
            <button
              type="button"
              onClick={() =>
                navigate(-1)
              }
              aria-label="Go back"
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-full
                bg-gray-100
                text-gray-700
                transition
                hover:bg-gray-200
                cursor-pointer

                sm:h-9
                sm:w-9
              "
            >
              <ArrowLeft
                className="
                  h-4
                  w-4

                  sm:h-5
                  sm:w-5
                "
              />
            </button>

            <h1
              className="
                text-xl
                font-semibold
                text-gray-950

                sm:text-3xl
              "
            >
              Notifications
            </h1>
          </div>

          <button
            type="button"
            onClick={
              handleMarkAllRead
            }
            disabled={
              !hasUnread ||
              markingAll
            }
            className="
              text-[10px]
              font-semibold
              text-[#d9043d]
              cursor-pointer
              transition
              hover:text-[#bb0034]
              disabled:cursor-not-allowed
              disabled:text-gray-300

              sm:text-sm
            "
          >
            {markingAll
              ? "Marking..."
              : "mark all as read"}
          </button>
        </div>

        {/* ERROR */}
        {error ? (
          <div
            className="
              mt-4
              rounded-lg
              border
              border-red-100
              bg-red-50
              px-4
              py-3
              text-xs
              font-medium
              text-red-600

              sm:mt-6
              sm:px-5
              sm:py-4
              sm:text-sm
            "
          >
            <p>{error}</p>

            {!items.length ? (
              <button
                type="button"
                onClick={() =>
                  loadPage(1, true)
                }
                className="
                  mt-2
                  cursor-pointer
                  font-semibold
                  underline
                  underline-offset-4
                "
              >
                Try again
              </button>
            ) : null}
          </div>
        ) : null}

        {/* LOADING */}
        {loading ? (
          <div className="mt-5 sm:mt-8">
            <ListSkeleton count={5} />
          </div>
        ) : null}

        {/* EMPTY */}
        {!loading &&
        !error &&
        !items.length ? (
          <div
            className="
              mt-5
              rounded-lg
              border
              border-dashed
              border-gray-300
              bg-gray-50
              px-4
              py-12
              text-center

              sm:mt-8
              sm:px-6
              sm:py-16
            "
          >
            <p
              className="
                text-base
                font-semibold
                text-gray-800

                sm:text-lg
              "
            >
              No notifications yet
            </p>
          </div>
        ) : null}

        {/* NOTIFICATIONS */}
        {!loading && items.length ? (
          <>
            <div
              className="
                mt-4
                space-y-2

                sm:mt-6
                sm:space-y-3
              "
            >
              {items.map((item) => (
                <NotificationItem
                  key={item._id}
                  item={item}
                  onOpen={
                    handleOpenNotification
                  }
                />
              ))}
            </div>

            {/* LOAD MORE */}
            {hasNextPage ? (
              <div
                className="
                  mt-6
                  flex
                  justify-center

                  sm:mt-8
                "
              >
                <button
                  type="button"
                  onClick={() =>
                    loadPage(
                      (pagination.page ||
                        1) + 1,
                      false
                    )
                  }
                  disabled={loadingMore}
                  className="
                    inline-flex
                    h-9
                    items-center
                    justify-center
                    gap-1.5
                    rounded-md
                    bg-[#d9043d]
                    px-4
                    text-xs
                    font-semibold
                    text-white
                    cursor-pointer
                    transition
                    hover:bg-[#bb0034]
                    disabled:cursor-not-allowed
                    disabled:opacity-70

                    sm:h-11
                    sm:gap-2
                    sm:px-6
                    sm:text-sm
                  "
                >
                  {loadingMore ? (
                    <LoaderCircle
                      className="
                        h-3.5
                        w-3.5
                        animate-spin

                        sm:h-4
                        sm:w-4
                      "
                    />
                  ) : null}

                  {loadingMore
                    ? "Loading..."
                    : "Load more"}
                </button>
              </div>
            ) : null}
          </>
        ) : null}
      </Container>
    </div>
  );
};

export default NotificationPage;