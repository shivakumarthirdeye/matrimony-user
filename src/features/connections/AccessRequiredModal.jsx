import { useNavigate } from "react-router-dom";

const AccessRequiredModal = ({ state, onClose }) => {
  const navigate = useNavigate();
  if (!state) return null;

  const profileId = state.profile?.profileId || state.profile?.id || state.profile?._id;
  const name = state.profile?.name || "this profile";
  const membershipSearch = new URLSearchParams({
    unlockProfileId: profileId || "",
    name,
  });
  const requestId = state.request?._id || state.requestId || "";

  if (requestId) {
    membershipSearch.set("requestId", requestId);
  }

  const goToMembership = () => {
    onClose();
    navigate(`/membership?${membershipSearch.toString()}`);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/35 p-4" role="dialog" aria-modal="true">
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-lg bg-white px-7 py-10 text-center shadow-2xl sm:px-14">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 cursor-pointer text-2xl leading-none text-gray-400 hover:text-gray-700"
          aria-label="Close"
        >
          ×
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#ed0040] text-3xl font-bold text-[#ed0040]">
          !
        </div>
        <h2 className="mt-7 text-4xl font-bold text-gray-950">Oops !</h2>
        <p className="mt-8 text-lg font-bold text-gray-800">
          Purchase or upgrade your membership plan to continue with {name}.
        </p>

               <div className="mx-auto mt-8 max-w-md">
          <button
            type="button"
            onClick={goToMembership}
            className="h-14 w-full cursor-pointer rounded-md bg-[#ed0040] px-6 text-base font-bold text-white transition hover:bg-[#c90036]"
          >
            Upgrade Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccessRequiredModal;
