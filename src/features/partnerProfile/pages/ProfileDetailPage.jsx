import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Flag,
  MoreVertical,
  Cigarette,
  Wine,
  Briefcase,
  Building2,
  Calendar,
  ClipboardList,
  Clock,
  GraduationCap,
  Heart,
  HeartHandshake,
  HeartPulse,
  House,
  IdCard,
  IndianRupee,
  Landmark,
  Link as LinkIcon,
  MapPin,
  MapPinned,
  Moon,
  Palette,
  Phone,
  Ruler,
  School,
  Share2,
  Star,
  Store,
  User,
  UserRound,
  Users,
  UsersRound,
  Utensils,
  Weight,
} from "lucide-react";
import { getProfileDetails } from "../partnerProfileService";
import { startChat, reportChatUser, reportProfileUser } from "../../chat/chatService";
import ReportUserModal from "../../chat/components/ReportUserModal";
import ReportSuccessModal from "../../chat/components/ReportSuccessModal";
import professionBagIcon from "../../../assets/images/professionBag.png";
import educationHatIcon from "../../../assets/images/educationHat.png";
import homeIcon from "../../../assets/images/home.png";
import whatsappSmallIcon from "../../../assets/images/whatsappSmall.png";
import phoneNumberIcon from "../../../assets/images/phoneNumber.png";
import emailIdIcon from "../../../assets/images/emailid.png";
import ProfileSection from "../components/ProfileSection";
import ProfileField from "../components/ProfileField";
import MatchBreakdownSection from "../components/MatchBreakdownSection";
import BlurValue from "../components/BlurValue";
import LockedGalleryRow from "../components/LockedGalleryRow";
import ExpandableText from "../../../components/ui/ExpandableText";
import { API_ORIGIN } from "../../../lib/axiosInstance";
import { useConnections } from "../../connections/connectionContext";
import AccessRequiredModal from "../../connections/AccessRequiredModal";
import {
  getProfileAccess,
  unlockProfileWithMembership,
} from "../../membership/membershipService";
import { SkeletonBlock } from "../../../components/ui/Skeleton";
import { buildSharedProfileUrl } from "../../../utils/sharedProfileLink";

const mediaUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}/${url.replace(/\\/g, "/")}`;
};

const formatDate = (date) => {
  if (!date) return "-";
  if (date === "blur") return "blur";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-IN");
};

const getAge = (dob) => {
  if (!dob) return "-";
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return "-";

  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();

  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age;
};

const formatHeight = (height) => {
  if (!height) return "-";
  if (height === "blur" || Object.values(height).some((value) => value === "blur")) {
    return "blur";
  }
  return `${height.feet || 0} Ft ${height.inches || 0} Inch`;
};

// Client spec: show the exact annual income as a range bucket rather than
// the raw figure, using these specific bucket boundaries (lakhs).
const INCOME_BUCKETS = [
  [5, 7], [7, 9], [9, 11], [12, 15], [15, 20], [20, 25],
];
const formatIncomeBucket = (amount) => {
  if (amount === "blur") return "blur";
  if (!amount) return "-";
  const lakhs = amount / 100000;
  if (lakhs < INCOME_BUCKETS[0][0]) return "Below 5 Lakh";
  const last = INCOME_BUCKETS[INCOME_BUCKETS.length - 1];
  if (lakhs > last[1]) return `${last[1]} Lakh and above`;
  const bucket =
    INCOME_BUCKETS.find(([min, max]) => lakhs >= min && lakhs <= max) ||
    INCOME_BUCKETS.reduce((closest, b) => {
      const dist = Math.min(Math.abs(lakhs - b[0]), Math.abs(lakhs - b[1]));
      const closestDist = Math.min(Math.abs(lakhs - closest[0]), Math.abs(lakhs - closest[1]));
      return dist < closestDist ? b : closest;
    });
  return `${bucket[0]} Lakh to ${bucket[1]} Lakh`;
};

const formatExperience = (years, months) => {
  const y = Number(years) || 0;
  const m = Number(months) || 0;

  if (!y && !m) return "-";

  const parts = [];
  if (y) parts.push(`${y} ${y === 1 ? "Year" : "Years"}`);
  if (m) parts.push(`${m} ${m === 1 ? "Month" : "Months"}`);

  return parts.join(" ");
};

const formatWeight = (weight) => {
  if (!weight) return "-";
  if (weight === "blur" || Object.values(weight).some((value) => value === "blur")) {
    return "blur";
  }
  return `${weight.value} ${weight.units}`;
};

// Locked addresses now arrive with `district` real and every other key
// blurred (client spec: show city plainly, mask the rest with stars) --
// this is a plain display string now, not the generic blur/lock treatment.
const formatAddress = (address) => {
  if (!address || address === "blur") return "-";
  const keys = Object.keys(address);
  const partiallyLocked = keys.some((key) => key !== "district" && address[key] === "blur");
  if (partiallyLocked) {
    return address.district ? `${address.district}, ★★★★★` : "★★★★★";
  }

  return [
    address.addressLine1,
    address.addressLine2,
    address.district,
    address.state,
    address.country,
  ]
    .filter((value) => value && value !== "blur")
    .join(", ") || "-";
};

const isLockedValue = (value) => {
  if (value === "blur") return true;
  if (!value || typeof value !== "object") return false;
  return Object.values(value).some((item) => item === "blur");
};

const formatHealthCondition = (healthDisclosure) => {
  if (!healthDisclosure) return "-";
  if (
    healthDisclosure.hasCondition === "blur" ||
    healthDisclosure.details === "blur"
  ) {
    return "blur";
  }
  if (healthDisclosure.hasCondition === true) {
    return healthDisclosure.details
      ? `Yes - ${healthDisclosure.details}`
      : "Yes";
  }
  return healthDisclosure.hasCondition === false ? "No" : "-";
};

// The age range is optional, so a saved preference can have no min/max at all
// (that used to show "undefined yrs to undefined yrs").
const formatAgeRange = (ageRange) => {
  const min = Number(ageRange?.min) || 0;
  const max = Number(ageRange?.max) || 0;
  if (min && max) return `${min} yrs to ${max} yrs`;
  if (min) return `${min} yrs and above`;
  if (max) return `Up to ${max} yrs`;
  return "-";
};

const formatLifestyleChoice = (value) => {
  if (!value || value === "blur") return value || "-";
  return value.toLowerCase().replace(/\b\w/g, (character) => character.toUpperCase());
};

const ProfileDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [access, setAccess] = useState(null);
  const [unlockingContact, setUnlockingContact] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [waitingMessage, setWaitingMessage] = useState("");
  const [shareNotice, setShareNotice] = useState("");
  const { isSending, isRequestSent, sendRequest } = useConnections();
    const [requestError, setRequestError] = useState("");
  const [profileError, setProfileError] = useState("");
  const [accessRequired, setAccessRequired] = useState(null);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSuccessOpen, setReportSuccessOpen] = useState(false);
  const reportChatIdRef = useRef("");
  const data = profileData;
  const profile = data?.profile;
  const preference = data?.partnerPreference;

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setProfileError("");
        const result = await getProfileDetails(id);
        setProfileData(result);
        setAccess(result?.access || null);
        const targetProfileId = result?.profile?._id || id;
        const accessResult = await getProfileAccess(targetProfileId).catch(() => null);

        if (accessResult) setAccess(accessResult);
      } catch (error) {
        setProfileError(error.message || "Unable to load this profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [id]);

  const profilePhoto = useMemo(() => {
    const photo = profile?.photos?.find((item) => item.isProfilePhoto);
    return mediaUrl(photo?.url);
  }, [profile]);

  const profileId = profile?._id || id;
  const profileUserId = data?._id || id;
  const relationshipStatus = access?.relationshipStatus;
  const profileConnected = Boolean(access?.isConnected);
  const profileRequestSent = Boolean(
    relationshipStatus === "PENDING_SENT" || isRequestSent(profileId),
  );
  const profileRequestReceived = relationshipStatus === "PENDING_RECEIVED";
  const sensitiveLocked = Boolean(
    access?.shouldBlurSensitiveFields ||
      isLockedValue(data?.mobile) ||
      isLockedValue(data?.email) ||
      isLockedValue(profile?.address?.current),
  );
  // Mutual gate: both sides must have viewed each other's contact before
  // chat opens up -- one-sided unlocking is not enough. Computed by the
  // backend (access.canChatNow) so it stays in sync with the actual
  // chat-start authorization check.
  const chatAvailable = Boolean(access?.canChatNow);
  const bothHaveActivePlans = Boolean(access?.bothHaveActivePlans);
  const myUnlockDone = Boolean(
    access?.isMembershipProfileUnlocked || access?.isProfileSingleUnlocked,
  );
  const primaryAction = profileConnected
    ? chatAvailable
      ? "chat"
      : myUnlockDone
        ? "waitingForChat"
        : "viewContact"
    : profileRequestSent
      ? "requestSent"
      : profileRequestReceived
        ? "requestReceived"
        : myUnlockDone
          ? "waitingForChat"
          : bothHaveActivePlans
            ? "viewContact"
            : "sendRequest";
  const profileName = [profile?.basicInfo?.firstName, profile?.basicInfo?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim() || "This member";
  const community = [
    profile?.basicInfo?.customCasteName || profile?.basicInfo?.caste?.casteName,
    profile?.basicInfo?.subCaste,
  ]
    .filter(Boolean)
    .join(" - ");

  const openOptionsMenu = () => {
    setOptionsMenuOpen((open) => !open);
  };

  // The link is this page's own address: logged-in members see the profile
  // (per their plan); anyone else is sent to log in or sign up first.
  const shareProfile = async () => {
    setOptionsMenuOpen(false);
    const url = buildSharedProfileUrl(profileUserId);
    const text = `Check out ${profileName}'s profile on Shubha Kalyana`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Shubha Kalyana", text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareNotice("Profile link copied. Paste it to share.");
    } catch (error) {
      if (error?.name === "AbortError") return; // share sheet closed
      setShareNotice(`Copy this link to share: ${url}`);
    }
  };

  const openReportModal = async () => {
    setOptionsMenuOpen(false);
    if (!reportChatIdRef.current) {
      try {
        const result = await startChat(profileUserId);
        reportChatIdRef.current = result?.chat?._id || "";
      } catch {
        // Not connected / no chat-enabled membership -- still allow reporting
        // this user directly, without chat evidence attached.
        reportChatIdRef.current = "";
      }
    }
    setReportOpen(true);
  };

  const submitReport = async (payload) => {
    if (reportChatIdRef.current) {
      await reportChatUser(reportChatIdRef.current, payload);
    } else {
      await reportProfileUser(profileUserId, payload);
    }
    setReportOpen(false);
    setReportSuccessOpen(true);
  };

   const sendProfileRequest = async () => {
    try {
      setRequestError("");
      await sendRequest({ ...profile, profileId, name: [profile?.basicInfo?.firstName, profile?.basicInfo?.lastName].filter(Boolean).join(" ") });
    } catch (error) {
      if (error?.data?.access) {
        setAccessRequired({
          profile: { ...profile, profileId, name: [profile?.basicInfo?.firstName, profile?.basicInfo?.lastName].filter(Boolean).join(" ") },
          access: error.data.access,
          action: "send a request",
        });
        return;
      }
      setRequestError(error.message || "Unable to send request.");
    }
  };

  const openChat = () => {
    navigate(`/chat?profileId=${encodeURIComponent(profileUserId)}`);
  };

  const handleViewContact = async () => {
    try {
      setUnlockError("");
      setUnlockingContact(true);
      await unlockProfileWithMembership(profileId);
      const result = await getProfileDetails(id);
      setProfileData(result);
      setAccess(result?.access || null);
    } catch (error) {
      if (error?.data?.access) {
        setAccessRequired({
          profile: { ...profile, profileId, name: profileName },
          access: error.data.access,
          action: "view this contact",
        });
        return;
      }
      setUnlockError(error.message || "Unable to view contact.");
    } finally {
      setUnlockingContact(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[300px_1fr]">
            <SkeletonBlock className="h-[360px] w-full" />
            <div className="space-y-5">
              <SkeletonBlock className="h-9 w-full max-w-72" />
              <SkeletonBlock className="h-5 w-full max-w-xl" />
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                <SkeletonBlock className="h-11 w-32" />
                <SkeletonBlock className="h-11 w-32" />
              </div>
              <SkeletonBlock className="h-28 w-full max-w-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <div className="p-10 text-center">{profileError || "Profile not found"}</div>;
  }

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <div className="max-w-6xl mx-auto px-5 py-10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-black transition hover:bg-gray-200 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="mb-10 grid grid-cols-1 md:grid-cols-[300px_1fr] gap-10">
          <div>
            <div className="relative">
              <img
                src={profilePhoto || "/placeholder-user.png"}
                alt="Profile"
                className="w-full h-[360px] object-cover rounded-md"
              />
              {/* `data.verified` comes from the backend (isProfileVerifiedForDisplay),
                  same field the mobile app uses for its photo badge. */}
              {data?.verified ? (
                <div
                  className="pointer-events-none absolute top-4 left-4 flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm"
                  style={{
                    backgroundColor: "rgba(26,127,55,0.75)",
                    borderColor: "rgba(255,255,255,0.45)",
                  }}
                >
                  <BadgeCheck className="h-4 w-4" fill="#1a7f37" color="#fff" aria-hidden="true" />
                  Verified
                </div>
              ) : null}
            </div>
            <LockedGalleryRow
              photos={(data?.galleryPhotos || []).map((photo) =>
                photo.locked ? photo : { ...photo, url: mediaUrl(photo.url) }
              )}
              onUnlockClick={handleViewContact}
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-start justify-between gap-4">
              <h1 className="break-words text-3xl font-bold">
                {profile.basicInfo?.firstName +' ' + profile.basicInfo?.lastName}, {getAge(profile.basicInfo?.dob)}
              </h1>

              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={openOptionsMenu}
                  aria-label="Profile options"
                  aria-expanded={optionsMenuOpen}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
                >
                  <MoreVertical className="h-5 w-5" aria-hidden="true" />
                </button>

                {optionsMenuOpen ? (
                  <>
                    <div
                      className="fixed inset-0 z-40 cursor-pointer"
                      onClick={() => setOptionsMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white p-1.5 shadow-xl">
                      <button
                        type="button"
                        onClick={shareProfile}
                        className="mb-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3.5 py-3 text-left text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
                      >
                        <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Share Profile
                      </button>
                      <button
                        type="button"
                        onClick={openReportModal}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg bg-rose-50 px-3.5 py-3 text-left text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Block &amp; Report User
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            </div>

            {data?.profileCode ? (
              <p className="mt-1 text-sm font-semibold text-gray-500">
                Profile ID: {data.profileCode}
              </p>
            ) : null}

            <p className="mt-3 break-words text-lg text-gray-700">
              {profile.basicInfo?.religion} •{" "}
              {profile.basicInfo?.customCasteName || profile.basicInfo?.caste?.casteName} •{" "}
              {profile.basicInfo?.subCaste} | {profile.basicInfo?.maritalStatus}
            </p>

            <div className="mt-6 flex flex-wrap gap-6 text-sm font-medium">
              <span className="flex items-center gap-2 break-words">
                <img src={professionBagIcon} alt="" className="h-4 w-4" />
                {profile.employment?.designation}
              </span>
              <span className="flex items-center gap-2 break-words">
                <img src={educationHatIcon} alt="" className="h-4 w-4" />
                {profile.education?.highestQualification}
              </span>
              <span className="flex items-center gap-2 break-words">
                <img src={homeIcon} alt="" className="h-4 w-4" />
                <BlurValue value={profile.address?.current?.district} />
              </span>
            </div>

            <div className="mt-6">
              <p className="font-semibold mb-1">About</p>
              <div className="max-w-2xl break-words text-sm italic text-gray-700">
                {profile.about?.aboutMe === "blur" ? (
                  <BlurValue value={profile.about?.aboutMe} />
                ) : (
                  <ExpandableText text={profile.about?.aboutMe} label="About" />
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <button
                type="button"
                disabled={
                  primaryAction === "requestSent" ||
                  primaryAction === "requestReceived" ||
                  (primaryAction === "sendRequest" && isSending(profileId)) ||
                  (primaryAction === "viewContact" && unlockingContact)
                }
                onClick={
                  primaryAction === "chat"
                    ? openChat
                    : primaryAction === "viewContact"
                      ? handleViewContact
                      : primaryAction === "sendRequest"
                        ? sendProfileRequest
                        : primaryAction === "waitingForChat"
                          ? () =>
                              setWaitingMessage(
                                `Once ${profileName} also views your contact, you'll be able to chat.`,
                              )
                          : undefined
                }
                className={`w-full cursor-pointer rounded px-16 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
                  primaryAction === "waitingForChat"
                    ? "bg-gray-400 hover:bg-gray-400"
                    : "bg-rose-600"
                }`}
              >
                {primaryAction === "chat"
                  ? "Chat Now"
                  : primaryAction === "waitingForChat"
                    ? "Chat Now"
                    : primaryAction === "viewContact"
                      ? unlockingContact
                        ? "Unlocking..."
                        : "View Contact"
                      : primaryAction === "requestSent"
                        ? "Request Sent"
                        : primaryAction === "requestReceived"
                          ? "Request Received"
                          : isSending(profileId)
                            ? "Sending..."
                            : "Send Request"}
              </button>
            </div>
            {waitingMessage ? <p className="mt-3 text-sm font-medium text-gray-600">{waitingMessage}</p> : null}
            {shareNotice ? <p className="mt-3 break-all text-sm font-medium text-green-700">{shareNotice}</p> : null}
            {unlockError ? <p className="mt-3 text-sm font-medium text-red-600">{unlockError}</p> : null}
            {requestError ? <p className="mt-3 text-sm font-medium text-red-600">{requestError}</p> : null}
          </div>
        </div>

        <ProfileSection title="Personal Details" icon={User}>
          <ProfileField icon={Calendar} label="Date of Birth" value={formatDate(profile.basicInfo?.dob)} />
          <ProfileField
            icon={Heart}
            label="Marital Status"
            value={formatLifestyleChoice(profile.basicInfo?.maritalStatus?.replace(/_/g, " "))}
          />
          <ProfileField icon={Landmark} label="Religion" value={profile.basicInfo?.religion} />
          <ProfileField icon={Users} label="Community" value={community} />
          <ProfileField icon={Ruler} label="Height" value={formatHeight(profile.basicInfo?.height)} />
          <ProfileField
            icon={Weight}
            label="Weight"
            value={formatWeight(profile.basicInfo?.weight)}
          />
          <ProfileField icon={Utensils} label="Diet" value={profile.lifestyle?.diet} />
          <ProfileField
            icon={HeartPulse}
            label="Health Condition"
            value={formatHealthCondition(profile.healthDisclosure)}
          />
          <ProfileField icon={Moon} label="Rashi" value={profile.horoscopeDetail?.rashi} />
          <ProfileField icon={Star} label="Nakshatra" value={profile.horoscopeDetail?.nakshatra} />
        </ProfileSection>

        <ProfileSection title="Hobbies & Interests" icon={Palette}>
          <div className="col-span-full flex flex-wrap gap-2">
            {(profile.hobbiesAndInterests || []).length
              ? profile.hobbiesAndInterests.slice(0, 9).map((item) => (
                  <span key={item} className="rounded-full bg-rose-50 px-3 py-1 text-sm font-medium text-rose-700">{item}</span>
                ))
              : <p className="text-sm text-gray-500">No hobbies added</p>}
          </div>
          {(profile.lifestyle?.smoking || profile.lifestyle?.drinking) && (
            <div className="col-span-full mt-2 flex flex-wrap gap-6">
              {profile.lifestyle?.smoking ? (
                <div className="flex items-center gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-100 bg-rose-50 text-rose-600">
                    <Cigarette className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-medium text-gray-800">
                    {formatLifestyleChoice(profile.lifestyle.smoking)}
                  </span>
                </div>
              ) : null}
              {profile.lifestyle?.drinking ? (
                <div className="flex items-center gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-100 bg-rose-50 text-rose-600">
                    <Wine className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-medium text-gray-800">
                    {formatLifestyleChoice(profile.lifestyle.drinking)}
                  </span>
                </div>
              ) : null}
            </div>
          )}
        </ProfileSection>

        <ProfileSection title="Contact Details" icon={Phone}>
          <ProfileField label="Whatsapp" value={data.mobile} icon={whatsappSmallIcon} />
          <ProfileField label="Phone Number" value={data.mobile} icon={phoneNumberIcon} />
          <ProfileField label="Email ID" value={data.email} icon={emailIdIcon} />
        </ProfileSection>

        <ProfileSection title="Education Details" icon={GraduationCap}>
          <ProfileField icon={GraduationCap} label="Highest Qualification" value={profile.education?.highestQualification} />
          <ProfileField icon={School} label="College / University" value={profile.education?.college} />
        </ProfileSection>

        <ProfileSection title="Employment Details" icon={Briefcase}>
          <ProfileField icon={Briefcase} label="Employment Type" value={formatLifestyleChoice(profile.employment?.employedType)} />
          {profile.employment?.employedType !== "AGRICULTURE" && (
            <>
          {(profile.employment?.employedType === "PRIVATE" || profile.employment?.employedType === "BUSINESS") && (
            <ProfileField icon={IdCard} label={profile.employment?.employedType === "BUSINESS" ? "Designation" : "Profession"} value={profile.employment?.designation} />
          )}
          {(profile.employment?.employedType === "GOVERNMENT" || profile.employment?.employedType === "SEMI_GOVERNMENT") && (
            <ProfileField icon={IdCard} label="Name of the department" value={profile.employment?.designation} />
          )}
          {(profile.employment?.employedType === "PRIVATE" || profile.employment?.employedType === "GOVERNMENT" || profile.employment?.employedType === "SEMI_GOVERNMENT") && (
            <ProfileField
              icon={Building2}
              label={profile.employment?.employedType === "GOVERNMENT" || profile.employment?.employedType === "SEMI_GOVERNMENT" ? "Work as" : "Company Name"}
              value={profile.employment?.companyName}
            />
          )}
          {profile.employment?.employedType === "BUSINESS" && (
            <>
              <ProfileField icon={Building2} label="Firm Name" value={profile.employment?.companyName} />
              <ProfileField icon={Store} label="Type of Business" value={profile.employment?.typeOfBusiness} />
            </>
          )}
          {(profile.employment?.employedType === "PRIVATE" || profile.employment?.employedType === "GOVERNMENT" || profile.employment?.employedType === "SEMI_GOVERNMENT" || profile.employment?.employedType === "BUSINESS") && (
            <ProfileField icon={MapPin} label={profile.employment?.employedType === "BUSINESS" ? "Firm Location" : "Work Location"} value={profile.employment?.companyLocation} />
          )}
          </>
          )}
          <ProfileField icon={IndianRupee} label="Annual Income" value={formatIncomeBucket(profile.employment?.annualIncome)} />
          {(profile.employment?.employedType === "PRIVATE" || profile.employment?.employedType === "GOVERNMENT" || profile.employment?.employedType === "SEMI_GOVERNMENT") && <ProfileField
            icon={Clock}
            label="Work Experience"
            value={
              profile.employment?.totalExperienceYears === "blur"
                ? "blur"
                : formatExperience(
                    profile.employment?.totalExperienceYears,
                    profile.employment?.totalExperienceMonths,
                  )
            }
          />}
          {(profile.employment?.employedType === "GOVERNMENT" || profile.employment?.employedType === "SEMI_GOVERNMENT") && <ProfileField icon={ClipboardList} label="Job Type" value={profile.employment?.jobType} />}
          {(profile.employment?.employedType === "PRIVATE" || profile.employment?.employedType === "GOVERNMENT" || profile.employment?.employedType === "SEMI_GOVERNMENT") && <ProfileField icon={LinkIcon} label="Linkedin Link" value={profile.employment?.linkedInProfile} />}
        </ProfileSection>

        <ProfileSection title="Family Details" icon={House}>
          <ProfileField
            icon={User}
            label="Father"
            value={
              profile.family?.fatherName === "blur" || profile.family?.fatherOccupation === "blur"
                ? "blur"
                : profile.family?.fatherName
                  ? `${profile.family.fatherName}${profile.family.fatherOccupation ? ` - ${profile.family.fatherOccupation}` : ""}`
                  : "-"
            }
          />
          <ProfileField
            icon={UserRound}
            label="Mother"
            value={
              profile.family?.motherName === "blur" || profile.family?.motherOccupation === "blur"
                ? "blur"
                : profile.family?.motherName
                  ? `${profile.family.motherName}${profile.family.motherOccupation ? ` - ${profile.family.motherOccupation}` : ""}`
                  : "-"
            }
          />
          <ProfileField
            icon={UsersRound}
            label="Siblings"
            value={
              profile.family?.brothers === "blur" || profile.family?.sisters === "blur"
                ? "blur"
                : profile.family?.brothers || profile.family?.sisters
                  ? [
                      profile.family?.brothers ? `${profile.family.brothers} Brother(s)` : "",
                      profile.family?.sisters ? `${profile.family.sisters} Sister(s)` : "",
                    ]
                      .filter(Boolean)
                      .join(", ")
                  : "-"
            }
          />
        </ProfileSection>

        <ProfileSection title="Location" icon={MapPin}>
          <ProfileField icon={MapPin} label="Present Address" value={formatAddress(profile.address?.current)} />
          <ProfileField icon={MapPinned} label="Permanent Address" value={formatAddress(profile.address?.permanent)} />
        </ProfileSection>

        <ProfileSection title="Partner Preferences" icon={HeartHandshake} singleColumnMobile last>
          <ProfileField
            icon={Calendar}
            label="Preferred Age"
            value={formatAgeRange(preference?.ageRange)}
          />
          <ProfileField
            icon={Users}
            label="Preferred Caste"
            value={preference?.caste?.map((item) => item.casteName).join(", ")}
          />
          <ProfileField icon={UsersRound} label="Preferred Subcaste" value={preference?.subCaste?.join(", ")} />
          <ProfileField
            icon={Heart}
            label="Preferred Marital Status"
            value={preference?.maritalStatus
              ?.map((status) => status?.replace(/_/g, " "))
              .join(", ")}
          />
          <ProfileField icon={GraduationCap} label="Preferred Education" value={preference?.education?.join(", ")} />
          <ProfileField icon={MapPin} label="Preferred Resident" value={preference?.ressident?.join(", ")} />
        </ProfileSection>

        <MatchBreakdownSection
          myPhoto={data?.myPhoto}
          theirPhoto={profilePhoto}
          theirName={profileName}
          fields={data?.matchBreakdown?.fields || []}
          matchedCount={data?.matchBreakdown?.matchedCount ?? 0}
          totalCount={data?.matchBreakdown?.totalCount ?? 0}
        />
      </div>

      <AccessRequiredModal
        state={accessRequired}
        onClose={() => setAccessRequired(null)}
      />

      <ReportUserModal
        open={reportOpen}
        user={{
          firstName: profile.basicInfo?.firstName,
          lastName: profile.basicInfo?.lastName,
          profileCode: data?.profileCode,
          profilePhoto,
        }}
        onClose={() => setReportOpen(false)}
        onSubmit={submitReport}
      />
      <ReportSuccessModal
        open={reportSuccessOpen}
        onClose={() => setReportSuccessOpen(false)}
      />
    </div>
  );
};

export default ProfileDetailPage;
