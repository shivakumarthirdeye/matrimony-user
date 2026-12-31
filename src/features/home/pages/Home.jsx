import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";

import Container from "../../../components/layout/Container";
import FilterPanel from "../components/FilterPanel";
import MembershipBanner from "../components/MembershipBanner";
import ProfileCard from "../components/ProfileCard";
import ReceivedRequestRow from "../components/ReceivedRequestRow";
import SectionHeader from "../components/SectionHeader";
import VendorCard from "../components/VendorCard";
import Pagination from "../../../components/ui/Pagination";

import { searchProfiles } from "../homeService";
import { useInterests } from "../../interests/interestContext";
import { useConnections } from "../../connections/connectionContext";

import {
  getProfileViewers,
  getProfileViewersCount,
} from "../../profile/profileViewersService";

import {
  acceptConnectionRequest,
  rejectConnectionRequest,
} from "../../../lib/connectionApi";

import AccessRequiredModal from "../../connections/AccessRequiredModal";
import { getProfileAccess } from "../../membership/membershipService";
import { ProfileGridSkeleton } from "../../../components/ui/Skeleton";

const defaultFilters = {
  minAge: "",
  maxAge: "",
  religion: "",
  maritalStatus: "",
  caste: [],
  subCaste: [],
  education: [],
  profession: [],
  preferredLocation: [],
  workingLocation: [],
};

const normalizeArrayValue = (value) => {
  if (Array.isArray(value)) {
    return value
      .filter(
        (item) =>
          item !== undefined &&
          item !== null &&
          String(item).trim() !== "",
      )
      .map((item) => String(item));
  }

  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    return [];
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const normalizeFilterValues = (values = {}) => ({
  minAge: values.minAge == null ? "" : String(values.minAge),
  maxAge: values.maxAge == null ? "" : String(values.maxAge),
  religion: values.religion == null ? "" : String(values.religion),
  caste: normalizeArrayValue(values.caste),
  subCaste: normalizeArrayValue(values.subCaste),
  maritalStatus:
    values.maritalStatus == null ? "" : String(values.maritalStatus),
  education: normalizeArrayValue(values.education),
  profession: normalizeArrayValue(values.profession),
  preferredLocation: normalizeArrayValue(values.preferredLocation),
  workingLocation: normalizeArrayValue(values.workingLocation),
});

const buildSearchParams = (filters) => {
  const normalized = normalizeFilterValues(filters);

  return Object.fromEntries(
    Object.entries(normalized).filter(([, value]) => {
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      return String(value || "").trim() !== "";
    }),
  );
};

const ProfileViewersSummaryButton = ({ loading, count, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="
      flex
      w-full
      items-center
      justify-between
      rounded-lg
      border
      border-rose-100
      bg-rose-50
      px-3
      py-2.5
      text-left
      transition
      hover:border-rose-200
      hover:bg-rose-100
      sm:w-72
      sm:px-4
      sm:py-3
      cursor-pointer
    "
  >
    <span>
      <span
        className="
          block
          text-[9px]
          font-semibold
          uppercase
          tracking-[0.14em]
          text-rose-600
          sm:text-xs
        "
      >
        Profile Viewers
      </span>

      <span
        className="
          mt-1
          block
          text-[10px]
          font-medium
          text-gray-600
          sm:text-sm
        "
      >
        See who viewed your profile
      </span>
    </span>

    <span
      className="
        ml-3
        text-xl
        font-bold
        text-rose-600
        sm:ml-4
        sm:text-2xl
      "
    >
      {loading ? "..." : count}
    </span>
  </button>
);

/*
  Supports all of these possible API response shapes:

  1. { profileViewersCount: 5, totalProfileViews: 8, viewers: [...] }
  2. { data: { profileViewersCount: 5, totalProfileViews: 8, viewers: [...] } }
  3. { data: { data: { profileViewersCount: 5, ... } } }
*/

const normalizeViewerResponse = (response) => {
  let result = response;

  if (result?.data !== undefined) {
    result = result.data;
  }

  if (result?.data !== undefined) {
    result = result.data;
  }

  if (!result || typeof result !== "object") {
    return {
      profileViewersCount: 0,
      totalProfileViews: 0,
      viewers: [],
      pagination: null,
    };
  }

  const viewers = Array.isArray(result.viewers)
    ? result.viewers
    : Array.isArray(result.items)
      ? result.items
      : [];

  const pagination = result.pagination || result.meta || null;

  let profileViewersCount = Number(result.profileViewersCount);

  if (!Number.isFinite(profileViewersCount) || profileViewersCount < 0) {
    profileViewersCount = Number(
      pagination?.totalItems ?? pagination?.total ?? pagination?.count,
    );
  }

  if (!Number.isFinite(profileViewersCount) || profileViewersCount < 0) {
    profileViewersCount = viewers.length;
  }

  let totalProfileViews = Number(result.totalProfileViews);

  if (!Number.isFinite(totalProfileViews) || totalProfileViews < 0) {
    totalProfileViews = viewers.reduce(
      (total, viewer) =>
        total + Number(viewer?.viewCount || viewer?.views || 1),
      0,
    );
  }

  return {
    profileViewersCount,
    totalProfileViews,
    viewers,
    pagination,
  };
};

// Home grid section used by Premium Matches / New Matches / Profile Viewers
// (same sections as the mobile app's Home). Hidden when there's nothing to
// show; "View all" opens the full list.
const ProfileGridSection = ({
  highlight,
  title,
  subtitle,
  actionHref,
  loading,
  profiles,
  onAccessRequired,
}) => {
  if (!loading && !profiles.length) return null;

  return (
    <section className="mt-12 sm:mt-16">
      <SectionHeader
        highlight={highlight}
        title={title}
        subtitle={subtitle}
        actionHref={actionHref}
      />

      {loading ? (
        <ProfileGridSkeleton count={4} />
      ) : (
        <div
          className="
            grid
            grid-cols-1
            gap-3
            sm:grid-cols-3
            sm:gap-3
            lg:grid-cols-3
            xl:grid-cols-4
          "
        >
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id || profile.profileId || profile.userId}
              profile={profile}
              onAccessRequired={onAccessRequired}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const HOME_SECTION_LIMIT = 8;

// "Matches specially for you" grid -- hidden now that Home shows Premium
// Matches + New Matches (together the same strict-match set, split by plan).
// Kept behind this switch in case the client wants it back.
const SHOW_SPECIAL_MATCHES = false;

const Home = ({ dashboard }) => {
  const navigate = useNavigate();

  const {
    filters,
    matches,
    matchesError,
    matchesPagination,
    receivedRequests,
    user,
    vendorServices,
  } = dashboard;

  const matchesSectionRef = useRef(null);

  const { profiles: interestedProfiles = [] } = useInterests();

  const { refreshConnectionStatus } = useConnections();

  const [filterValues, setFilterValues] = useState({
    ...defaultFilters,
    caste: [],
    subCaste: [],
    education: [],
    profession: [],
    preferredLocation: [],
    workingLocation: [],
  });

  const [matchProfiles, setMatchProfiles] = useState(matches || []);

  const [loadingMatches, setLoadingMatches] = useState(false);

  const [matchError, setMatchError] = useState(matchesError || "");

  const [matchesPage, setMatchesPage] = useState(
    Number(matchesPagination?.page) || 1,
  );

  const [matchesTotalPages, setMatchesTotalPages] = useState(
    Number(matchesPagination?.totalPages) || 0,
  );

  const [receivedRequestItems, setReceivedRequestItems] = useState(
    receivedRequests || [],
  );

  const [receivedAction, setReceivedAction] = useState({
    id: "",
    action: "",
  });

  const [receivedError, setReceivedError] = useState("");

  const [accessRequired, setAccessRequired] = useState(null);

  const [viewerSummary, setViewerSummary] = useState({
    profileViewersCount: 0,
    totalProfileViews: 0,
  });

  const [viewerSummaryLoading, setViewerSummaryLoading] = useState(true);

  // Mobile-only filter drawer -- purely presentational, does not touch any
  // filter state/logic (that all still lives in filterValues/updateFilter
  // etc. below, shared by both the desktop inline panel and this drawer).
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileFiltersVisible, setMobileFiltersVisible] = useState(false);

  useEffect(() => {
    if (!mobileFiltersOpen) return undefined;
    const frame = requestAnimationFrame(() => setMobileFiltersVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [mobileFiltersOpen]);

  const openMobileFilters = () => setMobileFiltersOpen(true);
  const closeMobileFilters = () => {
    setMobileFiltersVisible(false);
    window.setTimeout(() => setMobileFiltersOpen(false), 300);
  };

  const searchParams = useMemo(
    () => buildSearchParams(filterValues),
    [filterValues],
  );

  useEffect(() => {
    let ignore = false;

    const loadViewerSummary = async () => {
      try {
        setViewerSummaryLoading(true);

        /*
         * Use the dedicated profile viewer count endpoint.
         *
         * Backend:
         * GET /relationship/profile-viewers/me/count
         *
         * This returns:
         * {
         *   count: 5
         * }
         *
         * We should not use the paginated viewers endpoint
         * with limit: 1 because that only returns the current
         * page of viewers.
         */

        const response = await getProfileViewersCount();

        if (!ignore) {
          /*
           * Reuse normalizeViewerResponse() so nested response
           * shapes (e.g. { data: { count } } or
           * { data: { data: { count } } }) are unwrapped the
           * same way as the paginated viewers endpoint.
           */
          const normalized = normalizeViewerResponse(response);

          let count = Number(normalized.profileViewersCount);

          /*
           * Fallback: some count-only endpoints return
           * { count } or { totalViewers } instead of
           * { profileViewersCount }. normalizeViewerResponse()
           * doesn't know about those field names, so check
           * them directly against the unwrapped payload.
           */
          if (!Number.isFinite(count) || count < 0) {
            const raw =
              response?.data?.data ?? response?.data ?? response;

            count = Number(raw?.count ?? raw?.totalViewers ?? 0);
          }

          const safeCount =
            Number.isFinite(count) && count >= 0 ? count : 0;

          setViewerSummary({
            profileViewersCount: safeCount,

            /*
             * The current backend count endpoint returns
             * the number of unique profile viewers.
             *
             * Keep this field for compatibility with
             * the existing Home state.
             */
            totalProfileViews: safeCount,
          });
        }
      } catch (error) {
        console.error("Failed to load profile viewer count:", error);

        if (!ignore) {
          setViewerSummary({
            profileViewersCount: 0,
            totalProfileViews: 0,
          });
        }
      } finally {
        if (!ignore) {
          setViewerSummaryLoading(false);
        }
      }
    };

    loadViewerSummary();

    return () => {
      ignore = true;
    };
  }, [user?.id, user?._id, user?.userId]);

  // Premium Matches / New Matches / Profile Viewers sections (mirrors the
  // mobile app's Home). Premium vs New = the same strict preference match,
  // split by whether the other person has an active plan (no overlap).
  const [premiumMatches, setPremiumMatches] = useState({ profiles: [], total: 0, loading: true });
  const [newMatches, setNewMatches] = useState({ profiles: [], total: 0, loading: true });
  const [homeViewers, setHomeViewers] = useState({ profiles: [], total: 0, loading: true });

  useEffect(() => {
    let ignore = false;

    const loadStrictMatches = async (premiumOnly, setSection) => {
      try {
        const result = await searchProfiles({
          page: 1,
          limit: HOME_SECTION_LIMIT,
          strictMatch: true,
          premiumOnly,
        });
        if (!ignore) {
          setSection({
            profiles: result?.profiles || [],
            total: Number(result?.pagination?.total) || 0,
            loading: false,
          });
        }
      } catch {
        if (!ignore) setSection({ profiles: [], total: 0, loading: false });
      }
    };

    const loadViewers = async () => {
      try {
        const result = await getProfileViewers({ page: 1, limit: HOME_SECTION_LIMIT });
        if (!ignore) {
          setHomeViewers({
            profiles: result?.viewers || [],
            total: Number(result?.profileViewersCount) || 0,
            loading: false,
          });
        }
      } catch {
        if (!ignore) setHomeViewers({ profiles: [], total: 0, loading: false });
      }
    };

    loadStrictMatches(true, setPremiumMatches);
    loadStrictMatches(false, setNewMatches);
    loadViewers();

    return () => {
      ignore = true;
    };
  }, [user?.id, user?._id, user?.userId]);

  const withCount = (label, total) => (total > 0 ? `${label} (${total})` : label);

  const updateFilter = (event) => {
    const name = event?.target?.name;
    const value = event?.target?.value ?? "";

    if (!name) return;

    setFilterValues((previous) => {
      if (Array.isArray(value)) {
        if (name === "caste") {
          const nextCastes = value.map((item) => String(item));

          const currentSubCastes = Array.isArray(previous.subCaste)
            ? previous.subCaste
            : [];

          return {
            ...previous,
            caste: nextCastes,
            subCaste: currentSubCastes,
          };
        }

        return {
          ...previous,
          [name]: value.map((item) => String(item)),
        };
      }

      if (name === "caste") {
        const selectedCaste = (filters?.castes || []).find(
          (item) =>
            String(item?.value ?? item?.id ?? item?._id ?? "") ===
            String(value),
        );

        const casteReligion =
          selectedCaste?.religion ?? selectedCaste?.religionId ?? "";

        return {
          ...previous,
          caste: value ? [String(value)] : [],
          religion: casteReligion || previous.religion,
          subCaste: [],
        };
      }

      if (name === "religion") {
        const currentCastes = normalizeArrayValue(previous.caste);

        const validCastes = currentCastes.filter((casteValue) => {
          const caste = (filters?.castes || []).find(
            (item) =>
              String(item?.value ?? item?.id ?? item?._id ?? "") ===
              String(casteValue),
          );

          if (!caste) {
            return false;
          }

          return (
            String(caste?.religion ?? caste?.religionId ?? "")
              .trim()
              .toLowerCase() === String(value).trim().toLowerCase()
          );
        });

        return {
          ...previous,
          religion: value,
          caste: validCastes,
          subCaste:
            validCastes.length === currentCastes.length
              ? previous.subCaste
              : [],
        };
      }

      return {
        ...previous,
        [name]: value,
      };
    });
  };

  const goToSearch = () => {
    const params = new URLSearchParams();

    Object.entries(searchParams).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (
            item !== undefined &&
            item !== null &&
            String(item).trim() !== ""
          ) {
            params.append(key, String(item));
          }
        });

        return;
      }

      if (value !== undefined && value !== null && String(value).trim() !== "") {
        params.set(key, String(value));
      }
    });

    const query = params.toString();

    const nextUrl = `/search${query ? `?${query}` : ""}`;

    window.history.pushState({}, "", nextUrl);

    window.dispatchEvent(new Event("popstate"));
  };

  const resetFilters = async () => {
    const resetValues = {
      ...defaultFilters,
      caste: [],
      subCaste: [],
      education: [],
      profession: [],
      preferredLocation: [],
      workingLocation: [],
    };

    setFilterValues(resetValues);

    try {
      setLoadingMatches(true);
      setMatchError("");

      const result = await searchProfiles({
        page: 1,
        limit: 8,
        strictMatch: true,
      });

      setMatchProfiles(result?.profiles || []);
      setMatchesPage(Number(result?.pagination?.page) || 1);
      setMatchesTotalPages(Number(result?.pagination?.totalPages) || 0);
    } catch (error) {
      setMatchProfiles([]);

      setMatchError(error?.message || "Unable to load matches.");
    } finally {
      setLoadingMatches(false);
    }
  };

  // Pages through the same "Matches specially for you" grid shown on Home --
  // does not touch filterValues/searchParams at all, since this grid always
  // shows the default recommended-matches list (filters only apply via the
  // separate /search page through goToSearch/Apply).
  const loadMatchesPage = async (nextPage) => {
    const safePage = Math.max(Number(nextPage) || 1, 1);

    try {
      setLoadingMatches(true);
      setMatchError("");

      const result = await searchProfiles({
        page: safePage,
        limit: 8,
        strictMatch: true,
      });

      setMatchProfiles(result?.profiles || []);
      setMatchesPage(Number(result?.pagination?.page) || safePage);
      setMatchesTotalPages(Number(result?.pagination?.totalPages) || 0);

      matchesSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } catch (error) {
      setMatchError(error?.message || "Unable to load matches.");
    } finally {
      setLoadingMatches(false);
    }
  };

  const openProfile = (profile) => {
    if (!profile) return;

    const profileId = profile.profileId || profile.id;

    if (!profileId) return;

    window.history.pushState({}, "", `/search?profileId=${profileId}`);

    window.dispatchEvent(new Event("popstate"));
  };

  const openReceivedProfile = (request) => {
    if (!request?.userId) return;

    navigate(`/user/${request.userId}`);
  };

  const removeReceivedRequest = (requestId) => {
    setReceivedRequestItems((items) =>
      items.filter((item) => item.id !== requestId),
    );
  };

  const acceptReceivedRequest = async (request) => {
    try {
      setReceivedAction({
        id: request.id,
        action: "accept",
      });

      setReceivedError("");

      await acceptConnectionRequest(request.id);

      removeReceivedRequest(request.id);

      refreshConnectionStatus().catch(() => {});
    } catch (error) {
      if (error?.status === 402) {
        let access = null;

        if (request?.profileId) {
          try {
            access = await getProfileAccess(request.profileId);
          } catch {
            access = null;
          }
        }

        setAccessRequired({
          request: {
            _id: request.id,
          },
          profile: request,
          access,
        });

        return;
      }

      setReceivedError(error?.message || "Unable to accept request.");
    } finally {
      setReceivedAction({
        id: "",
        action: "",
      });
    }
  };

  const rejectReceivedRequest = async (request) => {
    try {
      setReceivedAction({
        id: request.id,
        action: "reject",
      });

      setReceivedError("");

      await rejectConnectionRequest(request.id);

      removeReceivedRequest(request.id);
    } catch (error) {
      setReceivedError(error?.message || "Unable to reject request.");
    } finally {
      setReceivedAction({
        id: "",
        action: "",
      });
    }
  };

  return (
    <div className="bg-white">
      <Container
        className="
          py-1
          sm:py-14
        "
      >
        <section
          className="
            flex
            flex-col
            gap-4
            lg:flex-row
            lg:items-start
            lg:justify-between
          "
        >
          <div>
            <h1
              className="
                text-2xl
                font-medium
                tracking-normal
                text-gray-950
                sm:text-4xl
              "
            >
              Welcome{" "}
              <span
                className="
                  font-serif
                  font-bold
                  text-[#d9043d]
                "
              >
                {user?.name || ""}
              </span>
            </h1>

            <p
              className="
                mt-1.5
                text-[10px]
                font-medium
                text-gray-400
                sm:mt-2
                sm:text-xl
              "
            >
              New verified matches are waiting for you
            </p>
          </div>

          <ProfileViewersSummaryButton
            loading={viewerSummaryLoading}
            count={viewerSummary.profileViewersCount}
            onClick={() => navigate("/profile/viewers")}
          />
        </section>

        <div
          className="
            mt-6
            space-y-3
            sm:mt-8
            sm:space-y-4
          "
        >
          <MembershipBanner membership={user?.membership} />

          <div className="flex items-center justify-between gap-3">
            <h2
              className="
                text-xl
                font-semibold
                tracking-normal
                text-gray-950
                sm:text-3xl
              "
            >
              Let&apos;s Start Search
            </h2>

            <button
              type="button"
              onClick={openMobileFilters}
              className="
                inline-flex
                h-9
                shrink-0
                items-center
                gap-1.5
                rounded-md
                border
                border-gray-200
                bg-white
                px-3
                text-xs
                font-semibold
                text-gray-700
                shadow-sm
                transition
                hover:border-gray-300
                cursor-pointer

                sm:hidden
              "
            >
              <SlidersHorizontal size={14} />
              Filters
            </button>
          </div>

          {/* Desktop / tablet: filter panel stays inline, unchanged. */}
          <div className="hidden sm:block">
            <FilterPanel
              filters={filters}
              values={filterValues}
              onChange={updateFilter}
              onApply={goToSearch}
              onReset={resetFilters}
              loading={loadingMatches}
              mode="home"
            />
          </div>
        </div>

        {/* Mobile: same filter panel, opened on demand as an animated
            bottom sheet instead of taking up a full page section. */}
        {mobileFiltersOpen ? (
          <div className="fixed inset-0 z-[200] sm:hidden">
            <div
              className={`
                absolute inset-0 bg-black/40 transition-opacity duration-300 cursor-pointer
                ${mobileFiltersVisible ? "opacity-100" : "opacity-0"}
              `}
              onClick={closeMobileFilters}
            />

            <div
              className={`
                absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto
                rounded-t-2xl bg-white p-4 pb-6 shadow-2xl
                transition-transform duration-300 ease-out
                ${mobileFiltersVisible ? "translate-y-0" : "translate-y-full"}
              `}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-900">Filters</span>
                <button
                  type="button"
                  onClick={closeMobileFilters}
                  className="grid h-8 w-8 place-items-center rounded-full text-gray-500 hover:bg-gray-100 cursor-pointer"
                  aria-label="Close filters"
                >
                  <X size={18} />
                </button>
              </div>

              <FilterPanel
                filters={filters}
                values={filterValues}
                onChange={updateFilter}
                onApply={() => {
                  goToSearch();
                  closeMobileFilters();
                }}
                onReset={resetFilters}
                loading={loadingMatches}
                mode="home"
              />
            </div>
          </div>
        ) : null}

        <ProfileGridSection
          highlight="Premium"
          title={withCount("Matches", premiumMatches.total)}
          subtitle="Members with an active plan who match your preferences"
          actionHref="/matches/premium"
          loading={premiumMatches.loading}
          profiles={premiumMatches.profiles}
          onAccessRequired={setAccessRequired}
        />

        <ProfileGridSection
          highlight="New"
          title={withCount("Matches", newMatches.total)}
          subtitle="Newly joined members who match your preferences"
          actionHref="/matches/new"
          loading={newMatches.loading}
          profiles={newMatches.profiles}
          onAccessRequired={setAccessRequired}
        />

        {receivedRequestItems.length ? (
          <section className="mt-12 sm:mt-16">
        <SectionHeader
  highlight="Received"
  title="Requests"
  subtitle="People who have sent you a connection request"
  actionHref="/connection"
/>

            {receivedError ? (
              <div
                className="
                  mx-auto
                  mb-4
                  max-w-6xl
                  rounded-lg
                  border
                  border-red-100
                  bg-red-50
                  px-3
                  py-2
                  text-[10px]
                  font-medium
                  text-red-600
                  sm:px-4
                  sm:py-3
                  sm:text-sm
                "
              >
                {receivedError}
              </div>
            ) : null}

            <div
              className="
                mx-auto
                max-w-6xl
                space-y-3
                sm:space-y-4
              "
            >
              {receivedRequestItems.map((request) => (
                <ReceivedRequestRow
                  key={request.id}
                  request={request}
                  busyAction={
                    receivedAction.id === request.id
                      ? receivedAction.action
                      : ""
                  }
                  onView={openReceivedProfile}
                  onAccept={acceptReceivedRequest}
                  onReject={rejectReceivedRequest}
                />
              ))}
            </div>
          </section>
        ) : null}

        {SHOW_SPECIAL_MATCHES && (loadingMatches || matchError || matchProfiles.length) ? (
        <section ref={matchesSectionRef} className="mt-10 scroll-mt-4 sm:mt-12">
          <SectionHeader
            highlight="Matches"
            title="specially for you!"
            subtitle="Profile which matches your preferences"
            actionHref="/search"
          />

          {matchError ? (
            <div
              className="
                mb-4
                rounded-lg
                border
                border-red-100
                bg-red-50
                px-3
                py-2
                text-[10px]
                font-medium
                text-red-600
                sm:px-4
                sm:py-3
                sm:text-sm
              "
            >
              {matchError}
            </div>
          ) : null}

          {loadingMatches ? (
            <ProfileGridSkeleton />
          ) : matchProfiles.length ? (
            <div
              className="
                grid
                grid-cols-1
                gap-3
                sm:grid-cols-3
                sm:gap-3
                lg:grid-cols-3
                xl:grid-cols-4
              "
            >
              {matchProfiles.map((profile) => (
                <ProfileCard
                  key={profile.id || profile.profileId || profile.userId}
                  profile={profile}
                  onView={openProfile}
                  onAccessRequired={setAccessRequired}
                />
              ))}
            </div>
          ) : (
            <div
              className="
                rounded-lg
                border
                border-gray-100
                bg-gray-50
                py-12
                text-center
                text-xs
                font-semibold
                text-gray-500
                sm:py-16
                sm:text-sm
              "
            >
              No matches found. Try adjusting your filters.
            </div>
          )}

          {!loadingMatches && matchProfiles.length ? (
            <div className="mt-6 sm:mt-8">
              <Pagination
                page={matchesPage}
                totalPages={matchesTotalPages}
                onPageChange={loadMatchesPage}
              />
            </div>
          ) : null}
        </section>
        ) : null}

        {interestedProfiles.length ? (
          <section className="mt-12 sm:mt-16">
            <SectionHeader
  highlight="Interested"
  title="Profile"
  subtitle="Profiles saved in your interested list"
  actionHref="/interest"
/>

            <div
              className="
                grid
                grid-cols-1
                gap-3
                sm:grid-cols-2
                sm:gap-4
                lg:grid-cols-3
                xl:grid-cols-4
              "
            >
            {interestedProfiles.map((profile) => (
  <ProfileCard
    key={profile.id || profile.profileId || profile.userId}
    profile={profile}
    compact
    onView={() => navigate("/interest")}
  />
))}
            </div>
          </section>
        ) : null}

        <ProfileGridSection
          highlight="Profile"
          title={withCount("Viewers", homeViewers.total)}
          subtitle="Members who recently viewed your profile"
          actionHref="/profile/viewers"
          loading={homeViewers.loading}
          profiles={homeViewers.profiles}
          onAccessRequired={setAccessRequired}
        />

        {vendorServices?.length ? (
          <section className="mt-12 sm:mt-16">
            <SectionHeader
              highlight="Vendor"
              title="Services"
              subtitle="Verified wedding services recommended for you"
              actionHref="/vendor-service"
              actionLabel="View all"
            />

            <div
              className="
                grid
                gap-4
                sm:grid-cols-2
                lg:grid-cols-4
              "
            >
              {vendorServices.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
          </section>
        ) : null}
      </Container>

      <AccessRequiredModal
        state={accessRequired}
        onClose={() => setAccessRequired(null)}
      />
    </div>
  );
};

export default Home;