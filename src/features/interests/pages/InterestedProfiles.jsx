import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Container from "../../../components/layout/Container";
import BackButton from "../../../components/ui/BackButton";
import { ProfileGridSkeleton } from "../../../components/ui/Skeleton";
import ProfileCard from "../../home/components/ProfileCard";
import { useInterests } from "../interestContext";

const InterestedProfiles = () => {
  const navigate = useNavigate();
  const {
    profiles,
    loading,
    interestError,
    refreshInterests,
    removeInterest,
    isRemovingInterest,
  } = useInterests();
  const [removeError, setRemoveError] = useState("");

  const handleRemove = async (profile) => {
    try {
      setRemoveError("");
      await removeInterest(profile);
    } catch (error) {
      setRemoveError(error.message || "Unable to remove this profile from interests.");
    }
  };

  return (
    <div className="min-h-full bg-white">
      <Container className="py-1 sm:py-14">
        <div className="flex items-start gap-3 sm:gap-4">
          <BackButton />
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#d9043d]">My interests</p>
            <h1 className="mt-2 text-3xl font-semibold text-gray-950 sm:text-4xl">Profiles you are interested in</h1>
            <p className="mt-3 text-sm leading-6 text-gray-500 sm:text-base">Your saved profiles appear here, newest first.</p>
          </div>
        </div>

        {loading ? (
          <div className="mt-10">
            <ProfileGridSkeleton count={3} />
          </div>
        ) : null}

        {!loading && interestError ? (
          <div className="mt-10 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm font-medium text-red-600">
            <p>{interestError}</p>
            <button type="button" onClick={() => refreshInterests()} className="mt-3 cursor-pointer font-semibold underline underline-offset-4">Try again</button>
          </div>
        ) : null}

        {!loading && !interestError && removeError ? (
          <div className="mt-6 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm font-medium text-red-600">
            {removeError}
          </div>
        ) : null}

        {!loading && !interestError && !profiles.length ? (
          <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
            <p className="text-lg font-semibold text-gray-800">No interested profiles yet</p>
            <p className="mt-2 text-sm text-gray-500">Tap “Interested” on a profile to save it here.</p>
            <button type="button" onClick={() => navigate("/search")} className="mt-5 cursor-pointer rounded-full bg-[#d9043d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#bb0034]">Find profiles</button>
          </div>
        ) : null}

        {!loading && !interestError && profiles.length ? (
          <>
            <div className="mt-8 flex justify-end">
              <button type="button" onClick={() => refreshInterests()} className="cursor-pointer text-sm font-semibold text-[#d9043d] transition hover:text-[#bb0034]">Refresh</button>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {profiles.map((profile) => (
                <ProfileCard
                  key={profile.profileId || profile.id}
                  profile={profile}
                  compact
                  onView={() => navigate(`/user/${profile.userId}`)}
                  onRemove={handleRemove}
                  removing={isRemovingInterest(profile.profileId || profile.id)}
                />
              ))}
            </div>
          </>
        ) : null}
      </Container>
    </div>
  );
};

export default InterestedProfiles;
