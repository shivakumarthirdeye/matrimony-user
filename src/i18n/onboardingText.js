/**
 * Onboarding translations for the web app.
 *
 * The language is chosen on the public site (shubhakalyana.com) and carried
 * over in the `lang` query parameter when the user is sent here; it is then
 * remembered in localStorage. English is the default and the fallback, so a
 * missing key can never blank out a label.
 *
 * Wording is kept identical to the mobile app so both feel like one product.
 * Only what the user reads is translated — values sent to the server
 * (MALE/FEMALE, caste ids, dropdown values) are untouched.
 */

export const ONBOARDING_LANGUAGES = ["en", "kn", "hi"];

export const DEFAULT_ONBOARDING_LANGUAGE = "en";

const LANGUAGE_STORAGE_KEY = "appLanguage";

const en = {
  common: {
    next: "Next",
    back: "Back",
    skip: "Skip",
    continue: "Continue",
    select: "Select",
    other: "Other",
    yes: "Yes",
    no: "No",
    chooseFromListInstead: "Choose from list instead",
    writeYourOwn: "Write your own",
    finish: "Finish",
  },

  details: {
    physicalTitle: "Marital",
    physicalHighlight: "Status",
    educationTitle: "Select your Highest",
    educationHighlight: "Qualification",
    familyTitle: "Enter your",
    familyHighlight: "Family Details",
    horoscopeTitle: "Enter your",
    horoscopeHighlight: "Horoscope Details",
    addressTitle: "Where do you",
    addressHighlight: "Live !",
    employmentTitle: "Add your",
    employmentHighlight: "Employment Details",
    aboutTitle: "About",
    aboutHighlight: "Yourself",
    hobbiesTitle: "Add your Hobbies and",
    hobbiesHighlight: "Interests",

    maritalStatus: "Marital Status",
    height: "Height",
    feet: "Ft",
    inches: "Inches",
    weight: "Weight",
    weightPlaceholder: "Enter weight",
    diet: "Diet",
    smoking: "Smoking",
    drinking: "Drinking",
    healthSelect: "Select yes or no",
    healthNotePlaceholder:
      "Briefly describe the condition or any relevant support needs",

    highestQualification: "Highest Qualification",
    college: "College / University",
    collegePlaceholder: "Enter your University name",

    annualIncome: "Add your Annual Income Details",
    incomePlaceholder: "Enter annual income",
    incomeSlab: "Select Income Slab",
    totalExperience: "Total Experience",
    selectExperience: "Select experience",
    experienceOther: "Other (enter exact years/months)",
    yearsPlaceholder: "Years",
    monthsPlaceholder: "Months",
    youWorkAs: "You work as",
    youWorkWith: "You work with",
    companyPlaceholder: "Company name",
    firmName: "Firm Name",
    firmNamePlaceholder: "Firm name",
    typeOfBusiness: "Type of Business",
    firmLocation: "Firm Location",
    firmLocationPlaceholder: "Enter your firm location",
    companyLocation: "Company Location",
    companyLocationPlaceholder: "Enter your company location",
    linkedin: "LinkedIn Link",

    fatherName: "Father's Name",
    fatherNamePlaceholder: "Enter Father's name",
    fatherOccupation: "Father's Occupation",
    fatherOccupationPlaceholder: "Father's occupation",
    motherName: "Mother's Name",
    motherNamePlaceholder: "Enter Mother's name",
    motherOccupation: "Mother's Occupation",
    motherOccupationPlaceholder: "Mother's occupation",
    familyType: "Family Type",
    selectFamilyType: "Select family type",
    joint: "Joint",
    nuclear: "Nuclear",
    brothers: "Brothers",
    sisters: "Sisters",
    enterNumber: "Enter number",
    selectDistrict: "Select District",
    selectStateFirst: "Select state first",

    rashi: "Rashi",
    nakshatra: "Nakshatra",

    currentAddress: "Add your current Address",
    permanentAddress: "Add your Permanent Address",
    sameAsCurrent: "Same as current",
    nri: "NRI",
    addressLine1: "Address Line 1",
    addressLine2: "Address Line 2 (optional)",
    country: "Country",
    stateProvince: "State / Province",
    postalCode: "Postal Code",

    aboutYouLabel: "Tell us about yourself",
    bioPlaceholder: "Add Bio",
  },

  partner: {
    title: "Select your",
    highlight: "Partner Preferences",
    age: "Preferred Age",
    minAge: "Minimum Age",
    maxAge: "Maximum Age",
    maritalStatus: "Preferred Marital Status",
    selectMaritalStatus: "Select marital status",
    religion: "Preferred Religion",
    selectReligion: "Select preferred religion",
    caste: "Preferred Caste",
    selectCaste: "Select preferred caste",
    loadingCastes: "Loading caste options...",
    subCaste: "Preferred Sub Caste",
    selectSubCaste: "Select preferred sub caste",
    profession: "Preferred Profession",
    selectProfession: "Select preferred profession",
    education: "Preferred Education",
    selectEducation: "Select preferred education",
    resident: "Preferred Resident",
    selectResident: "Select preferred resident",
  },

  photo: {
    title: "Almost there! Let's add your",
    highlight: "photo",
    subtitle: "Upload photo and get better matches",
    recentPhoto: "Please upload your most recent photo",
    uploadLabel: "Upload profile photo",
    keepExisting: "Keep existing photo",
    guidelines: "Photo Guidelines",
    dos: "Do's",
    donts: "Don't",
    replacePhoto: "Replace Photo",
    uploadFromComputer: "Upload from Computer",
    do1: "Your photo should be front facing and your entire face should be visible.",
    do2: "Ensure that your photo is recent and not with a group.",
    do3: "Use a JPG or PNG photo.",
    dont1: "Watermarked, morphed, unclear or irrelevant photographs may be rejected.",
  },

  aadhaar: {
    title: "One Last Thing ! Upload your Aadhaar Card",
    number: "Aadhaar Card Number",
    numberPlaceholder: "1234 5678 9012",
    dropTitle: "Choose a file or drag & drop it here",
    browse: "Browse File",
    viewCurrent: "View current Aadhaar file",
    keepExisting: "Keep existing document",
  },

  review: {
    title: "Your profile has been created,",
    highlight: "Congratulations!",
    subtitle: "We are reviewing your profile, stay tuned.",
    goHome: "Go Back to Homepage",
  },
};

const kn = {
  common: {
    next: "ಮುಂದೆ",
    back: "ಹಿಂದೆ",
    skip: "ಬಿಟ್ಟುಬಿಡಿ",
    continue: "ಮುಂದುವರಿಸಿ",
    select: "ಆಯ್ಕೆಮಾಡಿ",
    other: "ಇತರೆ",
    yes: "ಹೌದು",
    no: "ಇಲ್ಲ",
    chooseFromListInstead: "ಬದಲಿಗೆ ಪಟ್ಟಿಯಿಂದ ಆರಿಸಿ",
    writeYourOwn: "ನೀವೇ ಬರೆಯಿರಿ",
    finish: "ಮುಗಿಸಿ",
  },

  details: {
    physicalTitle: "ವೈವಾಹಿಕ",
    physicalHighlight: "ಸ್ಥಿತಿ",
    educationTitle: "ನಿಮ್ಮ ಅತ್ಯುನ್ನತ",
    educationHighlight: "ವಿದ್ಯಾರ್ಹತೆ ಆಯ್ಕೆಮಾಡಿ",
    familyTitle: "ನಿಮ್ಮ",
    familyHighlight: "ಕುಟುಂಬದ ವಿವರಗಳು",
    horoscopeTitle: "ನಿಮ್ಮ",
    horoscopeHighlight: "ಜಾತಕದ ವಿವರಗಳು",
    addressTitle: "ನೀವು ಎಲ್ಲಿ",
    addressHighlight: "ವಾಸಿಸುತ್ತೀರಿ !",
    employmentTitle: "ನಿಮ್ಮ",
    employmentHighlight: "ಉದ್ಯೋಗ ವಿವರಗಳು",
    aboutTitle: "",
    aboutHighlight: "ನಿಮ್ಮ ಬಗ್ಗೆ",
    hobbiesTitle: "ನಿಮ್ಮ ಹವ್ಯಾಸ ಮತ್ತು",
    hobbiesHighlight: "ಆಸಕ್ತಿಗಳು",

    maritalStatus: "ವೈವಾಹಿಕ ಸ್ಥಿತಿ",
    height: "ಎತ್ತರ",
    feet: "ಅಡಿ",
    inches: "ಇಂಚು",
    weight: "ತೂಕ",
    weightPlaceholder: "ತೂಕ ನಮೂದಿಸಿ",
    diet: "ಆಹಾರ ಪದ್ಧತಿ",
    smoking: "ಧೂಮಪಾನ",
    drinking: "ಮದ್ಯಪಾನ",
    healthSelect: "ಹೌದು ಅಥವಾ ಇಲ್ಲ ಆಯ್ಕೆಮಾಡಿ",
    healthNotePlaceholder:
      "ಸ್ಥಿತಿಯನ್ನು ಅಥವಾ ಅಗತ್ಯವಿರುವ ಸಹಾಯವನ್ನು ಸಂಕ್ಷಿಪ್ತವಾಗಿ ವಿವರಿಸಿ",

    highestQualification: "ಅತ್ಯುನ್ನತ ವಿದ್ಯಾರ್ಹತೆ",
    college: "ಕಾಲೇಜು / ವಿಶ್ವವಿದ್ಯಾಲಯ",
    collegePlaceholder: "ನಿಮ್ಮ ವಿಶ್ವವಿದ್ಯಾಲಯದ ಹೆಸರು ನಮೂದಿಸಿ",

    annualIncome: "ನಿಮ್ಮ ವಾರ್ಷಿಕ ಆದಾಯದ ವಿವರ ಸೇರಿಸಿ",
    incomePlaceholder: "ವಾರ್ಷಿಕ ಆದಾಯ ನಮೂದಿಸಿ",
    incomeSlab: "ಆದಾಯ ಶ್ರೇಣಿ ಆಯ್ಕೆಮಾಡಿ",
    totalExperience: "ಒಟ್ಟು ಅನುಭವ",
    selectExperience: "ಅನುಭವ ಆಯ್ಕೆಮಾಡಿ",
    experienceOther: "ಇತರೆ (ನಿಖರ ವರ್ಷ/ತಿಂಗಳು ನಮೂದಿಸಿ)",
    yearsPlaceholder: "ವರ್ಷ",
    monthsPlaceholder: "ತಿಂಗಳು",
    youWorkAs: "ನೀವು ಯಾವ ಹುದ್ದೆಯಲ್ಲಿದ್ದೀರಿ",
    youWorkWith: "ನೀವು ಎಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ",
    companyPlaceholder: "ಕಂಪನಿಯ ಹೆಸರು",
    firmName: "ಸಂಸ್ಥೆಯ ಹೆಸರು",
    firmNamePlaceholder: "ಸಂಸ್ಥೆಯ ಹೆಸರು",
    typeOfBusiness: "ವ್ಯವಹಾರದ ಪ್ರಕಾರ",
    firmLocation: "ಸಂಸ್ಥೆಯ ಸ್ಥಳ",
    firmLocationPlaceholder: "ನಿಮ್ಮ ಸಂಸ್ಥೆಯ ಸ್ಥಳ ನಮೂದಿಸಿ",
    companyLocation: "ಕಂಪನಿಯ ಸ್ಥಳ",
    companyLocationPlaceholder: "ನಿಮ್ಮ ಕಂಪನಿಯ ಸ್ಥಳ ನಮೂದಿಸಿ",
    linkedin: "ಲಿಂಕ್ಡ್‌ಇನ್ ಲಿಂಕ್",

    fatherName: "ತಂದೆಯ ಹೆಸರು",
    fatherNamePlaceholder: "ತಂದೆಯ ಹೆಸರು ನಮೂದಿಸಿ",
    fatherOccupation: "ತಂದೆಯ ಉದ್ಯೋಗ",
    fatherOccupationPlaceholder: "ತಂದೆಯ ಉದ್ಯೋಗ",
    motherName: "ತಾಯಿಯ ಹೆಸರು",
    motherNamePlaceholder: "ತಾಯಿಯ ಹೆಸರು ನಮೂದಿಸಿ",
    motherOccupation: "ತಾಯಿಯ ಉದ್ಯೋಗ",
    motherOccupationPlaceholder: "ತಾಯಿಯ ಉದ್ಯೋಗ",
    familyType: "ಕುಟುಂಬದ ಪ್ರಕಾರ",
    selectFamilyType: "ಕುಟುಂಬದ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ",
    joint: "ಅವಿಭಕ್ತ",
    nuclear: "ವಿಭಕ್ತ",
    brothers: "ಸಹೋದರರು",
    sisters: "ಸಹೋದರಿಯರು",
    enterNumber: "ಸಂಖ್ಯೆ ನಮೂದಿಸಿ",
    selectDistrict: "ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ",
    selectStateFirst: "ಮೊದಲು ರಾಜ್ಯ ಆಯ್ಕೆಮಾಡಿ",

    rashi: "ರಾಶಿ",
    nakshatra: "ನಕ್ಷತ್ರ",

    currentAddress: "ನಿಮ್ಮ ಪ್ರಸ್ತುತ ವಿಳಾಸ ಸೇರಿಸಿ",
    permanentAddress: "ನಿಮ್ಮ ಶಾಶ್ವತ ವಿಳಾಸ ಸೇರಿಸಿ",
    sameAsCurrent: "ಪ್ರಸ್ತುತ ವಿಳಾಸದಂತೆಯೇ",
    nri: "ಎನ್‌ಆರ್‌ಐ",
    addressLine1: "ವಿಳಾಸ ಸಾಲು 1",
    addressLine2: "ವಿಳಾಸ ಸಾಲು 2 (ಐಚ್ಛಿಕ)",
    country: "ದೇಶ",
    stateProvince: "ರಾಜ್ಯ / ಪ್ರಾಂತ್ಯ",
    postalCode: "ಅಂಚೆ ಕೋಡ್",

    aboutYouLabel: "ನಿಮ್ಮ ಬಗ್ಗೆ ತಿಳಿಸಿ",
    bioPlaceholder: "ಪರಿಚಯ ಸೇರಿಸಿ",
  },

  partner: {
    title: "ನಿಮ್ಮ",
    highlight: "ಸಂಗಾತಿ ಆದ್ಯತೆಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    age: "ಆದ್ಯತೆಯ ವಯಸ್ಸು",
    minAge: "ಕನಿಷ್ಠ ವಯಸ್ಸು",
    maxAge: "ಗರಿಷ್ಠ ವಯಸ್ಸು",
    maritalStatus: "ಆದ್ಯತೆಯ ವೈವಾಹಿಕ ಸ್ಥಿತಿ",
    selectMaritalStatus: "ವೈವಾಹಿಕ ಸ್ಥಿತಿ ಆಯ್ಕೆಮಾಡಿ",
    religion: "ಆದ್ಯತೆಯ ಧರ್ಮ",
    selectReligion: "ಆದ್ಯತೆಯ ಧರ್ಮ ಆಯ್ಕೆಮಾಡಿ",
    caste: "ಆದ್ಯತೆಯ ಜಾತಿ",
    selectCaste: "ಆದ್ಯತೆಯ ಜಾತಿ ಆಯ್ಕೆಮಾಡಿ",
    loadingCastes: "ಜಾತಿ ಪಟ್ಟಿ ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    subCaste: "ಆದ್ಯತೆಯ ಉಪ-ಜಾತಿ",
    selectSubCaste: "ಆದ್ಯತೆಯ ಉಪ-ಜಾತಿ ಆಯ್ಕೆಮಾಡಿ",
    profession: "ಆದ್ಯತೆಯ ವೃತ್ತಿ",
    selectProfession: "ಆದ್ಯತೆಯ ವೃತ್ತಿ ಆಯ್ಕೆಮಾಡಿ",
    education: "ಆದ್ಯತೆಯ ವಿದ್ಯಾಭ್ಯಾಸ",
    selectEducation: "ಆದ್ಯತೆಯ ವಿದ್ಯಾಭ್ಯಾಸ ಆಯ್ಕೆಮಾಡಿ",
    resident: "ಆದ್ಯತೆಯ ವಾಸಸ್ಥಳ",
    selectResident: "ಆದ್ಯತೆಯ ವಾಸಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ",
  },

  photo: {
    title: "ಬಹುತೇಕ ಮುಗಿದಿದೆ! ನಿಮ್ಮ",
    highlight: "ಫೋಟೋ ಸೇರಿಸಿ",
    subtitle: "ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಉತ್ತಮ ಹೊಂದಾಣಿಕೆಗಳನ್ನು ಪಡೆಯಿರಿ",
    recentPhoto: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    uploadLabel: "ಪ್ರೊಫೈಲ್ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    keepExisting: "ಈಗಿರುವ ಫೋಟೋ ಉಳಿಸಿಕೊಳ್ಳಿ",
    guidelines: "ಫೋಟೋ ಮಾರ್ಗಸೂಚಿಗಳು",
    dos: "ಮಾಡಬೇಕಾದವು",
    donts: "ಮಾಡಬಾರದವು",
    replacePhoto: "ಫೋಟೋ ಬದಲಾಯಿಸಿ",
    uploadFromComputer: "ಕಂಪ್ಯೂಟರ್‌ನಿಂದ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    do1: "ನಿಮ್ಮ ಫೋಟೋ ಮುಂಭಾಗದಿಂದ ಇರಬೇಕು ಮತ್ತು ಇಡೀ ಮುಖ ಕಾಣಿಸಬೇಕು.",
    do2: "ನಿಮ್ಮ ಫೋಟೋ ಇತ್ತೀಚಿನದ್ದಾಗಿರಬೇಕು ಮತ್ತು ಗುಂಪಿನ ಫೋಟೋ ಆಗಿರಬಾರದು.",
    do3: "JPG ಅಥವಾ PNG ಫೋಟೋ ಬಳಸಿ.",
    dont1: "ವಾಟರ್‌ಮಾರ್ಕ್, ತಿದ್ದಿದ, ಅಸ್ಪಷ್ಟ ಅಥವಾ ಸಂಬಂಧವಿಲ್ಲದ ಫೋಟೋಗಳನ್ನು ತಿರಸ್ಕರಿಸಬಹುದು.",
  },

  aadhaar: {
    title: "ಕೊನೆಯ ಒಂದು ಹಂತ ! ನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    number: "ಆಧಾರ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆ",
    numberPlaceholder: "1234 5678 9012",
    dropTitle: "ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಇಲ್ಲಿ ಎಳೆದು ಬಿಡಿ",
    browse: "ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ",
    viewCurrent: "ಈಗಿನ ಆಧಾರ್ ಫೈಲ್ ನೋಡಿ",
    keepExisting: "ಈಗಿರುವ ದಾಖಲೆ ಉಳಿಸಿಕೊಳ್ಳಿ",
  },

  review: {
    title: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ರಚಿಸಲಾಗಿದೆ,",
    highlight: "ಅಭಿನಂದನೆಗಳು!",
    subtitle: "ನಾವು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇವೆ, ಕಾಯಿರಿ.",
    goHome: "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
  },
};

const hi = {
  common: {
    next: "आगे",
    back: "पीछे",
    skip: "छोड़ें",
    continue: "जारी रखें",
    select: "चुनें",
    other: "अन्य",
    yes: "हाँ",
    no: "नहीं",
    chooseFromListInstead: "इसके बजाय सूची से चुनें",
    writeYourOwn: "स्वयं लिखें",
    finish: "पूरा करें",
  },

  details: {
    physicalTitle: "वैवाहिक",
    physicalHighlight: "स्थिति",
    educationTitle: "अपनी उच्चतम",
    educationHighlight: "योग्यता चुनें",
    familyTitle: "अपने",
    familyHighlight: "परिवार का विवरण",
    horoscopeTitle: "अपनी",
    horoscopeHighlight: "कुंडली का विवरण",
    addressTitle: "आप कहाँ",
    addressHighlight: "रहते हैं !",
    employmentTitle: "अपने",
    employmentHighlight: "रोजगार विवरण",
    aboutTitle: "",
    aboutHighlight: "अपने बारे में",
    hobbiesTitle: "अपने शौक और",
    hobbiesHighlight: "रुचियाँ",

    maritalStatus: "वैवाहिक स्थिति",
    height: "लंबाई",
    feet: "फीट",
    inches: "इंच",
    weight: "वजन",
    weightPlaceholder: "वजन दर्ज करें",
    diet: "आहार",
    smoking: "धूम्रपान",
    drinking: "मद्यपान",
    healthSelect: "हाँ या नहीं चुनें",
    healthNotePlaceholder:
      "स्थिति या आवश्यक सहायता के बारे में संक्षेप में लिखें",

    highestQualification: "उच्चतम योग्यता",
    college: "कॉलेज / विश्वविद्यालय",
    collegePlaceholder: "अपने विश्वविद्यालय का नाम दर्ज करें",

    annualIncome: "अपनी वार्षिक आय का विवरण जोड़ें",
    incomePlaceholder: "वार्षिक आय दर्ज करें",
    incomeSlab: "आय वर्ग चुनें",
    totalExperience: "कुल अनुभव",
    selectExperience: "अनुभव चुनें",
    experienceOther: "अन्य (सटीक वर्ष/माह दर्ज करें)",
    yearsPlaceholder: "वर्ष",
    monthsPlaceholder: "माह",
    youWorkAs: "आप किस पद पर कार्यरत हैं",
    youWorkWith: "आप कहाँ कार्यरत हैं",
    companyPlaceholder: "कंपनी का नाम",
    firmName: "फर्म का नाम",
    firmNamePlaceholder: "फर्म का नाम",
    typeOfBusiness: "व्यवसाय का प्रकार",
    firmLocation: "फर्म का स्थान",
    firmLocationPlaceholder: "अपनी फर्म का स्थान दर्ज करें",
    companyLocation: "कंपनी का स्थान",
    companyLocationPlaceholder: "अपनी कंपनी का स्थान दर्ज करें",
    linkedin: "लिंक्डइन लिंक",

    fatherName: "पिता का नाम",
    fatherNamePlaceholder: "पिता का नाम दर्ज करें",
    fatherOccupation: "पिता का व्यवसाय",
    fatherOccupationPlaceholder: "पिता का व्यवसाय",
    motherName: "माता का नाम",
    motherNamePlaceholder: "माता का नाम दर्ज करें",
    motherOccupation: "माता का व्यवसाय",
    motherOccupationPlaceholder: "माता का व्यवसाय",
    familyType: "परिवार का प्रकार",
    selectFamilyType: "परिवार का प्रकार चुनें",
    joint: "संयुक्त",
    nuclear: "एकल",
    brothers: "भाई",
    sisters: "बहनें",
    enterNumber: "संख्या दर्ज करें",
    selectDistrict: "जिला चुनें",
    selectStateFirst: "पहले राज्य चुनें",

    rashi: "राशि",
    nakshatra: "नक्षत्र",

    currentAddress: "अपना वर्तमान पता जोड़ें",
    permanentAddress: "अपना स्थायी पता जोड़ें",
    sameAsCurrent: "वर्तमान पते के समान",
    nri: "एनआरआई",
    addressLine1: "पता पंक्ति 1",
    addressLine2: "पता पंक्ति 2 (वैकल्पिक)",
    country: "देश",
    stateProvince: "राज्य / प्रांत",
    postalCode: "पिन कोड",

    aboutYouLabel: "अपने बारे में बताएं",
    bioPlaceholder: "परिचय जोड़ें",
  },

  partner: {
    title: "अपनी",
    highlight: "जीवनसाथी प्राथमिकताएँ चुनें",
    age: "पसंदीदा आयु",
    minAge: "न्यूनतम आयु",
    maxAge: "अधिकतम आयु",
    maritalStatus: "पसंदीदा वैवाहिक स्थिति",
    selectMaritalStatus: "वैवाहिक स्थिति चुनें",
    religion: "पसंदीदा धर्म",
    selectReligion: "पसंदीदा धर्म चुनें",
    caste: "पसंदीदा जाति",
    selectCaste: "पसंदीदा जाति चुनें",
    loadingCastes: "जाति सूची लोड हो रही है...",
    subCaste: "पसंदीदा उप-जाति",
    selectSubCaste: "पसंदीदा उप-जाति चुनें",
    profession: "पसंदीदा पेशा",
    selectProfession: "पसंदीदा पेशा चुनें",
    education: "पसंदीदा शिक्षा",
    selectEducation: "पसंदीदा शिक्षा चुनें",
    resident: "पसंदीदा निवास",
    selectResident: "पसंदीदा निवास चुनें",
  },

  photo: {
    title: "बस थोड़ा और! अपनी",
    highlight: "फ़ोटो जोड़ें",
    subtitle: "फ़ोटो अपलोड करें और बेहतर मैच पाएं",
    recentPhoto: "कृपया अपनी सबसे नई फ़ोटो अपलोड करें",
    uploadLabel: "प्रोफ़ाइल फ़ोटो अपलोड करें",
    keepExisting: "मौजूदा फ़ोटो रखें",
    guidelines: "फ़ोटो दिशानिर्देश",
    dos: "क्या करें",
    donts: "क्या न करें",
    replacePhoto: "फ़ोटो बदलें",
    uploadFromComputer: "कंप्यूटर से अपलोड करें",
    do1: "आपकी फ़ोटो सामने से होनी चाहिए और पूरा चेहरा दिखना चाहिए।",
    do2: "फ़ोटो हाल की हो और समूह की न हो।",
    do3: "JPG या PNG फ़ोटो का उपयोग करें।",
    dont1: "वॉटरमार्क, बदली हुई, अस्पष्ट या अप्रासंगिक फ़ोटो अस्वीकार की जा सकती हैं।",
  },

  aadhaar: {
    title: "आखिरी चरण ! अपना आधार कार्ड अपलोड करें",
    number: "आधार कार्ड संख्या",
    numberPlaceholder: "1234 5678 9012",
    dropTitle: "फ़ाइल चुनें या यहाँ खींचकर छोड़ें",
    browse: "फ़ाइल चुनें",
    viewCurrent: "मौजूदा आधार फ़ाइल देखें",
    keepExisting: "मौजूदा दस्तावेज़ रखें",
  },

  review: {
    title: "आपकी प्रोफ़ाइल बन गई है,",
    highlight: "बधाई हो!",
    subtitle: "हम आपकी प्रोफ़ाइल की समीक्षा कर रहे हैं, प्रतीक्षा करें।",
    goHome: "मुखपृष्ठ पर वापस जाएं",
  },
};

const translations = { en, kn, hi };

/** Remembers a language chosen on the public site (?lang=kn). */
export const rememberOnboardingLanguage = (value) => {
  if (typeof window === "undefined") return;
  if (!ONBOARDING_LANGUAGES.includes(value)) return;

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, value);
  } catch {
    // Storage can be unavailable (private mode); English is then used.
  }
};

export const getOnboardingLanguage = () => {
  if (typeof window === "undefined") return DEFAULT_ONBOARDING_LANGUAGE;

  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return ONBOARDING_LANGUAGES.includes(stored)
      ? stored
      : DEFAULT_ONBOARDING_LANGUAGE;
  } catch {
    return DEFAULT_ONBOARDING_LANGUAGE;
  }
};

const readKey = (source, path) =>
  path.split(".").reduce((value, part) => (value ? value[part] : undefined), source);

/**
 * Looks up a dotted key ("details.height") in the chosen language and falls
 * back to English, then to the key itself, so a label is never blank.
 */
export const onboardingText = (key, language = getOnboardingLanguage()) => {
  const chosen = readKey(translations[language] || translations.en, key);
  // An empty string is a deliberate value (a title part a language does not
  // need), so it is returned as-is rather than falling back to English.
  if (typeof chosen === "string") return chosen;

  const fallback = readKey(translations.en, key);
  return typeof fallback === "string" ? fallback : key;
};

/** Hook form of `onboardingText`, bound to the current language. */
export const useOnboardingText = () => {
  const language = getOnboardingLanguage();
  return (key) => onboardingText(key, language);
};

export default translations;
