import { API_ORIGIN, apiRequest } from "../../lib/axiosInstance";

/* =========================================================
   QUERY STRING
========================================================= */

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    searchParams.set(key, value);
  });

  const query = searchParams.toString();

  return query ? `?${query}` : "";
};

/* =========================================================
   IMAGE URL
========================================================= */

const imageUrl = (url, fallback = "/profile/avatar.png") => {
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
   AGE
========================================================= */

const getAge = (dob) => {
  if (!dob) {
    return "";
  }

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
      today.getDate() < birthDate.getDate())
  ) {
    age -= 1;
  }

  return age;
};

/* =========================================================
   NORMALIZE VIEWER
========================================================= */

const normalizeViewer = (item) => {
  const profile = item?.profile || {};
  const user = item?.user || {};
  const basic = profile?.basicInfo || {};

  const photo =
    profile?.photos?.find(
      (entry) => entry?.isProfilePhoto,
    ) ||
    profile?.photos?.[0];

  const currentAddress =
    profile?.address?.current || {};

  const matchPercent =
    item?.matchPercentage ??
    item?.matchPercent ??
    profile?.matchPercentage ??
    profile?.matchPercent ??
    0;

  const profileId =
    item?.profileId ||
    profile?._id ||
    item?._id ||
    "";

  const userId =
    item?.userId ||
    user?._id ||
    "";

  return {
    id: String(profileId),

    profileId: String(profileId),

    userId: String(userId),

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
      user.profileCode ||
      "Profile",

    age:
      getAge(basic.dob) || "-",

    gender:
      basic.gender || "",

    religion:
      basic.religion || "",

    caste:
      basic.customCasteName ||
      basic.caste?.casteName ||
      basic.caste?.name ||
      "",

    subCaste:
      basic.subCaste || "",

    education:
      profile?.education
        ?.highestQualification || "",

    profession:
      profile?.employment
        ?.designation ||
      "Profession not added",

    location:
      [
        currentAddress.district,

        currentAddress.state ||
          currentAddress.stateOrProvince,

        currentAddress.country &&
        currentAddress.country !== "India"
          ? currentAddress.country
          : "",
      ]
        .filter(Boolean)
        .join(", ") ||
      "Location not added",

    image:
      imageUrl(photo?.url),

    matchPercentage:
      matchPercent,

    matchPercent,

    // "Verified" badge = active plan, decided by the server.
    verified: Boolean(profile?.verified),

    viewedAt:
      item?.viewedAt,

    firstViewedAt:
      item?.firstViewedAt,

    viewCount:
      Number(item?.viewCount || 0),

    bothHaveActivePlans:
      Boolean(item?.bothHaveActivePlans),
    // Whether you've viewed their contact / chat is open (both viewed),
    // so the card shows Chat Now instead of View Contact after a reload.
    isContactUnlocked: Boolean(item?.isContactUnlocked),
    isChatUnlocked: Boolean(item?.isChatUnlocked),
  };
};

/* =========================================================
   NORMALIZE API RESPONSE
========================================================= */

const unwrapResponse = (response) => {
  let result = response;

  /*
   * Handles:
   *
   * {
   *   viewers: [...]
   * }
   *
   * OR
   *
   * {
   *   data: {
   *     viewers: [...]
   *   }
   * }
   *
   * OR
   *
   * {
   *   data: {
   *     data: {
   *       viewers: [...]
   *     }
   *   }
   * }
   */

  if (
    result &&
    typeof result === "object" &&
    result.data !== undefined
  ) {
    result = result.data;
  }

  if (
    result &&
    typeof result === "object" &&
    result.data !== undefined
  ) {
    result = result.data;
  }

  return result || {};
};

/* =========================================================
   PROFILE VIEWERS SUMMARY
========================================================= */

export const getProfileViewersSummary =
  async () => {
    const response =
      await apiRequest({
        url:
          "/relationship/profile-viewers/me/summary",
      });

    const data =
      unwrapResponse(response);

    const pagination =
      data?.pagination ||
      data?.meta ||
      {};

    const viewers = Array.isArray(
      data?.viewers,
    )
      ? data.viewers
      : Array.isArray(data?.items)
        ? data.items
        : [];

    /*
     * Support all possible backend
     * count property names.
     */

    let profileViewersCount =
      Number(
        data?.profileViewersCount,
      );

    if (
      !Number.isFinite(
        profileViewersCount,
      ) ||
      profileViewersCount < 0
    ) {
      profileViewersCount =
        Number(
          data?.totalViewers ??
            data?.count ??
            data?.total ??
            pagination?.totalItems ??
            pagination?.total ??
            0,
        );
    }

    if (
      !Number.isFinite(
        profileViewersCount,
      ) ||
      profileViewersCount < 0
    ) {
      profileViewersCount =
        viewers.length;
    }

    let totalProfileViews =
      Number(
        data?.totalProfileViews,
      );

    if (
      !Number.isFinite(
        totalProfileViews,
      ) ||
      totalProfileViews < 0
    ) {
      totalProfileViews =
        Number(
          data?.total ??
            data?.totalViews ??
            profileViewersCount,
        );
    }

    if (
      !Number.isFinite(
        totalProfileViews,
      ) ||
      totalProfileViews < 0
    ) {
      totalProfileViews =
        viewers.reduce(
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
      profileViewersCount,
      totalProfileViews,

      count:
        profileViewersCount,

      totalViewers:
        profileViewersCount,

      total:
        totalProfileViews,

      viewers:
        viewers.map(
          normalizeViewer,
        ),

      pagination:
        data?.pagination ||
        null,
    };
  };

/* =========================================================
   PROFILE VIEWERS COUNT
========================================================= */

export const getProfileViewersCount = async () => {
  const response = await apiRequest({
    url: "/relationship/profile-viewers/me/count",
  });

  /*
   * IMPORTANT: use the same unwrapResponse() helper as
   * getProfileViewersSummary() / getProfileViewers() below.
   *
   * Previously this function only unwrapped a single level
   * of `.data` (`response?.data ?? response`), while the
   * backend/axios layer can return a *double*-wrapped shape:
   *
   *   { data: { data: { count: 5 } } }
   *
   * That mismatch meant `data.count` was always undefined
   * here and the button silently showed 0. Reusing
   * unwrapResponse() fixes that inconsistency.
   */

  const data = unwrapResponse(response);

  /*
   * Support all possible backend field names for the count,
   * same priority order used elsewhere in this file.
   */

  let count = Number(
    data?.profileViewersCount ??
      data?.count ??
      data?.totalViewers ??
      data?.total,
  );

  if (!Number.isFinite(count) || count < 0) {
    const pagination = data?.pagination || data?.meta || {};

    count = Number(
      pagination?.totalItems ?? pagination?.total ?? 0,
    );
  }

  /*
   * Last resort: if this endpoint ever returns a raw
   * viewers/items array instead of (or alongside) a count
   * field, fall back to its length instead of showing 0.
   */

  if (!Number.isFinite(count) || count < 0) {
    const viewers = Array.isArray(data?.viewers)
      ? data.viewers
      : Array.isArray(data?.items)
        ? data.items
        : [];

    count = viewers.length;
  }

  const safeCount =
    Number.isFinite(count) && count >= 0 ? count : 0;

  return {
    count: safeCount,
    profileViewersCount: safeCount,
    totalViewers: safeCount,
  };
};

/* =========================================================
   GET PROFILE VIEWERS
========================================================= */

export const getProfileViewers =
  async ({
    page = 1,
    limit = 12,
  } = {}) => {
    const safePage = Math.max(
      Number(page) || 1,
      1,
    );

    const safeLimit = Math.min(
      Math.max(
        Number(limit) || 12,
        1,
      ),
      50,
    );

    const data =
      await apiRequest({
        url:
          `/relationship/profile-viewers/me${buildQueryString(
            {
              page: safePage,
              limit: safeLimit,
            },
          )}`,
      });

    const response =
      unwrapResponse(data);

    const viewers = Array.isArray(
      response?.viewers,
    )
      ? response.viewers
      : Array.isArray(response?.items)
        ? response.items
        : [];

    const pagination =
      response?.pagination ||
      response?.meta ||
      {
        page: safePage,
        limit: safeLimit,
        total:
          Number(
            response?.total || 0,
          ),
        totalPages: 0,
      };

    /*
     * The backend profile-viewers
     * endpoint may return:
     *
     * count
     * total
     * totalViewers
     *
     * instead of:
     *
     * profileViewersCount
     * totalProfileViews
     *
     * Normalize all of them.
     */

    let profileViewersCount =
      Number(
        response?.profileViewersCount,
      );

    if (
      !Number.isFinite(
        profileViewersCount,
      ) ||
      profileViewersCount < 0
    ) {
      profileViewersCount =
        Number(
          response?.totalViewers ??
            response?.count ??
            pagination?.totalItems ??
            pagination?.total ??
            response?.total ??
            0,
        );
    }

    if (
      !Number.isFinite(
        profileViewersCount,
      ) ||
      profileViewersCount < 0
    ) {
      profileViewersCount =
        viewers.length;
    }

    let totalProfileViews =
      Number(
        response?.totalProfileViews,
      );

    if (
      !Number.isFinite(
        totalProfileViews,
      ) ||
      totalProfileViews < 0
    ) {
      totalProfileViews =
        Number(
          response?.total ??
            response?.totalViews ??
            profileViewersCount,
        );
    }

    if (
      !Number.isFinite(
        totalProfileViews,
      ) ||
      totalProfileViews < 0
    ) {
      totalProfileViews =
        viewers.reduce(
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
      viewers:
        viewers.map(
          normalizeViewer,
        ),

      pagination,

      profileViewersCount,

      totalProfileViews,

      /*
       * Keep these fields too for
       * backward compatibility with
       * existing frontend components.
       */

      count:
        profileViewersCount,

      totalViewers:
        profileViewersCount,

      total:
        totalProfileViews,
    };
  };