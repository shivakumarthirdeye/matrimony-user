export const maritalStatusOptions = [
  { value: "NEVER_MARRIED", label: "Never Married" },
  { value: "DIVORCED", label: "Divorced" },
  { value: "WIDOWED", label: "Widowed" },
  { value: "AWAITING_DIVORCE", label: "Awaiting Divorce" },
];

// For "Preferred Marital Status" (partner preference) only -- the partner
// being searched for is (usually) the opposite gender of the logged-in
// user, so "Widowed" is shown as it would describe them.
export const getPreferredMaritalStatusOptions = (gender) =>
  maritalStatusOptions.map((option) =>
    option.value === "WIDOWED"
      ? {
          ...option,
          label:
            gender === "MALE"
              ? "Widow (Girl)"
              : gender === "FEMALE"
                ? "Widower (Boy)"
                : "Widowed",
        }
      : option,
  );

export const dietOptions = [
  { value: "VEG", label: "Veg" },
  { value: "NON_VEG", label: "Non Veg" },
  { value: "EGGITARIAN", label: "Eggitarian" },
  { value: "JAIN", label: "Jain" },
  { value: "VEGAN", label: "Vegan" },
];

export const habitOptions = [
  { value: "NO", label: "No" },
  { value: "YES", label: "Yes" },
  { value: "OCCASIONALLY", label: "Occasionally" },
];

export const employmentTypeOptions = [
  { value: "PRIVATE", label: "Private Job" },
  { value: "GOVERNMENT", label: "Government Job" },
  { value: "SEMI_GOVERNMENT", label: "Semi Government Job" },
  { value: "BUSINESS", label: "Business" },
  { value: "AGRICULTURE", label: "Agriculture" },
];

export const annualIncomeSlabOptions = [
  { value: "BELOW_3L", label: "Below ₹3 Lakhs" },
  { value: "3L_5L", label: "₹3 – ₹5 Lakhs" },
  { value: "5L_10L", label: "₹5 – ₹10 Lakhs" },
  { value: "10L_20L", label: "₹10 – ₹20 Lakhs" },
  { value: "20L_50L", label: "₹20 – ₹50 Lakhs" },
  { value: "ABOVE_50L", label: "Above ₹50 Lakhs" },
];

export const businessTypeOptions = [
  { value: "RETAIL", label: "Retail" },
  { value: "INDUSTRIAL", label: "Industrial" },
  { value: "TRADING", label: "Trading" },
  { value: "MANUFACTURING", label: "Manufacturing" },
  { value: "SERVICES", label: "Services" },
  { value: "OTHER", label: "Other" },
];

export const rashiOptions = [
  { value: "MESHA", label: "Mesha (Aries)" },
  { value: "VRISHABHA", label: "Vrishabha (Taurus)" },
  { value: "MITHUNA", label: "Mithuna (Gemini)" },
  { value: "KARKA", label: "Karka (Cancer)" },
  { value: "SIMHA", label: "Simha (Leo)" },
  { value: "KANYA", label: "Kanya (Virgo)" },
  { value: "TULA", label: "Tula (Libra)" },
  { value: "VRISCHIKA", label: "Vrischika (Scorpio)" },
  { value: "DHANU", label: "Dhanu (Sagittarius)" },
  { value: "MAKARA", label: "Makara (Capricorn)" },
  { value: "KUMBHA", label: "Kumbha (Aquarius)" },
  { value: "MEENA", label: "Meena (Pisces)" },
];

export const nakshatraOptions = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
].map((item) => ({ value: item, label: item }));

// Canonical hobby sections (same as the server, mobile app and admin
// panel). "Others" appears in every section but is stored once.
export const hobbyGroups = [
  {
    title: "Entertainment",
    options: ["Music", "Movies", "Web Series", "Reading", "Podcasts", "Others"],
  },
  {
    title: "Lifestyle & Activities",
    options: [
      "Traveling",
      "Cooking",
      "Gardening",
      "Shopping",
      "Driving",
      "Smoking",
      "Drinking",
      "Others",
    ],
  },
  {
    title: "Fitness & Health",
    options: ["Gym", "Yoga", "Running", "Meditation", "Sports", "Cycling", "Others"],
  },
];

export const religionOptions = [
  "Hindu",
  "Muslim",
  "Christian",
  "Jain",
  "Sikh",
  "Buddhist",
].map((item) => ({ value: item, label: item }));

export const educationOptions = [
  "10th",
  "12th",
  "Diploma",
  "ITI",
  "B.Tech",
  "B.E",
  "BCA",
  "BBA",
  "B.Com",
  "BA",
  "M.Tech",
  "MCA",
  "MBA",
  "M.Com",
  "MA",
  "M.Sc",
  "MSW",
  "MBBS",
  "BDS",
  "PhD",
  "CA",
  "CS",
  "Others"
].map((item) => ({ value: item, label: item }));

export const residentOptions = [
  { value: "Indian", label: "Indian" },
  { value: "NRI", label: "NRI" },
];

export const indianStateOptions = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
].map((item) => ({ value: item, label: item }));

export const professionOptions = [
  "Software Engineer",
  "Senior Software Engineer",
  "Team Lead",
  "Project Manager",
  "Doctor",
  "Teacher",
  "Professor",
  "Lawyer",
  "Business Owner",
  "Government Officer",
    "Associate",
  "Manager",
  "Mid-Senior",
  "Senior",
  "Director",
  "VP",
  "Executive",
  "Senior Executive",
  "Others",
].map((item) => ({ value: item, label: item }));
