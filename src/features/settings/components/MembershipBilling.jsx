import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  downloadPaymentReceipt,
  getAccessSummary,
  getActiveMembership,
  getMembershipHistory,
  getPaymentOrders,
} from "../../membership/membershipService";
import { BillingSkeleton } from "../../../components/ui/Skeleton";

const formatMoney = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Not available";

const paymentDescription = (order) => {
  if (order.purpose === "MEMBERSHIP") return "Membership";
  if (order.purpose === "PROFILE_UNLOCK") return "Profile Unlock";
  return String(order.purpose || "Payment").replaceAll("_", " ");
};

export default function MembershipBilling() {
  const [activeMembership, setActiveMembership] = useState(null);
  const [access, setAccess] = useState(null);
  const [membershipHistory, setMembershipHistory] = useState([]);
  const [paymentOrders, setPaymentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingReceiptId, setDownloadingReceiptId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    const loadMembership = async () => {
      try {
        setLoading(true);
        setError("");
        const [membership, accessSummary, historyResult, ordersResult] =
          await Promise.all([
            getActiveMembership(),
            getAccessSummary(),
            getMembershipHistory().catch(() => []),
            getPaymentOrders().catch(() => ({ items: [] })),
          ]);

        if (ignore) return;
        setActiveMembership(membership || null);
        setAccess(accessSummary || null);
        setMembershipHistory(historyResult || []);
        setPaymentOrders(ordersResult?.items || []);
      } catch (err) {
        if (!ignore) setError(err.message || "Unable to load membership details.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadMembership();
    return () => {
      ignore = true;
    };
  }, []);

  const planName = activeMembership?.planSnapshot?.planName || "Free Plan";
  const status = activeMembership?.status || "No active membership";
  const remainingUnlocks = access?.profileUnlocksRemaining || 0;
  const usedUnlocks =
    access?.profileUnlocksUsed || activeMembership?.usage?.profileUnlocksUsed || 0;
  const accessLimit =
    access?.profileUnlocksLimit || activeMembership?.planSnapshot?.accessLimit || 0;

  const downloadReceipt = async (order) => {
    try {
      setError("");
      setDownloadingReceiptId(order._id);
      await downloadPaymentReceipt(order._id);
    } catch (err) {
      setError(err.message || "Unable to download receipt.");
    } finally {
      setDownloadingReceiptId("");
    }
  };

  if (loading) {
    return (
      <div>
        <h2 className="mb-6 text-lg font-semibold">Membership & Billing</h2>
        <BillingSkeleton />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Membership & Billing</h2>
          <p className="mt-1 text-sm text-gray-500">
            Review your current plan, profile unlocks, validity, and recent payments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/membership")}
          className="w-full cursor-pointer rounded-lg bg-[#b91c1c] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#991b1b] sm:w-auto"
        >
          {activeMembership ? "UPGRAD Now" : "View Plans"}
        </button>
      </div>

      {error ? (
        <p className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      ) : null}

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="mb-1 text-xs font-medium text-gray-500">Current Plan</p>
          <p className="font-semibold text-gray-950">{planName}</p>
        </div>
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="mb-1 text-xs font-medium text-gray-500">Status</p>
          <p className="font-semibold text-gray-950">{status}</p>
        </div>
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="mb-1 text-xs font-medium text-gray-500">Profile Unlocks</p>
          <p className="font-semibold text-gray-950">
            {remainingUnlocks} left
            {accessLimit ? <span className="text-gray-500"> / {accessLimit} total</span> : null}
          </p>
          {accessLimit ? <p className="mt-1 text-xs text-gray-500">{usedUnlocks} used</p> : null}
        </div>
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="mb-1 text-xs font-medium text-gray-500">Valid Until</p>
          <p className="font-semibold text-gray-950">{formatDate(activeMembership?.endDate)}</p>
        </div>
      </div>

      <div className="mb-8 flex flex-col gap-3 border-b border-gray-100 pb-6 sm:flex-row">
        <button
          type="button"
          onClick={() => navigate("/membership")}
          className="cursor-pointer rounded-lg border px-5 py-2 text-sm font-medium transition hover:bg-gray-50"
        >
          Manage Membership
        </button>
      </div>

      <section className="border-b border-gray-100 pb-6">
        <h3 className="mb-4 font-medium">Membership History</h3>
        {membershipHistory.length === 0 ? (
          <p className="text-sm text-gray-400">No membership purchases yet</p>
        ) : (
          <div className="space-y-2">
            {membershipHistory.slice(0, 5).map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-3 rounded-lg border p-4 text-sm sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">
                    {item.planSnapshot?.planName || item.planId?.planName || "Membership"}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {formatDate(item.startDate)} to {formatDate(item.endDate)}
                  </p>
                </div>
                <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="pt-6">
        <h3 className="mb-4 font-medium">Payment History</h3>
        {paymentOrders.length === 0 ? (
          <p className="text-sm text-gray-400">No transactions found</p>
        ) : (
          <div className="space-y-2">
            {paymentOrders.slice(0, 8).map((order) => (
              <div
                key={order._id}
                className="flex flex-col gap-3 rounded-lg border p-4 text-sm sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">{paymentDescription(order)}</p>
                  <p className="mt-0.5 break-all text-xs text-gray-400">
                    Order ID: {order.gatewayOrderId || order._id}
                  </p>
                </div>
                <div className="shrink-0 sm:text-right">
                  <p className="font-medium text-gray-900">
                    {formatMoney(order.amount, order.currency)}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {formatDate(order.createdAt)} - {order.status}
                  </p>
                  {order.status === "PAID" ? (
                    <button
                      type="button"
                      onClick={() => downloadReceipt(order)}
                      disabled={downloadingReceiptId === order._id}
                      className="mt-2 cursor-pointer rounded-md border border-[#b91c1c] px-3 py-1.5 text-xs font-semibold text-[#b91c1c] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {downloadingReceiptId === order._id ? "Downloading..." : "Download Receipt"}
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
