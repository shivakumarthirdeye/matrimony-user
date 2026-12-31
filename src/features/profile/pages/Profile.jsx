import Button from "../../../components/ui/Button";
import ExpandableText from "../../../components/ui/ExpandableText";
import DetailSection from "../components/DetailSection";
import ProfileShell from "../components/ProfileShell";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Crown } from "lucide-react";
import GalleryPreviewGrid from "../../../components/profile/GalleryPreviewGrid";
import GalleryLightbox from "../../../components/profile/GalleryLightbox";
import { getActiveMembership } from "../../membership/membershipService";
import { getMembershipPlanDisplayName } from "../../membership/membershipEligibility";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";

const MissingDetails = ({ items }) => {
  return (
    <section className="mt-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-gray-950">
        <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-red-500 text-xs text-red-500">
          !
        </span>
        Missing Details ({items.length})
      </h2>
      <p className="mt-5 max-w-2xl text-sm font-medium leading-6 text-gray-500">
        The following fields are missing or incomplete. Complete these sections
        to improve profile quality.
      </p>

      <div className="mt-5 space-y-3">
        {items?.map((item) => (
          <div
            key={item}
            className="flex flex-col gap-3 rounded-lg bg-red-50 px-5 py-4 text-sm font-semibold text-gray-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="min-w-0 break-words">
              <span className="mr-3 inline-flex h-4 w-4 items-center justify-center rounded-full border border-red-500 text-[10px] text-red-500">
                !
              </span>
              {item}
            </span>
            <a
              href="/profile/edit"
              className="shrink-0 font-bold text-[#d9043d]"
            >
              Add Details
            </a>
          </div>
        ))}
      </div>
    </section>
  );
};

const formatMembershipExpiryDate = (date) => {
  if (!date) return "";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getExpiryHelperText = (date) => {
  if (!date) return "";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  const dayMs = 24 * 60 * 60 * 1000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiryDay = new Date(parsed);
  expiryDay.setHours(0, 0, 0, 0);
  const daysLeft = Math.ceil((expiryDay.getTime() - today.getTime()) / dayMs);

  if (daysLeft < 0) return "Expired";
  if (daysLeft === 0) return "Expires today";
  if (daysLeft === 1) return "1 day left";
  return `${daysLeft} days left`;
};

const Profile = ({ profile }) => {
  const navigate = useNavigate();
  const [showPhotoLightbox, setShowPhotoLightbox] = useState(false);
  const [activeMembership, setActiveMembership] = useState(null);
  const [membershipLoaded, setMembershipLoaded] = useState(false);
  const currentProfile = profile;
  const currentPlanName = membershipLoaded
    ? getMembershipPlanDisplayName(activeMembership)
    : currentProfile.currentPlan || "Free Plan";
  const membershipExpiryDate = membershipLoaded
    ? formatMembershipExpiryDate(activeMembership?.endDate)
    : "";
  const membershipExpiryText = membershipLoaded
    ? membershipExpiryDate || "No expiry date"
    : "Checking...";
  const membershipStatusText = membershipLoaded
    ? getExpiryHelperText(activeMembership?.endDate) ||
      (activeMembership ? "Active" : "Free plan")
    : "Checking plan";
  // "Verified" badge = active plan (client decision, Oct 2026).
  const showVerifiedPhotoChip = Boolean(activeMembership);

  useEffect(() => {
    let ignore = false;

    const loadMembership = async () => {
      try {
        const membership = await getActiveMembership();
        if (!ignore) setActiveMembership(membership || null);
      } catch {
        if (!ignore) setActiveMembership(null);
      } finally {
        if (!ignore) setMembershipLoaded(true);
      }
    };

    loadMembership();

    return () => {
      ignore = true;
    };
  }, []);


  const contactItems = [
    {
      label: "Whatsapp",
      value: currentProfile.contact.whatsapp,
      icon: WhatsAppIcon,
    },
    {
      label: "Phone Number",
      value: currentProfile.contact.phone,
      icon: PhoneIcon,
    },
    { label: "Email ID", value: currentProfile.contact.email, icon: EmailIcon },
    { label: "Present Address", value: currentProfile.contact.presentAddress },
    {
      label: "Permanent Address",
      value: currentProfile.contact.permanentAddress,
    },
  ];

  const basicItems = [
    { label: "Gender", value: currentProfile.basic.gender },
    { label: "Profile Type", value: currentProfile.basic.profileType },
    { label: "Date of Birth", value: currentProfile.basic.dateOfBirth },
    { label: "Height", value: currentProfile.basic.height },
    { label: "Weight", value: currentProfile.basic.weight },
    { label: "Marital Status", value: currentProfile.basic.maritalStatus },
    { label: "Rashi", value: currentProfile.basic.rashi },
    { label: "Nakshatra", value: currentProfile.basic.nakshatra },
  ];

  const communityItems = [
    { label: "Religion", value: currentProfile.community.religion },
    { label: "Caste", value: currentProfile.community.caste },
    { label: "Sub-Caste", value: currentProfile.community.subCaste },
  ];

  const lifestyleHealthItems = [
    { label: "Diet", value: currentProfile.lifestyleHealth.diet },
    { label: "Smoking", value: currentProfile.lifestyleHealth.smoking },
    { label: "Drinking", value: currentProfile.lifestyleHealth.drinking },
    {
      label: "Health Condition",
      value: currentProfile.lifestyleHealth.healthCondition,
    },
    {
      label: "Health Note",
      value: currentProfile.lifestyleHealth.healthConditionDetails,
    },
  ];

  const hobbiesItems = [
    {
      label: "Selected Hobbies",
      value: currentProfile.hobbies.selectedHobbies,
    },
  ];

  const employment = currentProfile.employment;
  const employmentType = String(employment.companyType || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  const isAgriculture = employmentType === "AGRICULTURE";
  const isBusiness = employmentType === "BUSINESS";
  const isGovernment =
    employmentType === "GOVERNMENT" || employmentType === "SEMI_GOVERNMENT";
  const isJob =
    employmentType === "PRIVATE" || isGovernment;
  const employmentItems = [
    { label: "Employment Type", value: employment.companyType },
    ...(!isAgriculture && (isJob || isBusiness)
      ? [
          {
            label: isGovernment ? "Name of the department" : "Profession",
            value: employment.profession,
          },
        ]
      : []),
    ...(!isAgriculture && isJob
      ? [{ label: isGovernment ? "Work as" : "Company Name", value: employment.companyName }]
      : []),
    ...(!isAgriculture && isBusiness
      ? [
          { label: "Firm Name", value: employment.companyName },
          { label: "Type of Business", value: employment.typeOfBusiness },
        ]
      : []),
    ...(!isAgriculture && (isJob || isBusiness)
      ? [
          {
            label: isBusiness ? "Firm Location" : "Work Location",
            value: employment.workLocation,
          },
        ]
      : []),
    { label: "Annual Income", value: employment.annualIncome },
    ...(!isAgriculture && isGovernment
      ? [{ label: "Job Type", value: employment.jobType }]
      : []),
    ...(!isAgriculture && isJob
      ? [
          { label: "Experience", value: employment.experience },
          {
            label: "Linkedin Link",
            value: employment.linkedin,
            link: true,
            linkText: "Linkedin",
          },
        ]
      : []),
  ];

  const educationItems = [
    {
      label: "Highest Qualification",
      value: currentProfile.education.highestQualification,
    },
    { label: "College / University", value: currentProfile.education.college },
  ];

  const familyItems = [
    { label: "Fathers Name", value: currentProfile.family.fatherName },
    { label: "Occupation", value: currentProfile.family.fatherOccupation },
    { label: "Brothers", value: currentProfile.family.brothers },
    { label: "Mothers name", value: currentProfile.family.motherName },
    { label: "Occupation", value: currentProfile.family.motherOccupation },
    { label: "Sister", value: currentProfile.family.sister },
  ];

  const preferenceItems = [
    {
      label: "Preferred Age",
      value: currentProfile.partnerPreferences.preferredAge,
    },
    {
      label: "Preferred Caste",
      value: currentProfile.partnerPreferences.preferredCaste,
    },
    {
      label: "Preferred Subcaste",
      value: currentProfile.partnerPreferences.preferredSubcaste,
    },
    {
      label: "Preferred Education",
      value: currentProfile.partnerPreferences.preferredEducation,
    },
    {
      label: "Preferred Marital Status",
      value: currentProfile.partnerPreferences.preferredMaritalStatus,
    },
    {
      label: "Preferred Resident",
      value: currentProfile.partnerPreferences.preferredResident,
    },
  ];

  return (
    <ProfileShell
      title="My Profile"
      subtitle="Manage your personal, family, and partner preference details"
    >
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="grid gap-8 sm:grid-cols-[220px_1fr]">
            <div>
              <button
                type="button"
                onClick={() => setShowPhotoLightbox(true)}
                aria-label="View profile photo"
                className="group relative block h-52 w-full cursor-pointer overflow-hidden rounded-md bg-gray-100"
              >
                <img
                  src={currentProfile.photo}
                  alt={currentProfile.name}
                  className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.02]"
                />
                {showVerifiedPhotoChip ? (
                  <span className="absolute right-2 top-2 z-10 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-green-600 shadow-sm">
                    Verified
                  </span>
                ) : null}
              </button>
              {showPhotoLightbox ? (
                <GalleryLightbox
                  photos={[{ url: currentProfile.photo }]}
                  startIndex={0}
                  onClose={() => setShowPhotoLightbox(false)}
                />
              ) : null}
              <GalleryPreviewGrid photos={currentProfile.galleryPhotos || []} />
              <div className="mt-4 w-full overflow-hidden rounded-lg border border-rose-100 bg-white text-left shadow-sm">
                <div className="bg-gradient-to-br from-[#d9043d] via-[#bd0638] to-[#831843] px-4 py-4 text-white">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25">
                      <Crown className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                        Current Plan
                      </p>
                      <p className="mt-0.5 truncate text-base font-bold">
                        {currentPlanName}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3 px-4 py-3">
                  <div className="flex items-start gap-2.5">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#d9043d]" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                        Expires on
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-gray-950">
                        {membershipExpiryText}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex max-w-full rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-[#d9043d]">
                    <span className="truncate">{membershipStatusText}</span>
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="grid min-w-0 grid-cols-1 items-start gap-x-6 gap-y-2 sm:grid-cols-2 sm:items-center sm:gap-x-16">
                <h2 className="flex min-w-0 items-center gap-2 text-xl font-bold text-gray-950">
                  <span className="truncate">{currentProfile.name}</span>
                  {showVerifiedPhotoChip ? (
                    <span
                      title="Verified profile"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-50 text-[#d9043d]"
                    >
                      <VerifiedRoundedIcon sx={{ fontSize: 17 }} />
                    </span>
                  ) : null}
                </h2>
                {currentProfile.profileCode ? (
                  <span className="min-w-0 truncate text-xl font-bold text-gray-950">
                    Profile ID: {currentProfile.profileCode}
                  </span>
                ) : null}
              </div>
              <div className="mt-6 grid min-w-0 grid-cols-2 gap-x-6 gap-y-5 sm:gap-x-16">
                {Object.entries(currentProfile.summary).map(([key, value]) => (
                  <div key={key} className="min-w-0">
                    <p className="text-sm font-medium capitalize text-gray-500">
                      {key.replace(/([A-Z])/g, " $1")}
                    </p>

                    <p className="mt-1 break-words text-sm font-bold text-gray-950">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-6 border-t border-gray-100 pt-5">
                <p className="text-sm font-medium text-gray-500">
                  About Me / Bio
                </p>
                <div className="mt-2 max-w-2xl text-sm font-bold leading-6 text-gray-950">
                  <ExpandableText
                    text={currentProfile.about}
                    label="About Me / Bio"
                  />
                </div>
              </div>
            </div>
          </div>

          <aside className="rounded-lg border border-gray-200 p-5">
            <h3 className="text-base font-bold text-gray-950">Quick Actions</h3>
            <a
              href="/profile/edit"
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-md bg-rose-600 px-6 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-rose-700"
            >
              Edit Profile
            </a>
            <Button
              variant="secondary"
              fullWidth
              className="mt-3 rounded-md"
              onClick={() => navigate("/settings")}
            >
              Settings
            </Button>
            <a
              href="/logout"
              className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-md border border-gray-300 bg-white px-6 text-sm font-medium text-red-600 transition-all duration-200 hover:bg-red-50"
            >
              Logout
            </a>
          </aside>
        </div>

        <MissingDetails items={currentProfile.missingDetails} />

        <div className="px-0 sm:px-8">
          <DetailSection title="Contact Details" items={contactItems} />
          <DetailSection title="Basic Details" items={basicItems} />
          <DetailSection title="Community Details" items={communityItems} />
          <DetailSection
            title="Lifestyle & Health"
            items={lifestyleHealthItems}
          />
          <DetailSection title="Employment Details" items={employmentItems} />
          <DetailSection
            title="Education Details"
            items={educationItems}
            columns="md:grid-cols-2"
          />
          <DetailSection title="Family Details" items={familyItems} />
          <DetailSection
            title="Hobbies & Interests"
            items={hobbiesItems}
            columns="md:grid-cols-2"
          />
          <DetailSection title="Partner Preferences" items={preferenceItems} />
        </div>
      </div>
    </ProfileShell>
  );
};

export default Profile;
