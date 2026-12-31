import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { withdrawConnectionRequest } from "../../lib/connectionApi";

const RequestSuccessModal = ({ state, onClose }) => {
  const navigate = useNavigate();
  const [withdrawing, setWithdrawing] = useState(false);
  if (!state) return null;
  const name = state.profile?.name || "this profile";
  const withdraw = async () => { try { setWithdrawing(true); await withdrawConnectionRequest(state.request._id); onClose(); navigate("/connection?tab=sent"); } finally { setWithdrawing(false); } };
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200" role="dialog" aria-modal="true">
    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-8 text-center shadow-2xl sm:p-12">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-4xl text-amber-500">✓</div>
      <h2 className="mt-6 text-3xl font-semibold text-gray-950">Request Sent Successfully</h2>
      <p className="mt-4 text-lg text-gray-500">Your connection request has been sent to <span className="font-semibold text-gray-900">{name}</span>.</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2"><button type="button" onClick={onClose} className="h-12 cursor-pointer rounded-xl border border-gray-300 font-semibold text-gray-900">Continue Browsing</button><button type="button" onClick={() => { onClose(); navigate("/connection?tab=sent"); }} className="h-12 cursor-pointer rounded-xl bg-[#d9043d] font-semibold text-white">View Sent Requests</button></div>
      <button type="button" disabled={withdrawing} onClick={withdraw} className="mt-7 cursor-pointer text-sm font-semibold text-[#d9043d] underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-60">{withdrawing ? "Withdrawing..." : "Mistakenly sent? Withdraw"}</button>
    </div>
  </div>;
};
export default RequestSuccessModal;
