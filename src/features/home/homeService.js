import {
  filterOptions as fallbackFilterOptions,
} from "./homeData";

import {
  buildVendorCategories,
  fallbackVendorCategories,
  getPublicVendors,
} from "../vendor/vendorService";

import {
  buildMembershipSummary,
} from "./membershipSummary";

import {
  API_ORIGIN,
  apiRequest,
} from "../../lib/axiosInstance";

import {
  educationOptions,
  getPreferredMaritalStatusOptions,
  indianStateOptions,
  professionOptions,
} from "../../onboarding/onboardingOptions";

/* =========================================================
   DISPLAY NAME
========================================================= */

const displayName = (currentUser) => {
  return (
    [
      currentUser?.firstName,
      currentUser?.lastName,
    ]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    currentUser?.profileCode ||
    currentUser?.mobile ||
    "User"
  );
};

/* =========================================================
   PROFILE PLACEHOLDER
========================================================= */

const profilePlaceholder = (profile) => {
  if (profile?.gender === "FEMALE") {
    return "/home/profile-2.png";
  }

  if (profile?.gender === "MALE") {
    return "/home/profile-1.png";
  }

  return "/home/profile-3.png";
};

/* =========================================================
   IMAGE URL
========================================================= */

const imageUrl = (
  url,
  fallback = "/home/profile-3.png",
) => {
  if (!url) {
    return fallback;
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${API_ORIGIN}/${String(url)
    .replace(/^\/+/, "")
    .replace(/\\/g, "/")}`;
};

/* =========================================================
   NORMALIZE PROFILE
========================================================= */

const normalizeProfile = (profile) => {
  const requestStatus = String(
    profile?.requestStatus || "",
  ).toUpperCase();

  return {
    id:
      profile?.id ||
      profile?._id ||
      profile?.profileId,

    profileId:
      profile?.profileId ||
      profile?.id ||
      profile?._id,

    userId: profile?.userId || "",

    name: profile?.name || "Profile",

    age: profile?.age || "-",

    gender: profile?.gender || "",

    maritalStatus:
      profile?.maritalStatus || "",

    religion: profile?.religion || "",

    caste: profile?.caste || "",

    casteId: profile?.casteId || "",

    subCaste: profile?.subCaste || "",

    education: profile?.education || "",

    profession:
      profile?.profession ||
      "Profession not added",

    location:
      profile?.location ||
      "Location not added",

    district: profile?.district || "",

    state: profile?.state || "",

    image: imageUrl(
      profile?.image,
      profilePlaceholder(profile),
    ),

    matchPercentage:
      profile?.matchPercentage ??
      profile?.matchPercent ??
      profile?.completionPercentage ??
      0,

    matchPercent:
      profile?.matchPercent ??
      profile?.matchPercentage ??
      profile?.completionPercentage ??
      0,

    verified: Boolean(profile?.verified),

    requestSent: Boolean(
      profile?.requestSent ||
        requestStatus === "PENDING",
    ),

    interested: Boolean(
      profile?.interested ||
        profile?.isInterested,
    ),

    connected: Boolean(
      profile?.connected,
    ),

    requestStatus:
      requestStatus || null,

    bothHaveActivePlans: Boolean(
      profile?.bothHaveActivePlans,
    ),
    // Whether you've viewed their contact / chat is open (both viewed),
    // so the card shows Chat Now instead of View Contact after a reload.
    isContactUnlocked: Boolean(profile?.isContactUnlocked),
    isChatUnlocked: Boolean(profile?.isChatUnlocked),
  };
};

/* =========================================================
   AGE
========================================================= */

const getAge = (dob) => {
  const birthDate = new Date(dob);

  if (Number.isNaN(birthDate.getTime())) {
    return "";
  }

  const today = new Date();

  let age =
    today.getFullYear() -
    birthDate.getFullYear();

  const monthDiff =
    today.getMonth() -
    birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 &&
      today.getDate() <
        birthDate.getDate())
  ) {
    age -= 1;
  }

  return age;
};

/* =========================================================
   NORMALIZE RELATIONSHIP PROFILE
========================================================= */

const normalizeRelationshipProfile = (
  item,
) => {
  const profile =
    item?.profile || item;

  const user =
    item?.user || {};

  const basic =
    profile?.basicInfo || {};

  const photo =
    profile?.photos?.find(
      (entry) => entry.isProfilePhoto,
    ) ||
    profile?.photos?.[0];

  const matchPercent =
    item?.matchPercentage ??
    item?.matchPercent ??
    profile?.matchPercentage ??
    profile?.matchPercent ??
    0;

  return normalizeProfile({
    id:
      profile?._id ||
      item?.profileId ||
      item?._id,

    profileId:
      profile?._id ||
      item?.profileId ||
      item?._id,

    userId:
      user?._id ||
      item?.userId,

    name:
      [
        basic.firstName ||
          user.firstName,

        basic.lastName ||
          user.lastName,
      ]
        .filter(Boolean)
        .join(" ")
        .trim() ||
      user.profileCode,

    age: basic.dob
      ? getAge(basic.dob)
      : undefined,

    gender:
      basic.gender ||
      profile?.gender ||
      user?.gender ||
      "",

    maritalStatus:
      basic.maritalStatus ||
      profile?.maritalStatus ||
      "",

    religion:
      basic.religion ||
      profile?.religion ||
      "",

    caste:
      basic.customCasteName ||
      basic.caste?.casteName ||
      profile?.caste ||
      "",

    casteId:
      basic.caste?._id ||
      basic.caste?.id ||
      "",

    subCaste:
      basic.subCaste || "",

    education:
      profile?.education
        ?.highestQualification ||
      "",

    profession:
      profile?.employment
        ?.designation ||
      "",

    location: [
      profile?.address?.current?.district,

      profile?.address?.current?.state ||
        profile?.address?.current
          ?.stateOrProvince,
    ]
      .filter(Boolean)
      .join(", "),

    state:
      profile?.address?.current?.state ||
      profile?.address?.current
        ?.stateOrProvince ||
      "",

    image: photo?.url,

    matchPercentage:
      matchPercent,

    matchPercent,

    // "Verified" badge = active plan, decided by the server.
    verified: Boolean(profile?.verified),

    bothHaveActivePlans: Boolean(
      item?.bothHaveActivePlans,
    ),
    // Whether you've viewed their contact / chat is open (both viewed),
    // so the card shows Chat Now instead of View Contact after a reload.
    isContactUnlocked: Boolean(item?.isContactUnlocked),
    isChatUnlocked: Boolean(item?.isChatUnlocked),
  });
};

/* =========================================================
   NORMALIZE FILTER VALUE
========================================================= */

const normalizeFilterValue = (value) => {
  if (
    value === undefined ||
    value === null
  ) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .filter(
        (item) =>
          item !== undefined &&
          item !== null &&
          String(item).trim() !== "",
      )
      .map((item) =>
        String(item).trim(),
      );
  }

  const stringValue =
    String(value).trim();

  if (!stringValue) {
    return [];
  }

  /*
   * Backward compatibility.
   *
   * Supports:
   *
   * caste=id1,id2
   *
   * as well as:
   *
   * caste=id1
   * caste=id2
   */
  return stringValue
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

/* =========================================================
   QUERY STRING
========================================================= */

/*
 * MULTI-SELECT FILTERS
 *
 * Arrays are sent as repeated query parameters.
 *
 * Example:
 *
 * caste=id1&caste=id2
 *
 * education=degree1&education=degree2
 *
 * This is preferable to:
 *
 * caste=id1,id2
 *
 * because the backend can read each selected
 * value separately.
 */

const buildQueryString = (params = {}) => {
  const searchParams =
    new URLSearchParams();

  Object.entries(params).forEach(
    ([key, value]) => {
      if (
        value === undefined ||
        value === null
      ) {
        return;
      }

      /*
       * ARRAY / MULTI SELECT
       */
      if (Array.isArray(value)) {
        const normalizedValues =
          normalizeFilterValue(value);

        normalizedValues.forEach(
          (item) => {
            searchParams.append(
              key,
              item,
            );
          },
        );

        return;
      }

      /*
       * SINGLE VALUE
       */
      const normalizedValue =
        String(value).trim();

      if (!normalizedValue) {
        return;
      }

      searchParams.set(
        key,
        normalizedValue,
      );
    },
  );

  const query =
    searchParams.toString();

  return query
    ? `?${query}`
    : "";
};

/* =========================================================
   SEARCH PROFILES
========================================================= */

export const searchProfiles = async (
  params = {},
) => {
  // "Working Location" in the filter UI is now a District/City picker --
  // internal state/URL params still call it workingLocation to avoid a
  // wider rename, but the backend's filter field for this is `district`.
  const {
    workingLocation,
    ...restParams
  } = params;

  const normalizedParams = {
    ...restParams,
    ...(workingLocation !== undefined
      ? { district: workingLocation }
      : {}),
  };

  const cleanParams = {};

  Object.entries(normalizedParams).forEach(
    ([key, value]) => {
      if (
        value === undefined ||
        value === null
      ) {
        return;
      }

      /*
       * MULTI SELECT
       */
      if (Array.isArray(value)) {
        const cleanArray =
          normalizeFilterValue(value);

        if (cleanArray.length) {
          cleanParams[key] =
            cleanArray;
        }

        return;
      }

      /*
       * SINGLE SELECT
       */
      const cleanValue =
        String(value).trim();

      if (!cleanValue) {
        return;
      }

      cleanParams[key] =
        cleanValue;
    },
  );

  console.log(
    "[homeService] Search params:",
    cleanParams,
  );

  const queryString =
    buildQueryString(
      cleanParams,
    );

  const url =
    `/user/search${queryString}`;

  console.log(
    "[homeService] Search URL:",
    url,
  );

  const data =
    await apiRequest({
      url,
    });

  console.log(
    "[homeService] Search response:",
    data,
  );

  const profiles =
    (
      data?.profiles || []
    ).map(normalizeProfile);

  return {
    // Server prioritizes the viewer's caste and education. Keep its order.
    profiles,

    pagination:
      data?.pagination || {
        page:
          Number(
            cleanParams.page,
          ) || 1,

        totalPages: 0,

        total: 0,

        hasNextPage: false,
      },
  };
};

/* =========================================================
   INTEREST
========================================================= */

export const addInterest = async (
  profileId,
) => {
  return apiRequest({
    url:
      `/relationship/interests/${profileId}`,
    method: "POST",
  });
};

export const removeInterest = async (
  profileId,
) => {
  return apiRequest({
    url:
      `/relationship/interests/${profileId}`,
    method: "DELETE",
  });
};

/* =========================================================
   CONNECTION REQUEST
========================================================= */

export const sendConnectionRequest =
  async (profileId) => {
    return apiRequest({
      url:
        `/relationship/requests/${profileId}`,
      method: "POST",

      body: JSON.stringify({}),
    });
  };

/* =========================================================
   RECEIVED REQUESTS
========================================================= */

export const getReceivedRequests =
  async () => {
    const data =
      await apiRequest({
        url:
          "/relationship/requests/received?limit=3&status=PENDING",
      });

    return (
      data?.requests || []
    ).map(
      (request, index) => {
        const profile =
          normalizeRelationshipProfile(
            request,
          );

        return {
          ...profile,

          id:
            request?._id ||
            request?.profileId ||
            index,

          receivedAt:
            request?.createdAt
              ? `Interest Received ${new Date(
                  request.createdAt,
                ).toLocaleDateString(
                  "en-IN",
                )}`
              : "Interest Received",

          avatar:
            profile.image,
        };
      },
    );
  };

/* =========================================================
   INTERESTED PROFILES
========================================================= */

export const getInterestedProfiles =
  async ({
    limit = 3,
    page = 1,
  } = {}) => {
    const result =
      await getInterestedProfilesPage({
        limit,
        page,
      });

    return result.profiles;
  };

export const getInterestedProfilesPage =
  async ({
    limit = 24,
    page = 1,
  } = {}) => {
    const safeLimit =
      Math.min(
        Math.max(
          Number(limit) || 24,
          1,
        ),
        50,
      );

    const safePage =
      Math.max(
        Number(page) || 1,
        1,
      );

    const data =
      await apiRequest({
        url:
          `/relationship/interests/me${buildQueryString(
            {
              limit: safeLimit,
              page: safePage,
            },
          )}`,
      });

    return {
      profiles:
        (
          data?.interests || []
        ).map(
          normalizeRelationshipProfile,
        ),

      pagination:
        data?.pagination || {
          page: safePage,
          totalPages: 0,
          total: 0,
        },
    };
  };

export const getAllInterestedProfiles =
  async () => {
    const firstPage =
      await getInterestedProfilesPage({
        limit: 50,
        page: 1,
      });

    const totalPages =
      Math.max(
        Number(
          firstPage.pagination
            ?.totalPages,
        ) || 1,
        1,
      );

    if (totalPages === 1) {
      return firstPage;
    }

    const remainingPages =
      await Promise.all(
        Array.from(
          {
            length:
              totalPages - 1,
          },
          (_, index) =>
            getInterestedProfilesPage({
              limit: 50,
              page: index + 2,
            }),
        ),
      );

    return {
      profiles: [
        firstPage,
        ...remainingPages,
      ].flatMap(
        (page) =>
          page.profiles,
      ),

      pagination:
        firstPage.pagination,
    };
  };

/* =========================================================
   FILTER OPTIONS
========================================================= */

export const getFilterOptions =
  async (gender) => {
    try {
      const [
        data,
        religionData,
      ] = await Promise.all([
        apiRequest({
          url: "/caste/options",
        }),

        apiRequest({
          url: "/caste/religions",
        }),
      ]);

      const castes =
        data?.castes || [];

      return {
        religions:
          religionData?.religions ||
          [],

        castes:
          castes.map(
            (caste) => ({
              label:
                caste?.casteName ||
                caste?.name ||
                "",

              value:
                caste?._id ||
                caste?.id ||
                "",

              religion:
                caste?.religion ||
                "",

              subCastes:
                caste?.subCastes ||
                [],
            }),
          ),

        subCastes: [
          ...new Map(
            castes
              .flatMap(
                (caste) =>
                  caste?.subCastes ||
                  [],
              )
              .map(
                (subCaste) => [
                  String(
                    subCaste?._id ||
                      subCaste?.id ||
                      subCaste?.value ||
                      subCaste?.name ||
                      subCaste,
                  ),

                  subCaste,
                ],
              ),
          ).values(),
        ],

        maritalStatus:
          getPreferredMaritalStatusOptions(gender),

        indianStates:
          indianStateOptions,

        education:
          educationOptions,

        professions:
          professionOptions,
      };
    } catch (error) {
      console.error(
        "[homeService] Unable to load filter options:",
        error,
      );

      return {
        ...fallbackFilterOptions,

        maritalStatus:
          getPreferredMaritalStatusOptions(gender),

        indianStates:
          indianStateOptions,

        education:
          educationOptions,

        professions:
          professionOptions,
      };
    }
  };

/* =========================================================
   HOME DASHBOARD
========================================================= */

export const getHomeDashboard =
  async (currentUser, gender) => {
    const [
      filters,
      matchesResult,
      requestsResult,
      interestsResult,
      vendorsResult,
      membershipResult,
      accessResult,
    ] =
      await Promise.allSettled([
        getFilterOptions(gender),

        searchProfiles({
          limit: 8,
          strictMatch: true,
        }),

        getReceivedRequests(),

        getInterestedProfiles(),

        getPublicVendors(),

        apiRequest({
          url:
            "/membership/me/active",
        }),

        apiRequest({
          url:
            "/membership/me/access",
        }),
      ]);

    const vendorServices =
      vendorsResult.status ===
      "fulfilled"
        ? buildVendorCategories(
            vendorsResult.value,
          ).slice(0, 4)
        : fallbackVendorCategories.slice(
            0,
            4,
          );

    return {
      user: {
        name:
          displayName(
            currentUser,
          ),

        membership:
          buildMembershipSummary(
            membershipResult.status ===
              "fulfilled"
              ? membershipResult.value
              : null,

            accessResult.status ===
              "fulfilled"
              ? accessResult.value
              : null,
          ),
      },

      filters:
        filters.status ===
        "fulfilled"
          ? filters.value
          : fallbackFilterOptions,

      matches:
        matchesResult.status ===
        "fulfilled"
          ? matchesResult.value
              .profiles
          : [],

      matchesPagination:
        matchesResult.status ===
        "fulfilled"
          ? matchesResult.value
              .pagination
          : {
              page: 1,
              totalPages: 0,
              total: 0,
            },

      matchesError:
        matchesResult.status ===
        "rejected"
          ? matchesResult.reason
              ?.message ||
            "Unable to load matches."
          : "",

      receivedRequests:
        requestsResult.status ===
        "fulfilled"
          ? requestsResult.value
          : [],

      interestedProfiles:
        interestsResult.status ===
        "fulfilled"
          ? interestsResult.value
          : [],

      vendorServices,
    };
  };
