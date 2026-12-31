import { API_ORIGIN, apiRequest } from "../../lib/axiosInstance";

const vendorImageMap = {
  catering: "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/vendor/catering-service.webp",
  decoration: "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/vendor/decoration-service.webp",
  "event-manager": "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/vendor/event-manager-service.webp",
  photography: "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/vendor/photography-service.webp",
  beautician: "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/vendor/beautician-service.webp",
  "wedding-planner": "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/vendor/wedding-planner-service.webp",
  "wedding-services": "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/vendor/wedding-services-service.webp",
  "marriage-hall": "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/vendor/marriage-hall-service.webp",
};

const fallbackImage = vendorImageMap.photography;

export const fallbackVendorCategories = [
  {
    id: "photography",
    title: "Photography",
    description: "Professional wedding photography and candid shoots",
    icon: "camera",
    image: vendorImageMap.photography,
    featured: true,
  },
  {
    id: "catering",
    title: "Catering",
    description: "Traditional and modern wedding catering services",
    icon: "catering",
    image: vendorImageMap.catering,
  },
  {
    id: "beautician",
    title: "Beautician",
    description: "Bridal makeup and beauty services",
    icon: "beauty",
    image: vendorImageMap["beautician"],
  },
  {
    id: "wedding-planner",
    title: "Wedding Planner",
    description: "Complete wedding planning and coordination",
    icon: "planner",
    image: vendorImageMap["wedding-planner"],
  },
  {
    id: "wedding-services",
    title: "Wedding Services",
    description: "End-to-end wedding planning and management",
    icon: "wedding",
    image: vendorImageMap["wedding-services"],
  },
  {
    id: "marriage-hall",
    title: "Marriage Hall",
    description: "Venues and halls for wedding celebrations",
    icon: "hall",
    image: vendorImageMap["marriage-hall"],
  },
];

const categoryDescriptions = {
  photography: "Professional wedding photography and candid shoots",
  photographer: "Professional wedding photography and candid shoots",
  photographers: "Professional wedding photography and candid shoots",
  catering: "Traditional and modern wedding catering services",
  caterings: "Traditional and modern wedding catering services",
  beautician: "Bridal makeup and beauty services",
  "wedding planner": "Complete wedding planning and coordination",
  "wedding services": "End-to-end wedding planning and management",
  "marriage hall": "Venues and halls for wedding celebrations",
  decoration: "Wedding decoration and event styling services",
  "event manager": "Wedding event planning and coordination",
};

const categoryIcons = {
  photography: "camera",
  photographer: "camera",
  photographers: "camera",
  catering: "catering",
  caterings: "catering",
  beautician: "beauty",
  "wedding planner": "planner",
  "wedding services": "wedding",
  "marriage hall": "hall",
};

const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const titleCase = (value) =>
  String(value || "")
    .replace(/[-_]/g, " ")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const imageUrl = (url) => {
  if (!url) return fallbackImage;
  if (/^https?:\/\//.test(url)) return url;
  return `${API_ORIGIN}/${String(url).replace(/^\/+/, "").replace(/\\/g, "/")}`;
};

const normalizeVendor = (vendor) => {
  const category = vendor?.serviceCategory || "Wedding Services";

  return {
    id: vendor?._id || vendor?.id || vendor?.slug || slugify(vendor?.vendorName),
    name: vendor?.vendorName || "Wedding Vendor",
    slug: vendor?.slug || slugify(vendor?.vendorName),
    category,
    categoryKey: slugify(category),
    location: vendor?.location || "Bangalore, Karnataka",
    contactNumber: vendor?.contactNumber || "",
    experience: Number(vendor?.experience || 0),
    portfolioLink: vendor?.portfolioLink || "",
    about:
      vendor?.about ||
      `${titleCase(category)} service recommended for matrimonial users`,
    image: imageUrl(vendor?.image?.url),
    verified: true,
  };
};

// Always render the fixed, curated category list (correct order, icons,
// descriptions). We only use live vendor data to flag which categories
// currently have vendors — we never let live data override title/icon/
// description/order, since serviceCategory strings from the DB can be
// inconsistent (casing, whitespace, synonyms) and previously caused
// mismatched cards.
export const buildVendorCategories = (vendors) => {
  const liveKeys = new Set(
    (vendors || []).map((vendor) => slugify(titleCase(vendor.category)))
  );

  const knownKeys = new Set(fallbackVendorCategories.map((c) => c.id));

  const merged = fallbackVendorCategories.map((category) => ({
    ...category,
    hasVendors: liveKeys.has(category.id),
  }));

  // Append any genuinely new categories from live data that aren't in our
  // curated list yet, so new vendor categories still surface.
  (vendors || []).forEach((vendor) => {
    const label = titleCase(vendor.category);
    const key = slugify(label);
    if (knownKeys.has(key)) return;
    knownKeys.add(key);

    const description =
      categoryDescriptions[label.toLowerCase()] ||
      `${label} services recommended for matrimonial users`;

    merged.push({
      id: key,
      title: label,
      description,
      icon: categoryIcons[label.toLowerCase()] || "wedding",
      image: vendorImageMap[key] || fallbackImage,
      hasVendors: true,
    });
  });

  return merged;
};

export const getPublicVendors = async (params = {}) => {
  const data = await apiRequest({ url: "/vendor/public", params });
  return (data || []).map(normalizeVendor);
};
