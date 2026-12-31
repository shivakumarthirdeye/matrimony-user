import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { ProfileGridSkeleton } from "../../../components/ui/Skeleton";
import ProfileCard from "../../home/components/ProfileCard";
import ProfileShell from "../components/ProfileShell";
import AccessRequiredModal from "../../connections/AccessRequiredModal";
import { getProfileViewers } from "../profileViewersService";
import { goBackOr } from "../../../utils/navigation";

/* =========================================================
   DATE FORMATTER
========================================================= */

const formatViewedAt = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* =========================================================
   RESPONSE NORMALIZER
========================================================= */

const normalizeViewerResponse = (response) => {
  let result = response;

  /*
    Axios-style response:

    {
      data: {...}
    }
  */

  if (result?.data !== undefined) {
    result = result.data;
  }

  /*
    Some APIs return:

    {
      data: {
        data: {...}
      }
    }
  */

  if (result?.data !== undefined) {
    result = result.data;
  }

  if (!result || typeof result !== "object") {
    return {
      viewers: [],
      pagination: null,
      profileViewersCount: 0,
      totalProfileViews: 0,
    };
  }

  const viewers = Array.isArray(result.viewers)
    ? result.viewers
    : Array.isArray(result.items)
      ? result.items
      : [];

  const pagination =
    result.pagination ||
    result.meta ||
    null;

  /*
    Get unique profile viewer count.

    Priority:

    1. profileViewersCount
    2. pagination.totalItems
    3. pagination.total
    4. viewers.length
  */

  let profileViewersCount = Number(
    result.profileViewersCount,
  );

  if (
    !Number.isFinite(profileViewersCount) ||
    profileViewersCount < 0
  ) {
    profileViewersCount = Number(
      pagination?.totalItems ??
        pagination?.total ??
        pagination?.count,
    );
  }

  if (
    !Number.isFinite(profileViewersCount) ||
    profileViewersCount < 0
  ) {
    profileViewersCount = viewers.length;
  }

  /*
    Get total visits.

    Use backend value when available.
    Otherwise calculate from viewer records.
  */

  let totalProfileViews = Number(
    result.totalProfileViews,
  );

  if (
    !Number.isFinite(totalProfileViews) ||
    totalProfileViews < 0
  ) {
    totalProfileViews = viewers.reduce(
      (total, viewer) =>
        total +
        Number(
          viewer?.viewCount ||
            viewer?.views ||
            1,
        ),
      0,
    );
  }

  return {
    viewers,
    pagination,
    profileViewersCount,
    totalProfileViews,
  };
};

/* =========================================================
   PROFILE VIEWERS
========================================================= */

const ProfileViewers = () => {
  const navigate = useNavigate();

  const [viewers, setViewers] = useState([]);

  const [pagination, setPagination] =
    useState(null);

  const [summary, setSummary] = useState({
    profileViewersCount: 0,
    totalProfileViews: 0,
  });

  const [loading, setLoading] =
    useState(true);

  const [loadingMore, setLoadingMore] =
    useState(false);

  const [error, setError] =
    useState("");

  const [accessRequired, setAccessRequired] =
    useState(null);

  /* =========================================================
     LOAD VIEWERS
  ========================================================= */

  const loadViewers = useCallback(
    async (
      page = 1,
      replace = true,
    ) => {
      try {
        if (replace) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        setError("");

        const response =
          await getProfileViewers({
            page,
            limit: 12,
          });

        const result =
          normalizeViewerResponse(
            response,
          );

        /*
          Replace current page or append
          next page.
        */

        setViewers((current) =>
          replace
            ? result.viewers
            : [
                ...current,
                ...result.viewers,
              ],
        );

        /*
          Always update the real summary
          returned by backend.
        */

        setSummary({
          profileViewersCount:
            result.profileViewersCount,

          totalProfileViews:
            result.totalProfileViews,
        });

        setPagination(
          result.pagination,
        );
      } catch (err) {
        console.error(
          "Failed to load profile viewers:",
          err,
        );

        setError(
          err?.message ||
            "Unable to load profile viewers.",
        );

        if (replace) {
          setViewers([]);

          setSummary({
            profileViewersCount: 0,
            totalProfileViews: 0,
          });

          setPagination(null);
        }
      } finally {
        if (replace) {
          setLoading(false);
        } else {
          setLoadingMore(false);
        }
      }
    },
    [],
  );

  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    loadViewers(1, true);
  }, [loadViewers]);

  /* =========================================================
     PAGINATION
  ========================================================= */

  const hasNextPage = Boolean(
    pagination?.hasNextPage,
  );

  const nextPage =
    Number(pagination?.page || 1) + 1;

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <ProfileShell
      title="Profile Viewers"
      subtitle="People who recently viewed your profile"
    >
      <div
        className="
          rounded-lg
          border
          border-gray-200
          bg-white
          p-6
          shadow-sm
          sm:p-8
        "
      >
        {/* =====================================================
            HEADER
        ===================================================== */}

        <div
          className="
            flex
            flex-col
            gap-4
            border-b
            border-gray-100
            pb-6
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >
          <div>
            <p
              className="
                text-sm
                font-semibold
                uppercase
                tracking-[0.18em]
                text-[#d9043d]
              "
            >
              Viewer Activity
            </p>

            <h2
              className="
                mt-2
                text-3xl
                font-bold
                text-gray-950
              "
            >
              {summary.profileViewersCount}{" "}
              profile viewer
              {summary.profileViewersCount ===
              1
                ? ""
                : "s"}
            </h2>

            <p
              className="
                mt-2
                text-sm
                text-gray-500
              "
            >
              {summary.totalProfileViews}{" "}
              total profile view
              {summary.totalProfileViews ===
              1
                ? ""
                : "s"}{" "}
              from those viewers.
            </p>
          </div>

          <button
            type="button"
            // Back to wherever the user came from (Home's Profile Viewers
            // "View all" or the Profile page); Profile when opened directly.
            onClick={() =>
              goBackOr(navigate, "/profile")
            }
            className="
              inline-flex
              h-10
              items-center
              justify-center
              rounded-md
              border
              border-gray-300
              px-4
              text-sm
              font-semibold
              text-gray-700
              cursor-pointer
              transition
              hover:bg-gray-50
            "
          >
            Back to Profile
          </button>
        </div>

        {/* =====================================================
            LOADING
        ===================================================== */}

        {loading ? (
          <div className="mt-8">
            <ProfileGridSkeleton
              count={3}
            />
          </div>
        ) : null}

        {/* =====================================================
            ERROR
        ===================================================== */}

        {!loading && error ? (
          <div
            className="
              mt-8
              rounded-lg
              border
              border-red-100
              bg-red-50
              px-5
              py-4
              text-sm
              font-medium
              text-red-600
            "
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={() =>
                loadViewers(1, true)
              }
              className="
                mt-3
                cursor-pointer
                font-semibold
                underline
                underline-offset-4
              "
            >
              Try again
            </button>
          </div>
        ) : null}

        {/* =====================================================
            NO VIEWERS
        ===================================================== */}

        {!loading &&
        !error &&
        !viewers.length ? (
          <div
            className="
              mt-8
              rounded-lg
              border
              border-dashed
              border-gray-300
              bg-gray-50
              px-6
              py-16
              text-center
            "
          >
            <p
              className="
                text-lg
                font-semibold
                text-gray-800
              "
            >
              No profile viewers yet
            </p>

            <p
              className="
                mt-2
                text-sm
                text-gray-500
              "
            >
              When someone views your
              profile, they will appear
              here.
            </p>
          </div>
        ) : null}

        {/* =====================================================
            VIEWER LIST
        ===================================================== */}

        {!loading &&
        !error &&
        viewers.length ? (
          <>
            <div
              className="
                mt-8
                grid
                gap-4
                sm:grid-cols-2
                lg:grid-cols-3
                xl:grid-cols-4
              "
            >
              {viewers.map(
                (viewer, index) => {
                  const viewerId =
                    viewer?.profileId ||
                    viewer?.userId ||
                    viewer?.id ||
                    viewer?._id ||
                    `viewer-${index}`;

                  return (
                    <div
                      key={viewerId}
                    >
                      <ProfileCard
                        profile={viewer}
                        onAccessRequired={setAccessRequired}
                      />

                      <p
                        className="
                          mt-2
                          text-xs
                          font-medium
                          text-gray-500
                        "
                      >
                        Viewed{" "}
                        {formatViewedAt(
                          viewer?.viewedAt,
                        ) ||
                          "recently"}

                        {Number(
                          viewer?.viewCount,
                        ) > 1
                          ? ` - ${Number(
                              viewer.viewCount,
                            )} total visits`
                          : ""}
                      </p>
                    </div>
                  );
                },
              )}
            </div>

            {/* =================================================
                LOAD MORE
            ================================================= */}

            {hasNextPage ? (
              <div
                className="
                  mt-8
                  flex
                  justify-center
                "
              >
                <button
                  type="button"
                  onClick={() =>
                    loadViewers(
                      nextPage,
                      false,
                    )
                  }
                  disabled={
                    loadingMore
                  }
                  className="
                    inline-flex
                    h-11
                    items-center
                    justify-center
                    rounded-md
                    bg-[#d9043d]
                    px-6
                    text-sm
                    font-semibold
                    text-white
                    cursor-pointer
                    transition
                    hover:bg-[#bb0034]
                    disabled:cursor-not-allowed
                    disabled:opacity-70
                  "
                >
                  {loadingMore
                    ? "Loading..."
                    : "Load more"}
                </button>
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      <AccessRequiredModal
        state={accessRequired}
        onClose={() => setAccessRequired(null)}
      />
    </ProfileShell>
  );
};

export default ProfileViewers;