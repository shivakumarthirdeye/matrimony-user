import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, UserRound } from "lucide-react";
import Button from "../../../components/ui/Button";
import { useInterests } from "../../interests/interestContext";
import { useConnections } from "../../connections/connectionContext";
import { unlockProfileWithMembership } from "../../membership/membershipService";
import { startChat } from "../../chat/chatService";
import VerifiedMark from "./VerifiedMark";

const ProfileCard = ({
  profile,
  compact = false,
  onView,
  onRemove,
  removing = false,
  onAccessRequired,
}) => {
  const navigate = useNavigate();

  const { isInterested, isSavingInterest, saveInterest } = useInterests();

  const {
    isConnected,
    isSending,
    isRequestSent,
    sendRequest,
    hasUnlockedContact,
    hasChatUnlocked,
    isProfileViewed,
  } = useConnections();

  const [celebrateInterest, setCelebrateInterest] = useState(false);
  const [interestError, setInterestError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [unlockingContact, setUnlockingContact] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const [chatWaitingMessage, setChatWaitingMessage] = useState("");

  const profileId = profile.profileId || profile.id;

  const bothHaveActivePlans = Boolean(profile.bothHaveActivePlans);

  const profileIsInterested = Boolean(
    profile.interested || isInterested(profileId),
  );

  const profileRequestSent = Boolean(
    profile.requestSent || isRequestSent(profileId),
  );

  const profileConnected = Boolean(
    profile.connected || isConnected(profileId),
  );

  const contactUnlocked = Boolean(
    profile.isContactUnlocked || hasUnlockedContact(profileId),
  );

  // Mutual gate: Chat Now only fully opens once BOTH sides have viewed
  // each other's contact -- having unlocked them yourself is not enough.
  const chatUnlocked = Boolean(
    profile.isChatUnlocked || hasChatUnlocked(profileId),
  );

  // Already viewed this person's CONTACT: the View Profile button turns
  // green and says "Profile Viewed" (on every card for them).
  const profileViewed = contactUnlocked || isProfileViewed(profileId, profile.userId);

  const loadingInterest = isSavingInterest(profileId);
  const loadingRequest = isSending(profileId);

  const handleInterest = async () => {
    try {
      setInterestError("");

      await saveInterest(profile);

      setCelebrateInterest(true);

      window.setTimeout(() => {
        setCelebrateInterest(false);
      }, 1500);
    } catch (error) {
      setInterestError(
        error.message || "Unable to save this profile.",
      );
    }
  };

  const handleRequest = async () => {
    try {
      setRequestError("");

      await sendRequest(profile);
    } catch (error) {
      if (error?.data?.access) {
        onAccessRequired?.({
          profile,
          access: error.data.access,
          action: "send a request",
        });

        return;
      }

      setRequestError(
        error.message || "Unable to send request.",
      );
    }
  };

  const handleViewContact = async () => {
    try {
      setRequestError("");
      setUnlockingContact(true);

      await unlockProfileWithMembership(profileId);

      navigate(`/user/${profile.userId}`);
    } catch (error) {
      if (error?.data?.access) {
        onAccessRequired?.({
          profile,
          access: error.data.access,
          action: "view this contact",
        });

        return;
      }

      setRequestError(
        error.message || "Unable to view contact.",
      );
    } finally {
      setUnlockingContact(false);
    }
  };

  const handleChatNow = async () => {
    try {
      setRequestError("");
      setStartingChat(true);

      await startChat(profile.userId);

      navigate(`/chat?profileId=${encodeURIComponent(profile.userId)}`);
    } catch (error) {
      setRequestError(
        error.message || "Unable to start chat.",
      );
    } finally {
      setStartingChat(false);
    }
  };

  // Inner sizes follow the CARD's width (@container / @min-[11rem]:), not
  // the screen's: a narrow card (2 per row) gets the compact sizes, a wider
  // one (1 per row on phones, desktop grids) the normal readable sizes.
  return (
    <article
      className={`
        relative
        mx-auto
        w-full
        max-w-[20rem]
        overflow-hidden
        rounded-md
        border
        bg-white
        p-1
        shadow-sm
        transition
        hover:-translate-y-0.5
        hover:shadow-md

        [text-size-adjust:100%]
        [-webkit-text-size-adjust:100%]

        @container

        sm:rounded-lg
        sm:p-1.5

        ${
          celebrateInterest
            ? "border-rose-400 ring-2 ring-rose-200"
            : "border-gray-200"
        }
      `}
    >
      {/* Saved animation */}
      {celebrateInterest ? (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
          <span className="absolute h-14 w-14 animate-ping rounded-full bg-rose-300/60 @min-[11rem]:h-20 @min-[11rem]:w-20" />

          <span
            className="
              animate-bounce
              rounded-full
              bg-white
              px-2.5
              py-1
              text-[10px]
              font-bold
              text-rose-600
              shadow-sm

              @min-[11rem]:px-4
              @min-[11rem]:py-2
              @min-[11rem]:text-sm
            "
            aria-hidden="true"
          >
            Saved
          </span>
        </div>
      ) : null}

      {/* Profile image -- tapping it goes to the same place as the View
          Profile button below (full profile for standard cards, the
          caller's onView handler for compact cards). */}
      <div
        onClick={() =>
          compact ? onView?.(profile) : navigate(`/user/${profile.userId}`)
        }
        role="button"
        tabIndex={0}
        className="
          relative
          aspect-[4/3]
          cursor-pointer
          overflow-hidden
          rounded-md
          bg-rose-50

          @min-[11rem]:rounded-lg
        "
      >
        <img
          src={profile.image}
          alt={profile.name}
          className="h-full w-full object-cover object-[center_30%]"
          onError={(event) => {
            event.currentTarget.src =
              profile.gender === "FEMALE"
                ? "/home/profile-2.png"
                : profile.gender === "MALE"
                  ? "/home/profile-1.png"
                  : "/home/profile-3.png";
          }}
        />

        {/* Verified badge */}
        {profile.verified ? (
          <span
            className="
              absolute
              right-1
              top-1
              z-10
              rounded-full
              bg-white/90
              px-1.5
              py-0.5
              text-[8px]
              font-bold
              text-green-600
              shadow-sm

              @min-[11rem]:right-2
              @min-[11rem]:top-2
              @min-[11rem]:px-2.5
              @min-[11rem]:py-1
              @min-[11rem]:text-[11px]
            "
          >
            Verified
          </span>
        ) : null}

        {/* Match percentage */}
        {profile.matchPercent !== undefined &&
        profile.matchPercent !== null ? (
          <span
            className="
              absolute
              bottom-1
              right-1
              flex
              h-7
              w-7
              items-center
              justify-center
              rounded-full
              bg-[#ff5d82]
              text-[9px]
              font-bold
              text-white

              @min-[11rem]:bottom-2
              @min-[11rem]:right-2
              @min-[11rem]:h-10
              @min-[11rem]:w-10
              @min-[11rem]:text-xs
            "
          >
            {profile.matchPercent}%
          </span>
        ) : null}
      </div>

      {/* Profile information */}
      <div
        className="
          p-1.5

          @min-[11rem]:p-2.5
        "
      >
        {/* Name */}
        <div className="flex min-w-0 items-center gap-1">
          <h3
            className="
              min-w-0
              truncate
              text-[11px]
              font-bold
              leading-4
              text-gray-950

              @min-[11rem]:text-base
              @min-[11rem]:leading-5
            "
          >
            {profile.name}
          </h3>

          {profile.verified ? (
            <span className="shrink-0 scale-[0.7] @min-[11rem]:scale-100">
              <VerifiedMark />
            </span>
          ) : null}
        </div>

        {/* Age */}
        <p
          className="
            mt-0.5
            truncate
            text-[9px]
            font-medium
            leading-3
            text-gray-700

            @min-[11rem]:mt-2
            @min-[11rem]:text-xs
            @min-[11rem]:leading-4
          "
        >
          {profile.age} Years
        </p>

        {/* Profession */}
        <p
          className="
            mt-0.5
            truncate
            text-[9px]
            font-medium
            leading-3
            text-gray-700

            @min-[11rem]:mt-1
            @min-[11rem]:text-xs
            @min-[11rem]:leading-4
          "
        >
          {profile.profession}
        </p>

        {/* Location */}
        <p
          className="
            mt-0.5
            truncate
            text-[9px]
            font-medium
            leading-3
            text-gray-700

            @min-[11rem]:mt-1
            @min-[11rem]:text-xs
            @min-[11rem]:leading-4
          "
        >
          {profile.location}
        </p>

        {/* Compact card */}
        {compact ? (
          <div
            className="
              mt-2
              flex
              gap-1

              @min-[11rem]:mt-3
              @min-[11rem]:gap-2
            "
          >
            <Button
              variant={profileViewed ? "success" : "secondary"}
              size="sm"
              onClick={() => onView?.(profile)}
              className="
                h-6
                min-w-0
                flex-1
                rounded
                px-1
                text-[9px]
                leading-none

                @min-[11rem]:h-9
                @min-[11rem]:rounded-md
                @min-[11rem]:px-3
                @min-[11rem]:text-xs
              "
              leftIcon={
                <UserRound className="h-3 w-3 @min-[11rem]:h-4 @min-[11rem]:w-4" />
              }
            >
              <span className="@min-[11rem]:hidden">
                {profileViewed ? "Viewed" : "View"}
              </span>
              <span className="hidden @min-[11rem]:inline">
                {profileViewed ? "Profile Viewed" : "View Profile"}
              </span>
            </Button>

            {onRemove ? (
              <button
                type="button"
                onClick={() => onRemove(profile)}
                disabled={removing}
                aria-label={`Remove ${
                  profile.name || "profile"
                } from interested`}
                className="
                  inline-flex
                  h-6
                  w-6
                  shrink-0
                  items-center
                  justify-center
                  rounded
                  border
                  border-red-100
                  bg-white
                  text-red-600
                  cursor-pointer
                  transition
                  hover:bg-red-50
                  disabled:cursor-not-allowed
                  disabled:opacity-50

                  @min-[11rem]:h-9
                  @min-[11rem]:w-9
                  @min-[11rem]:rounded-md
                "
              >
                <Trash2 className="h-3 w-3 @min-[11rem]:h-4 @min-[11rem]:w-4" />
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {(() => {
              // View Profile is always the prominent top action.
              const viewProfileButton = (
                <Button
                  size="sm"
                  fullWidth
                  variant={profileViewed ? "success" : "primary"}
                  onClick={() =>
                    navigate(`/user/${profile.userId}`)
                  }
                  // Mobile: same height/text as the small buttons below it.
                  className="
                    mt-2
                    h-6
                    min-w-0
                    rounded
                    px-1
                    text-[9px]
                    font-semibold
                    leading-none

                    @min-[11rem]:mt-3
                    @min-[11rem]:h-10
                    @min-[11rem]:rounded-md
                    @min-[11rem]:px-3
                    @min-[11rem]:text-xs
                  "
                >
                  {profileViewed ? "Profile Viewed" : "View Profile"}
                </Button>
              );

              const interestButton = profileConnected ? (
                <span
                  className="
                    flex
                    h-6
                    min-w-0
                    items-center
                    justify-center
                    truncate
                    rounded
                    bg-green-50
                    px-1
                    text-[8px]
                    font-bold
                    leading-none
                    text-green-700

                    @min-[11rem]:h-8
                    @min-[11rem]:rounded-md
                    @min-[11rem]:px-3
                    @min-[11rem]:text-xs
                  "
                >
                  <span className="@min-[11rem]:hidden">Connected</span>
                  <span className="hidden @min-[11rem]:inline">
                    Connected
                  </span>
                </span>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={loadingInterest}
                  disabled={profileIsInterested}
                  onClick={handleInterest}
                  className="
                    min-h-6
                    w-full
                    min-w-0
                    max-w-full
                    rounded
                    px-1

                    @min-[11rem]:h-8
                    @min-[11rem]:w-auto
                    @min-[11rem]:rounded-md
                    @min-[11rem]:px-3
                  "
                >
                  <span
                    className="
                      block
                      w-full
                      truncate
                      text-center
                      text-[9px]!
                      font-semibold
                      leading-none
                      [text-size-adjust:100%]
                      [-webkit-text-size-adjust:100%]

                      @min-[11rem]:text-xs!
                    "
                  >
                    {profileIsInterested
                      ? "Interested"
                      : "Interest"}
                  </span>
                </Button>
              );

              // Bottom-left slot: Send Request (free), View Contact (both on
              // an active plan, or connected but not yet unlocked), Chat Now
              // (connected AND already unlocked), or an invisible spacer.
              const viewContactButton = (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={unlockingContact}
                  onClick={handleViewContact}
                  className="
                    min-h-6
                    w-full
                    min-w-0
                    max-w-full
                    rounded
                    px-0

                    @min-[11rem]:h-8
                    @min-[11rem]:w-auto
                    @min-[11rem]:rounded-md
                    @min-[11rem]:px-3
                  "
                >
                  <span
                    className="
                      block
                      w-full
                      truncate
                      text-center
                      text-[9px]!
                      font-semibold
                      leading-none
                      [text-size-adjust:100%]
                      [-webkit-text-size-adjust:100%]

                      @min-[11rem]:text-xs!
                    "
                  >
                    View Contact
                  </span>
                </Button>
              );

              // Connected, or both on a plan (no request needed): once you've
              // viewed their contact the slot becomes Chat Now -- greyed out
              // until they've viewed yours too -- instead of View Contact again.
              const secondarySlot = profileConnected || bothHaveActivePlans ? (
                contactUnlocked ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={startingChat}
                    onClick={
                      chatUnlocked
                        ? handleChatNow
                        : () =>
                            setChatWaitingMessage(
                              "Once they also view your contact, you both can chat.",
                            )
                    }
                    className={`
                      h-6
                      w-full
                      min-w-0
                      max-w-full
                      rounded
                      px-1

                      @min-[11rem]:h-8
                      @min-[11rem]:w-auto
                      @min-[11rem]:rounded-md
                      @min-[11rem]:px-3

                      ${chatUnlocked ? "" : "opacity-60"}
                    `}
                  >
                    <span
                      className="
                        block
                        w-full
                        truncate
                        text-center
                        text-[9px]!
                        font-semibold
                        leading-none
                        [text-size-adjust:100%]
                        [-webkit-text-size-adjust:100%]

                        @min-[11rem]:text-xs!
                      "
                    >
                      Chat Now
                    </span>
                  </Button>
                ) : (
                  viewContactButton
                )
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={loadingRequest}
                  disabled={profileRequestSent}
                  onClick={handleRequest}
                  className="
                    min-h-6
                    w-full
                    min-w-0
                    max-w-full
                    rounded
                    px-0

                    @min-[11rem]:h-8
                    @min-[11rem]:w-auto
                    @min-[11rem]:rounded-md
                    @min-[11rem]:px-3
                  "
                >
                  <span
                    className="
                      block
                      w-full
                      truncate
                      text-center
                      text-[9px]!
                      font-semibold
                      leading-none
                      [text-size-adjust:100%]
                      [-webkit-text-size-adjust:100%]

                      @min-[11rem]:text-xs!
                    "
                  >
                    {profileRequestSent ? "Request Sent" : "Send Request"}
                  </span>
                </Button>
              );

              return (
                <>
                  {viewProfileButton}

                  <div
                    className="
                      mt-1.5
                      grid
                      grid-cols-2
                      gap-1

                      @min-[11rem]:mt-2
                      @min-[11rem]:gap-2
                    "
                  >
                    {secondarySlot}
                    {interestButton}
                  </div>

                  {/* Interest error */}
                  {interestError ? (
                    <p
                      className="
                        mt-1
                        truncate
                        text-[8px]
                        font-medium
                        leading-3
                        text-red-600

                        @min-[11rem]:mt-2
                        @min-[11rem]:text-xs
                        @min-[11rem]:leading-4
                      "
                    >
                      {interestError}
                    </p>
                  ) : null}

                  {/* Chat waiting message (connected + I've unlocked, but they haven't yet) */}
                  {chatWaitingMessage ? (
                    <p
                      className="
                        mt-1
                        text-[8px]
                        font-medium
                        leading-3
                        text-gray-500

                        @min-[11rem]:mt-2
                        @min-[11rem]:text-xs
                        @min-[11rem]:leading-4
                      "
                    >
                      {chatWaitingMessage}
                    </p>
                  ) : null}
                </>
              );
            })()}

            {/* Request error */}
            {requestError ? (
              <p
                className="
                  mt-1
                  truncate
                  text-[8px]
                  font-medium
                  leading-3
                  text-red-600

                  @min-[11rem]:mt-2
                  @min-[11rem]:text-xs
                  @min-[11rem]:leading-4
                "
              >
                {requestError}
              </p>
            ) : null}
          </>
        )}
      </div>
    </article>
  );
};

export default ProfileCard;