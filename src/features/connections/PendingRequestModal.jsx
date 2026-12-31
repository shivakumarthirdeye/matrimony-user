import { useState } from "react";
import AccessRequiredModal from "./AccessRequiredModal";
import { getProfileAccess } from "../membership/membershipService";

const PendingRequestModal = ({ state, onAccept, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accessRequired, setAccessRequired] = useState(null);
  if (!state) return null;

  const accept = async () => {
    try {
      setLoading(true);
      setError("");
      await onAccept(state.request._id);
      onClose();
    } catch (requestError) {
      if (requestError.status === 402) {
        let access = null;
        const profileId = state.profile?.profileId || state.profile?.id || state.profile?._id;
        if (profileId) {
          try {
            access = await getProfileAccess(profileId);
          } catch {
            access = null;
          }
        }
        setAccessRequired({ request: state.request, profile: state.profile, access });
        return;
      }
      setError(requestError.message || "Unable to accept this request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-7 text-center shadow-2xl sm:p-9">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-3xl text-[#d9043d]">♥</div>
        <h2 className="mt-5 text-2xl font-semibold text-gray-950">You already have a request</h2>
        <p className="mt-3 leading-6 text-gray-600"><span className="font-semibold text-gray-900">{state.profile.name}</span> has already sent you a connection request. You do not need to send another request—accept it to connect.</p>
        {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={onClose} disabled={loading} className="h-11 cursor-pointer rounded-xl border border-gray-300 font-semibold text-gray-800 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
          <button type="button" onClick={accept} disabled={loading} className="h-11 cursor-pointer rounded-xl bg-green-700 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Accepting..." : "Accept Request"}</button>
        </div>
      </div>
    </div>
    <AccessRequiredModal state={accessRequired} onClose={() => setAccessRequired(null)} />
    </>
  );
};

export default PendingRequestModal;
