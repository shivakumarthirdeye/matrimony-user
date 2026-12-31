import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Container from "../../../components/layout/Container";
import BackButton from "../../../components/ui/BackButton";
import {
  acceptConnectionRequest,
  disconnectConnection,
  getMyConnections,
  getReceivedConnectionRequests,
  getSentConnectionRequests,
  rejectConnectionRequest,
  withdrawConnectionRequest,
} from "../../../lib/connectionApi";
import AccessRequiredModal from "../AccessRequiredModal";
import { useConnections } from "../connectionContext";
import { ListSkeleton } from "../../../components/ui/Skeleton";
import { getProfileAccess } from "../../membership/membershipService";

const tabs = [
  { key: "received", label: "Received" },
  { key: "sent", label: "Sent" },
  { key: "accepted", label: "Accepted" },
];

const CONNECTION_PAGE_SIZE = 5;

const defaultPagination = {
  page: 1,
  limit: CONNECTION_PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

const normalizePagination = (pagination, page) => ({
  ...defaultPagination,
  ...(pagination || {}),
  page: Number(pagination?.page) || page,
  limit: Number(pagination?.limit) || CONNECTION_PAGE_SIZE,
  total: Number(pagination?.total) || 0,
  totalPages: Number(pagination?.totalPages) || 0,
});

const getVisiblePages = (page, totalPages) => {
  const maxVisiblePages = 5;
  const safeTotalPages = Math.max(Number(totalPages) || 0, 0);

  if (safeTotalPages <= maxVisiblePages) {
    return Array.from({ length: safeTotalPages }, (_, index) => index + 1);
  }

  const start = Math.max(
    1,
    Math.min(
      page - Math.floor(maxVisiblePages / 2),
      safeTotalPages - maxVisiblePages + 1,
    ),
  );

  return Array.from({ length: maxVisiblePages }, (_, index) => start + index);
};

const ConnectionPagination = ({ page, totalPages, loading, onPageChange }) => {
  if (totalPages <= 1) return null;

  const visiblePages = getVisiblePages(page, totalPages);

  return (
    <nav
      className="mt-8 flex items-center justify-center gap-3"
      aria-label="Connection pages"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={loading || page <= 1}
        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-gray-200 bg-white text-gray-900 transition hover:border-[#d9043d] hover:text-[#d9043d] disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft size={17} strokeWidth={2.4} />
      </button>

      {visiblePages.map((pageNumber) => {
        const isActive = pageNumber === page;

        return (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            disabled={loading || isActive}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center border text-sm font-semibold transition ${
              isActive
                ? "border-[#d9043d] bg-[#d9043d] text-white"
                : "border-gray-200 bg-white text-gray-800 hover:border-[#d9043d] hover:text-[#d9043d]"
            } disabled:cursor-not-allowed`}
          >
            {pageNumber}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={loading || page >= totalPages}
        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-gray-200 bg-white text-gray-900 transition hover:border-[#d9043d] hover:text-[#d9043d] disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight size={17} strokeWidth={2.4} />
      </button>
    </nav>
  );
};

const getAge = (dob) => {
  if (!dob) return "";
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) {
    age -= 1;
  }
  return age;
};

const requestProfile = (item) => {
  const profile = item.profile || {};
  const basic = profile.basicInfo || {};
  return {
    name:
      [
        basic.firstName || item.user?.firstName,
        basic.lastName || item.user?.lastName,
      ]
        .filter(Boolean)
        .join(" ") ||
      item.user?.profileCode ||
      "Profile",
    age: getAge(basic.dob),
    profileId: profile._id || item.profileId || item.otherProfileId,
    userId: item.user?._id || item.otherUserId,
    image:
      profile.photos?.find((photo) => photo.isProfilePhoto)?.url ||
      profile.photos?.[0]?.url,
    religion: basic.religion || "",
    caste: basic.customCasteName || basic.caste?.casteName || "",
    profession: profile.employment?.designation || "",
  };
};

const RemoveConnectionModal = ({
  state,
  loading,
  error,
  onClose,
  onConfirm,
}) => {
  if (!state) return null;

  const { profile } = state;

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="remove-connection-title"
    >
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="border-b border-gray-100 px-6 py-5">
          <div className="flex items-center gap-4">
            <img
              src={profile.image || "/home/profile-3.png"}
              alt=""
              className="h-14 w-14 rounded-full object-cover"
            />
            <div className="min-w-0">
              <h2
                id="remove-connection-title"
                className="text-xl font-bold text-gray-950"
              >
                Remove connection?
              </h2>
              <p className="mt-1 truncate text-sm font-semibold text-[#d9043d]">
                {profile.name}
                {profile.age ? `, ${profile.age}` : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm leading-6 text-gray-600">
            This will break your accepted connection with {profile.name}. You
            can send a new connection request again later.
          </p>

          {error ? (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
              {error}
            </p>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-11 cursor-pointer rounded-lg border border-gray-300 text-sm font-bold text-gray-800 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Keep Connection
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="h-11 cursor-pointer rounded-lg bg-[#d9043d] text-sm font-bold text-white transition hover:bg-[#bb0034] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Removing..." : "Remove"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ConnectionPage = () => {
  const navigate = useNavigate();
  const { refreshConnectionStatus, isProfileViewed } = useConnections();
  const [params, setParams] = useSearchParams();
  const tab = tabs.some((item) => item.key === params.get("tab"))
    ? params.get("tab")
    : "received";
  const currentPage = Math.max(Number(params.get("page")) || 1, 1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(defaultPagination);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState("");
  const [accessRequired, setAccessRequired] = useState(null);
  const [removeConnectionPrompt, setRemoveConnectionPrompt] = useState(null);
  const [removeConnectionError, setRemoveConnectionError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const query = { page: currentPage, limit: CONNECTION_PAGE_SIZE };

      const result =
        tab === "received"
          ? await getReceivedConnectionRequests({ ...query, status: "PENDING" })
          : tab === "sent"
            ? await getSentConnectionRequests({ ...query, status: "PENDING" })
            : await getMyConnections(query);

      setItems(
        (result.requests || result.connections || []).map((item) => ({
          ...item,
          _direction: tab,
        })),
      );
      setPagination(normalizePagination(result.pagination, currentPage));
      refreshConnectionStatus().catch(() => {});
    } catch (err) {
      setError(err.message || "Unable to load connections.");
      setItems([]);
      setPagination({ ...defaultPagination, page: currentPage });
    } finally {
      setLoading(false);
    }
  }, [currentPage, refreshConnectionStatus, tab]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (loading || error) return;
    if (pagination.totalPages <= 0) {
      if (currentPage > 1) {
        setParams({ tab }, { replace: true });
      }
      return;
    }
    if (currentPage <= pagination.totalPages) return;

    const nextParams = { tab };
    if (pagination.totalPages > 1) {
      nextParams.page = String(pagination.totalPages);
    }
    setParams(nextParams, { replace: true });
  }, [currentPage, error, loading, pagination.totalPages, setParams, tab]);

  const selectTab = (nextTab) => {
    setPagination(defaultPagination);
    setParams({ tab: nextTab });
  };

  const goToPage = (pageNumber) => {
    const totalPages = Math.max(Number(pagination.totalPages) || 1, 1);
    const nextPage = Math.min(Math.max(Number(pageNumber) || 1, 1), totalPages);
    const nextParams = { tab };

    if (nextPage > 1) {
      nextParams.page = String(nextPage);
    }

    setParams(nextParams);
  };

  const act = async (item, action) => {
    const profile = requestProfile(item);

    try {
      setActingId(item._id);
      setError("");
      if (action === "disconnect") setRemoveConnectionError("");

      if (action === "accept") {
        await acceptConnectionRequest(item._id);
      }

      if (action === "reject") await rejectConnectionRequest(item._id);
      if (action === "withdraw") await withdrawConnectionRequest(item._id);
      if (action === "disconnect") await disconnectConnection(item._id);
      await load();
      if (action === "disconnect") setRemoveConnectionPrompt(null);
    } catch (err) {
      if (action === "accept" && err.status === 402) {
        let access = null;
        if (profile.profileId) {
          try {
            access = await getProfileAccess(profile.profileId);
          } catch {
            access = null;
          }
        }
        setAccessRequired({ request: item, profile, access });
        return;
      }
      if (action === "disconnect") {
        setRemoveConnectionError(err.message || "Unable to remove connection.");
        return;
      }
      setError(err.message || "Unable to update connection.");
    } finally {
      setActingId("");
    }
  };

  return (
    <div className="bg-white">
      <Container className="py-1 sm:py-14">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4">
            <BackButton className="mt-1" />
            <div>
              <h1 className="text-4xl font-semibold text-gray-950">
                <span className="font-serif text-[#d9043d]">Requests</span>
              </h1>
              <p className="mt-2 text-lg text-gray-400">
                Manage your connections and requests
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white px-2 sm:px-5">
          <div className="flex w-full items-center justify-between gap-4 overflow-x-auto">
            {tabs.map((item) => {
              const isActive = tab === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => selectTab(item.key)}
                  className={`relative h-14 flex-1 cursor-pointer text-center text-sm font-semibold transition sm:h-16 sm:text-lg ${
                    isActive
                      ? "text-[#d9043d]"
                      : "text-gray-900 hover:text-[#d9043d]"
                  }`}
                >
                  {item.label}

                  {isActive ? (
                    <span className="absolute inset-x-2 bottom-0 h-1 rounded-full bg-[#d9043d] sm:inset-x-0" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {error ? (
          <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        ) : null}

        {loading ? (
          <div className="mt-5">
            <ListSkeleton count={4} />
          </div>
        ) : !items.length ? (
          <div className="mt-5 rounded-xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
            No {tab} connections found.
          </div>
        ) : (
          <>
            <div className="mt-5 space-y-3">
              {items.map((item) => {
                const profile = requestProfile(item);
                const busy = actingId === item._id;
                const direction = item._direction;

                return (
                  <article
                    key={`${direction}-${item._id}`}
                    className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 sm:items-center sm:gap-4"
                  >
                    <div className="flex flex-1 flex-col items-start gap-2 sm:contents">
                      <img
                        src={profile.image || "/home/profile-3.png"}
                        alt=""
                        onClick={() => navigate(`/user/${profile.userId}`)}
                        role="button"
                        tabIndex={0}
                        className="h-16 w-16 shrink-0 cursor-pointer rounded-full object-cover"
                      />
                      <div className="min-w-0 sm:flex-1">
                        <p className="text-lg font-semibold text-gray-950">
                          {profile.name}
                          {profile.age ? `, ${profile.age}` : ""}
                        </p>
                        <p className="mt-1 text-sm text-gray-600">
                          {[profile.religion || profile.caste, profile.profession]
                            .filter(Boolean)
                            .join(" · ") || "Profile details"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                      <button
                        type="button"
                        onClick={() => navigate(`/user/${profile.userId}`)}
                        className={
                          isProfileViewed(profile.profileId, profile.userId)
                            ? "cursor-pointer rounded-lg border border-green-700 bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                            : "cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold"
                        }
                      >
                        {isProfileViewed(profile.profileId, profile.userId)
                          ? "Profile Viewed"
                          : "View Profile"}
                      </button>
                      {direction === "accepted" ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setRemoveConnectionError("");
                            setRemoveConnectionPrompt({ item, profile });
                          }}
                          className="cursor-pointer rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {busy ? "Removing..." : "Remove"}
                        </button>
                      ) : null}
                      {direction === "received" ? (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => act(item, "accept")}
                            className="cursor-pointer rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busy ? "Checking..." : "Accept"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => act(item, "reject")}
                            className="cursor-pointer rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Reject
                          </button>
                        </>
                      ) : null}
                      {direction === "sent" ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => act(item, "withdraw")}
                          className="cursor-pointer rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Withdraw
                        </button>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>

            <ConnectionPagination
              page={Math.min(
                Math.max(Number(pagination.page) || currentPage, 1),
                Math.max(Number(pagination.totalPages) || 1, 1),
              )}
              totalPages={pagination.totalPages}
              loading={loading}
              onPageChange={goToPage}
            />
          </>
        )}
      </Container>

      <AccessRequiredModal
        state={accessRequired}
        onClose={() => setAccessRequired(null)}
      />
      <RemoveConnectionModal
        state={removeConnectionPrompt}
        loading={actingId === removeConnectionPrompt?.item?._id}
        error={removeConnectionError}
        onClose={() => {
          if (actingId) return;
          setRemoveConnectionPrompt(null);
          setRemoveConnectionError("");
        }}
        onConfirm={() => {
          if (removeConnectionPrompt?.item) {
            act(removeConnectionPrompt.item, "disconnect");
          }
        }}
      />
    </div>
  );
};

export default ConnectionPage;
