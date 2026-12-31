import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useOutletContext } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";

import Container from "../../../components/layout/Container";
import BackButton from "../../../components/ui/BackButton";
import FilterPanel from "../components/FilterPanel";
import ProfileCard from "../components/ProfileCard";
import AccessRequiredModal from "../../connections/AccessRequiredModal";
import {
  getFilterOptions,
  searchProfiles,
} from "../homeService";
import { ProfileGridSkeleton } from "../../../components/ui/Skeleton";

/* =========================================================
   DEFAULT FILTERS
========================================================= */

const defaultFilters = {
  minAge: "",
  maxAge: "",

  /*
   * SINGLE SELECT
   */
  religion: "",
  maritalStatus: "",

  /*
   * MULTI SELECT
   */
  caste: [],
  subCaste: [],
  education: [],
  profession: [],
  preferredLocation: [],
  workingLocation: [],
};

/* =========================================================
   ARRAY URL HELPER
========================================================= */

const getArrayParam = (
  params,
  name,
) => {
  const values =
    params.getAll(name);

  /*
   * Backward compatibility for old URLs:
   *
   * ?caste=a,b,c
   */
  if (values.length === 1) {
    return values[0]
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return values.filter(
    (item) =>
      item !== undefined &&
      item !== null &&
      String(item).trim() !== "",
  );
};

/* =========================================================
   READ FILTERS FROM URL
========================================================= */

const readFiltersFromUrl = () => {
  const params =
    new URLSearchParams(
      window.location.search,
    );

  return {
    minAge:
      params.get("minAge") || "",

    maxAge:
      params.get("maxAge") || "",

    /*
     * SINGLE
     */
    religion:
      params.get("religion") || "",

    maritalStatus:
      params.get("maritalStatus") || "",

    /*
     * MULTI
     */
    caste: getArrayParam(
      params,
      "caste",
    ),

    subCaste: getArrayParam(
      params,
      "subCaste",
    ),

    education: getArrayParam(
      params,
      "education",
    ),

    profession: getArrayParam(
      params,
      "profession",
    ),

    preferredLocation:
      getArrayParam(
        params,
        "preferredLocation",
      ),

    workingLocation:
      getArrayParam(
        params,
        "workingLocation",
      ),
  };
};

/* =========================================================
   WRITE FILTERS TO URL
========================================================= */

const writeFiltersToUrl = (
  values,
) => {
  const params =
    new URLSearchParams();

  Object.entries(values).forEach(
    ([key, value]) => {
      /*
       * MULTI SELECT
       *
       * Example:
       *
       * ?caste=id1&caste=id2
       */
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (
            item !== undefined &&
            item !== null &&
            String(item).trim() !== ""
          ) {
            params.append(
              key,
              String(item),
            );
          }
        });

        return;
      }

      if (
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ""
      ) {
        params.set(
          key,
          String(value),
        );
      }
    },
  );

  const query =
    params.toString();

  window.history.replaceState(
    {},
    "",
    `/search${query ? `?${query}` : ""}`,
  );
};

/* =========================================================
   NORMALIZE FILTERS
========================================================= */

const normalizeArrayValue = (
  value,
) => {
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

const normalizeFilterValues = (
  values = {},
) => ({
  minAge:
    values.minAge == null
      ? ""
      : String(values.minAge),

  maxAge:
    values.maxAge == null
      ? ""
      : String(values.maxAge),

  religion:
    values.religion == null
      ? ""
      : String(values.religion),

  caste: normalizeArrayValue(
    values.caste,
  ),

  subCaste: normalizeArrayValue(
    values.subCaste,
  ),

  maritalStatus:
    values.maritalStatus == null
      ? ""
      : String(values.maritalStatus),

  education: normalizeArrayValue(
    values.education,
  ),

  profession: normalizeArrayValue(
    values.profession,
  ),

  preferredLocation:
    normalizeArrayValue(
      values.preferredLocation,
    ),

  workingLocation:
    normalizeArrayValue(
      values.workingLocation,
    ),
});

/* =========================================================
   MERGE PROFILES
========================================================= */

const mergeProfiles = (
  currentProfiles,
  nextProfiles,
) => {
  const seen = new Set();

  return [
    ...currentProfiles,
    ...nextProfiles,
  ].filter((profile) => {
    const key =
      profile.id ||
      profile.profileId ||
      profile.userId;

    if (!key) {
      return true;
    }

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);

    return true;
  });
};

/* =========================================================
   VALIDATE FILTERS
========================================================= */

const validateFilters = (
  values,
) => {
  const minAge =
    values.minAge !== "" &&
    values.minAge !== null &&
    values.minAge !== undefined
      ? Number(values.minAge)
      : null;

  const maxAge =
    values.maxAge !== "" &&
    values.maxAge !== null &&
    values.maxAge !== undefined
      ? Number(values.maxAge)
      : null;

  if (
    minAge !== null &&
    !Number.isFinite(minAge)
  ) {
    return "Minimum age must be a valid number.";
  }

  if (
    maxAge !== null &&
    !Number.isFinite(maxAge)
  ) {
    return "Maximum age must be a valid number.";
  }

  if (
    minAge !== null &&
    (minAge < 18 || minAge > 80)
  ) {
    return "Minimum age must be between 18 and 80.";
  }

  if (
    maxAge !== null &&
    (maxAge < 18 || maxAge > 80)
  ) {
    return "Maximum age must be between 18 and 80.";
  }

  if (
    minAge !== null &&
    maxAge !== null &&
    minAge > maxAge
  ) {
    return "Maximum age should be greater than minimum age.";
  }

  return "";
};

/* =========================================================
   SEARCH PAGE
========================================================= */

const Search = ({
  initialFilters,
}) => {
  const { headerProfile } = useOutletContext() || {};
  const currentUserGender = headerProfile?.basicInfo?.gender;

  /* =======================================================
     INITIAL FILTER VALUES
  ======================================================= */

  const [
    initialFilterValues,
  ] = useState(() => {
    const source =
      initialFilters ||
      readFiltersFromUrl();

    return {
      ...defaultFilters,
      ...normalizeFilterValues(
        source,
      ),
    };
  });

  /* =======================================================
     FILTER OPTIONS
  ======================================================= */

  const [filters, setFilters] =
    useState({
      religions: [],
      castes: [],
      subCastes: [],
      maritalStatus: [],
      education: [],
      professions: [],
      indianStates: [],
    });

  /* =======================================================
     CURRENT FILTER VALUES
  ======================================================= */

  const [
    filterValues,
    setFilterValues,
  ] = useState(
    initialFilterValues,
  );

  /* =======================================================
     APPLIED FILTERS
  ======================================================= */

  const [
    appliedFilters,
    setAppliedFilters,
  ] = useState(
    initialFilterValues,
  );

  /* =======================================================
     PROFILES
  ======================================================= */

  const [profiles, setProfiles] =
    useState([]);

  /* =======================================================
     PAGINATION
  ======================================================= */

  const [pagination, setPagination] =
    useState({
      page: 1,
      totalPages: 0,
      total: 0,
      hasNextPage: false,
    });

  /* =======================================================
     LOADING / ERROR
  ======================================================= */

  const [loading, setLoading] =
    useState(true);

  const [loadingMore, setLoadingMore] =
    useState(false);

  const [error, setError] =
    useState("");

  /* =======================================================
     ACCESS MODAL
  ======================================================= */

  const [
    accessRequired,
    setAccessRequired,
  ] = useState(null);

  /* =======================================================
     MOBILE FILTER DRAWER (presentational only -- shares the
     same filters/filterValues/updateFilter state as the
     desktop inline panel, no filter logic lives here)
  ======================================================= */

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

  /* =======================================================
     REQUEST CONTROL
  ======================================================= */

  const requestIdRef =
    useRef(0);

  const observerRef =
    useRef(null);

  /* =======================================================
     PAGINATION HELPERS
  ======================================================= */

  const hasNextPage = Boolean(
    pagination?.hasNextPage,
  );

  const nextPage =
    Number(
      pagination?.page || 1,
    ) + 1;

  /* =======================================================
     LOAD PROFILES
  ======================================================= */

  const loadProfiles =
    useCallback(
      async (
        page = 1,
        values = filterValues,
        { append = false } = {},
      ) => {
        const requestId =
          requestIdRef.current + 1;

        requestIdRef.current =
          requestId;

        const normalizedValues =
          normalizeFilterValues(
            values,
          );

        const validationError =
          validateFilters(
            normalizedValues,
          );

        if (validationError) {
          setError(
            validationError,
          );
          setLoading(false);
          setLoadingMore(false);
          return;
        }

        try {
          if (append) {
            setLoadingMore(true);
          } else {
            setLoading(true);
          }

          setError("");

          /*
           * Only update applied filters and
           * URL for a fresh search.
           */
          if (!append) {
            setAppliedFilters(
              normalizedValues,
            );

            writeFiltersToUrl(
              normalizedValues,
            );
          }

          /*
           * Search service handles arrays.
           */
          const result =
            await searchProfiles({
              ...normalizedValues,
              page,
              limit: 9,
            });

          /*
           * Ignore stale requests.
           */
          if (
            requestId !==
            requestIdRef.current
          ) {
            return;
          }

          const nextProfiles =
            Array.isArray(
              result?.profiles,
            )
              ? result.profiles
              : [];

          setProfiles(
            (
              previousProfiles,
            ) => {
              if (append) {
                return mergeProfiles(
                  previousProfiles,
                  nextProfiles,
                );
              }

              return nextProfiles;
            },
          );

          setPagination(
            result?.pagination || {
              page,
              totalPages: 0,
              total: 0,
              hasNextPage: false,
            },
          );
        } catch (err) {
          if (
            requestId !==
            requestIdRef.current
          ) {
            return;
          }

          setError(
            err?.message ||
              "Unable to search profiles.",
          );

          if (!append) {
            setProfiles([]);

            setPagination({
              page: 1,
              totalPages: 0,
              total: 0,
              hasNextPage: false,
            });
          }
        } finally {
          if (
            requestId ===
            requestIdRef.current
          ) {
            setLoading(false);
            setLoadingMore(false);
          }
        }
      },
      [filterValues],
    );

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    let ignore = false;

    const loadInitialData =
      async () => {
        try {
          const options =
            await getFilterOptions(currentUserGender);

          if (
            !ignore &&
            options
          ) {
            setFilters({
              religions:
                options.religions ||
                [],

              castes:
                options.castes ||
                [],

              subCastes:
                options.subCastes ||
                [],

              maritalStatus:
                options.maritalStatus ||
                [],

              education:
                options.education ||
                [],

              professions:
                options.professions ||
                [],

              indianStates:
                options.indianStates ||
                [],
            });
          }
        } catch {
          /*
           * Keep defaults if filter
           * options fail.
           */
        }

        if (!ignore) {
          loadProfiles(
            1,
            initialFilterValues,
          );
        }
      };

    loadInitialData();

    return () => {
      ignore = true;
    };

    // Initial load should happen only once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* =======================================================
     UPDATE FILTER
  ======================================================= */

  const updateFilter = (
    event,
  ) => {
    const {
      name,
      value,
    } = event.target;

    setFilterValues(
      (previousValues) => {
        /*
         * ===================================================
         * MULTI SELECT
         * ===================================================
         */

        if (Array.isArray(value)) {
          return {
            ...previousValues,

            [name]: value.map(
              (item) =>
                String(item),
            ),
          };
        }

        /*
         * ===================================================
         * CASTE - OLD SINGLE VALUE COMPATIBILITY
         * ===================================================
         */

        if (name === "caste") {
          const selectedCaste =
            filters.castes?.find(
              (item) =>
                String(
                  item.value,
                ) ===
                String(value),
            );

          return {
            ...previousValues,

            caste: value
              ? [String(value)]
              : [],

            religion:
              selectedCaste?.religion ||
              previousValues.religion,

            subCaste: [],
          };
        }

        /*
         * ===================================================
         * RELIGION
         * ===================================================
         */

        if (name === "religion") {
          const currentCastes =
            Array.isArray(
              previousValues.caste,
            )
              ? previousValues.caste
              : [];

          const validCastes =
            currentCastes.filter(
              (casteValue) => {
                const caste =
                  filters.castes?.find(
                    (item) =>
                      String(
                        item.value,
                      ) ===
                      String(
                        casteValue,
                      ),
                  );

                if (!caste) {
                  return false;
                }

                return (
                  String(
                    caste.religion,
                  ) ===
                  String(value)
                );
              },
            );

          return {
            ...previousValues,

            religion: value,

            caste: validCastes,

            subCaste:
              validCastes.length ===
              currentCastes.length
                ? previousValues.subCaste
                : [],
          };
        }

        /*
         * ===================================================
         * NORMAL SINGLE FILTER
         * ===================================================
         */

        return {
          ...previousValues,
          [name]: value,
        };
      },
    );
  };

  /* =======================================================
     RESET FILTERS
  ======================================================= */

  const resetFilters = async () => {
    requestIdRef.current += 1;

    const resetValues = {
      ...defaultFilters,

      caste: [],
      subCaste: [],
      education: [],
      profession: [],
      preferredLocation: [],
      workingLocation: [],
    };

    setFilterValues(
      resetValues,
    );

    setAppliedFilters(
      resetValues,
    );

    writeFiltersToUrl(
      resetValues,
    );

    try {
      setLoading(true);
      setLoadingMore(false);
      setError("");

      const result =
        await searchProfiles({
          page: 1,
          limit: 9,
        });

      setProfiles(
        Array.isArray(
          result?.profiles,
        )
          ? result.profiles
          : [],
      );

      setPagination(
        result?.pagination || {
          page: 1,
          totalPages: 0,
          total: 0,
          hasNextPage: false,
        },
      );
    } catch (err) {
      setProfiles([]);

      setPagination({
        page: 1,
        totalPages: 0,
        total: 0,
        hasNextPage: false,
      });

      setError(
        err?.message ||
          "Unable to load profiles.",
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  /* =======================================================
     CLEANUP OBSERVER
  ======================================================= */

  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  /* =======================================================
     INFINITE SCROLL
  ======================================================= */

  const loadNextPageRef =
    useCallback(
      (node) => {
        if (observerRef.current) {
          observerRef.current.disconnect();
        }

        if (
          !node ||
          loading ||
          loadingMore ||
          error ||
          !hasNextPage
        ) {
          return;
        }

        observerRef.current =
          new IntersectionObserver(
            ([entry]) => {
              if (
                entry.isIntersecting
              ) {
                observerRef.current?.disconnect();

                loadProfiles(
                  nextPage,
                  appliedFilters,
                  {
                    append: true,
                  },
                );
              }
            },
            {
              rootMargin:
                "360px 0px 360px 0px",
            },
          );

        observerRef.current.observe(
          node,
        );
      },
      [
        appliedFilters,
        error,
        hasNextPage,
        loadProfiles,
        loading,
        loadingMore,
        nextPage,
      ],
    );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="bg-white">
      <Container
        className="
          py-2
          sm:py-14
        "
      >
        {/* =================================================
            PAGE HEADER
        ================================================= */}

        <div
          className="
            mb-4
            flex
            flex-col
            gap-2
            sm:mb-8
            sm:flex-row
            sm:items-end
            sm:justify-between
            sm:gap-4
          "
        >
          <div className="flex items-start gap-3 sm:gap-4">
          <BackButton />
          <div>
            <h1
              className="
                text-lg
                font-medium
                tracking-normal
                text-gray-950
                sm:text-3xl
                lg:text-4xl
              "
            >
              <span
                className="
                  font-serif
                  font-bold
                  text-[#d9043d]
                "
              >
                Find
              </span>{" "}
              meaningful connections
            </h1>

            <p
              className="
                mt-1
                text-[10px]
                font-medium
                text-gray-400
                sm:mt-2
                sm:text-base
                lg:text-xl
              "
            >
              Browse profiles based on
              your preferences
            </p>
          </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <p
              className="
                text-[10px]
                font-semibold
                text-[#d9043d]
                sm:text-sm
              "
            >
              {pagination.total || 0}{" "}
              profiles found
            </p>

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
        </div>

        {/* =================================================
            FILTER PANEL -- desktop/tablet: inline, unchanged
        ================================================= */}

        <div className="hidden sm:block">
          <FilterPanel
            filters={filters}
            values={filterValues}
            onChange={updateFilter}
            onApply={() =>
              loadProfiles(
                1,
                filterValues,
              )
            }
            onReset={resetFilters}
            loading={loading}
            mode="search"
          />
        </div>

        {/* =================================================
            FILTER PANEL -- mobile: animated bottom sheet
        ================================================= */}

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
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-gray-500 hover:bg-gray-100"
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
                  loadProfiles(1, filterValues);
                  closeMobileFilters();
                }}
                onReset={resetFilters}
                loading={loading}
                mode="search"
              />
            </div>
          </div>
        ) : null}

        {/* =================================================
            ERROR
        ================================================= */}

        {error ? (
          <div
            className="
              mt-3
              rounded-lg
              border
              border-red-100
              bg-red-50
              px-3
              py-2
              text-[10px]
              font-medium
              text-red-600
              sm:mt-5
              sm:px-4
              sm:py-3
              sm:text-sm
            "
          >
            {error}
          </div>
        ) : null}

        {/* =================================================
            PROFILE SECTION
        ================================================= */}

        <section
          className="
            mt-4
            sm:mt-8
          "
        >
          {loading ? (
            <ProfileGridSkeleton
              count={9}
            />
          ) : profiles.length ? (
            <>
              <div
                className="
                  grid
                  grid-cols-1
                  gap-3
                  sm:grid-cols-3
                  sm:gap-3
                  lg:grid-cols-3
                  lg:gap-4
                  xl:grid-cols-4
                  xl:gap-5
                "
              >
                {profiles.map(
                  (profile) => (
                    <div
                      key={
                        profile.id ||
                        profile.profileId ||
                        profile.userId
                      }
                      className="
                        min-w-0
                        w-full
                        overflow-hidden
                      "
                    >
                      <ProfileCard
                        profile={
                          profile
                        }
                        onAccessRequired={
                          setAccessRequired
                        }
                      />
                    </div>
                  ),
                )}
              </div>

              {loadingMore ? (
                <div
                  className="
                    mt-4
                    sm:mt-8
                  "
                >
                  <ProfileGridSkeleton
                    count={3}
                  />
                </div>
              ) : null}

              <div
                ref={loadNextPageRef}
                className="h-8"
                aria-hidden="true"
              />

              {!hasNextPage ? (
                <p
                  className="
                    mt-4
                    text-center
                    text-[10px]
                    font-medium
                    text-gray-400
                    sm:mt-8
                    sm:text-sm
                  "
                >
                  You have reached the
                  end of the results.
                </p>
              ) : null}
            </>
          ) : (
            <div
              className="
                rounded-lg
                border
                border-gray-100
                bg-gray-50
                py-10
                text-center
                sm:py-20
              "
            >
              <h2
                className="
                  text-sm
                  font-bold
                  text-gray-900
                  sm:text-lg
                "
              >
                No profiles found
              </h2>

              <p
                className="
                  mt-1
                  px-4
                  text-[10px]
                  font-medium
                  text-gray-500
                  sm:mt-2
                  sm:text-sm
                "
              >
                Try changing age, caste,
                education, or
                location-state filters.
              </p>
            </div>
          )}
        </section>
      </Container>

      {/* =====================================================
          ACCESS REQUIRED MODAL
      ===================================================== */}

      <AccessRequiredModal
        state={accessRequired}
        onClose={() =>
          setAccessRequired(null)
        }
      />
    </div>
  );
};

export default Search;
