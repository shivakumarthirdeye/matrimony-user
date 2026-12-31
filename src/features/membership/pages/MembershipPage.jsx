import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  createMembershipOrder,
  downloadPaymentReceipt,
  getAccessSummary,
  getActiveMembership,
  getMembershipHistory,
  getMembershipBenefitCatalog,
  getMembershipProfileGrants,
  getMembershipPlans,
  getPaymentOrders,
  openRazorpayCheckout,
} from "../membershipService";
import PaymentConfirmationModal from "../components/PaymentConfirmationModal";
import {
  formatMoney,
  getBillingBreakupFromAmount,
  getBillingBreakupFromOrder,
} from "../paymentBreakup";
import { acceptConnectionRequest } from "../../../lib/connectionApi";
import {
  CardGridSkeleton,
  SkeletonBlock,
} from "../../../components/ui/Skeleton";
import { dispatchVerificationPrompt } from "../../verification/verificationPrompt";
const durationLabel = (duration) => {
  if (!duration?.value) return "Flexible validity";
  const unit = String(duration.unit || "MONTHS").toLowerCase();
  return `${duration.value} ${duration.value === 1 ? unit.slice(0, -1) : unit}`;
};

// "Valid for N Month" -- always singular unit, matching the client's
// plan-features wording exactly (e.g. "Valid for 3 Month", not "Months").
const validForLabel = (duration) => {
  if (!duration?.value) return "Flexible validity";
  const unit = String(duration.unit || "MONTHS").toLowerCase();
  const singular = unit.endsWith("s") ? unit.slice(0, -1) : unit;
  return `Valid for ${duration.value} ${singular.charAt(0).toUpperCase()}${singular.slice(1)}`;
};

const getPlanUpgradePricing = (plan = {}) =>
  plan.upgradePricing?.isUpgrade ? plan.upgradePricing : null;

const getPlanPayableAmount = (plan = {}) =>
  getPlanUpgradePricing(plan)?.payableAmount ?? plan.price;

// Kept in sync with the mobile app's plan color theme
// (MatrimonyApp/src/screens/plans/PlansScreen.tsx -> planTheme).
const planTheme = (planName = "") => {
  const n = planName.toLowerCase();
  if (n.includes("gold")) return { bg: "#C99700", btnText: "#C99700" };
  if (n.includes("silver")) return { bg: "#B4B4B4", btnText: "#6b6b6b" };
  if (n.includes("bronze")) return { bg: "#CD7F32", btnText: "#CD7F32" };
  if (n.includes("platinum")) return { bg: "#3A4A5A", btnText: "#3A4A5A" };
  if (n.includes("diamond")) return { bg: "#2b6cb0", btnText: "#2b6cb0" };
  if (n.includes("star")) return { bg: "#D97706", btnText: "#D97706" };
  return { bg: "#7A5CA6", btnText: "#7A5CA6" };
};

// Display-only "MRP + discount" info shown on the plan card, matching the
// current live pricing sheet. Purely cosmetic -- the amount actually
// charged is always plan.price / payableAmount, untouched by this.
const planDiscountInfo = (planName = "") => {
  const n = planName.toLowerCase();
  if (n.includes("diamond")) return { actualPrice: 4480, discountPercent: 66 };
  if (n.includes("gold")) return { actualPrice: 3607, discountPercent: 69 };
  if (n.includes("silver")) return { actualPrice: 2491, discountPercent: 72 };
  if (n.includes("star")) return { actualPrice: 499, discountPercent: 0 };
  return null;
};

const MembershipPage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [plans, setPlans] = useState([]);
  const [activeMembership, setActiveMembership] = useState(null);
  const [access, setAccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buyingPlanId, setBuyingPlanId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [paymentWarning, setPaymentWarning] = useState("");
  const [membershipHistory, setMembershipHistory] = useState([]);
  const [membershipGrants, setMembershipGrants] = useState([]);
  const [paymentOrders, setPaymentOrders] = useState([]);
  const [historyError, setHistoryError] = useState("");
  const [benefitCatalog, setBenefitCatalog] = useState([]);
  const [downloadingReceiptId, setDownloadingReceiptId] = useState("");
    const [pendingPayment, setPendingPayment] = useState(null);
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [showAllUnlocks, setShowAllUnlocks] = useState(false);

  const activePlanRank = Number(activeMembership?.planSnapshot?.rank || 0);
  const unlockProfileId = params.get("unlockProfileId") || "";
  const requestId = params.get("requestId") || "";

  const sortedPlans = useMemo(
    () =>
      [...plans].sort(
        (a, b) =>
          Number(a.displayOrder ?? a.rank ?? 0) -
          Number(b.displayOrder ?? b.rank ?? 0),
      ),
    [plans],
  );
  const allUnlocks = useMemo(
    () =>
      [
        ...membershipGrants.map((item) => ({
          ...item,
          _source: "Plan",
          createdAt: item.grantedAt,
        })),
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [membershipGrants],
  );

  const loadPage = async () => {
    const [plansResult, membershipResult, accessResult, benefitResult] =
      await Promise.all([
        getMembershipPlans(),
        getActiveMembership(),
        getAccessSummary(),
        getMembershipBenefitCatalog(),
      ]);
    const [historyResult, ordersResult, grantsResult] =
      await Promise.allSettled([
        getMembershipHistory(),
        getPaymentOrders(),
        getMembershipProfileGrants(),
      ]);

    setPlans(plansResult || []);
    setActiveMembership(membershipResult || null);
    setAccess(accessResult || null);
    setBenefitCatalog(benefitResult?.benefits || []);
    setMembershipHistory(
      historyResult.status === "fulfilled" ? historyResult.value || [] : [],
    );
    setPaymentOrders(
      ordersResult.status === "fulfilled"
        ? ordersResult.value?.items || []
        : [],
    );
    setMembershipGrants(
      grantsResult.status === "fulfilled" ? grantsResult.value || [] : [],
    );
    setHistoryError(
      [historyResult, ordersResult, grantsResult].some(
        (result) => result.status === "rejected",
      )
        ? "Some membership history could not be loaded. Your plan and payment actions are still available."
        : "",
    );
  };

  useEffect(() => {
    let ignore = false;

    const run = async () => {
      try {
        setLoading(true);
        await loadPage();
      } catch (err) {
        if (!ignore)
          setError(err.message || "Unable to load membership plans.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    run();
    return () => {
      ignore = true;
    };
  }, []);

  const buyPlan = async (plan) => {
    try {
      setError("");
      setSuccess("");
      setPaymentWarning("");
      setBuyingPlanId(plan._id);
      const orderResult = await createMembershipOrder(plan._id);
      const upgradePricing =
        orderResult?.order?.metadata?.upgradePricing ||
        getPlanUpgradePricing(plan);
      setPendingPayment({
        type: "membership",
        plan,
        orderResult,
        title: `${plan.planName} Membership`,
        description: upgradePricing?.isUpgrade
          ? `Your unused ${upgradePricing.currentPlanName || "current plan"} value is adjusted before GST.`
          : "Review the GST breakup before continuing to Razorpay.",
        itemLabel: upgradePricing?.isUpgrade
          ? "Upgrade amount"
          : "Membership price",
      });
    } catch (err) {
      // An earlier checkout turned out to be paid and the server activated it:
      // show the active plan instead of an error.
      if (err?.data?.code === "PAYMENT_RECONCILED") {
        await loadPage();
        setSuccess(err.message);
        dispatchVerificationPrompt();
        return;
      }
      setError(err.message || "Unable to purchase this membership.");
    } finally {
      setBuyingPlanId("");
    }
  };

  // Always closable: when Razorpay can't open (it shows its own "Error in
  // opening checkout" alert and never reports back), the summary used to stay
  // stuck on "Opening Razorpay..." with Cancel disabled.
  const cancelPaymentConfirmation = () => {
    setConfirmingPayment(false);
    setPendingPayment(null);
  };

  const confirmPayment = async () => {
    const payment = pendingPayment;
    if (!payment) return;

    let paymentCompleted = false;
    try {
      setError("");
      setSuccess("");
      setPaymentWarning("");
      setConfirmingPayment(true);
      await openRazorpayCheckout({
        orderResult: payment.orderResult,
        description: `${payment.plan.planName} membership`,
      });
      paymentCompleted = true;
      setPendingPayment(null);

      if (requestId) {
        await acceptConnectionRequest(requestId);
        dispatchVerificationPrompt();
        navigate("/connection?tab=accepted", { replace: true });
        return;
      }

      await loadPage();
      setSuccess("Membership activated successfully.");
      dispatchVerificationPrompt();
    } catch (err) {
      setPendingPayment(null);

      // Razorpay itself already confirmed the charge -- our own confirmation
      // call just couldn't reach the server. Don't tell the user the
      // purchase failed (that could send them into a risky duplicate
      // payment); tell them clearly what actually happened instead.
      if (err?.paymentMayHaveSucceeded) {
        setPaymentWarning(
          "Your payment may have gone through, but we couldn't confirm it because of a network issue. Please refresh this page in a minute to check your membership status before trying to pay again. If it still isn't reflected, contact support with your payment details.",
        );
        await loadPage().catch(() => {});
        return;
      }

      setError(
        paymentCompleted
          ? `Membership activated, but the request could not be accepted: ${err.message || "Please retry from Connections."}`
          : err.message || "Unable to purchase this membership.",
      );
      if (paymentCompleted) {
        setSuccess("Membership activated successfully.");
        await loadPage().catch(() => {});
        dispatchVerificationPrompt();
      }
    } finally {
      setConfirmingPayment(false);
    }
  };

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
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-5 sm:pb-14 sm:pt-7">
        <SkeletonBlock className="h-8 w-56" />
        <SkeletonBlock className="mt-3 h-4 w-full max-w-xl" />
        <div className="mt-5">
          <CardGridSkeleton count={3} className="lg:grid-cols-3" />
        </div>
      </section>
    );
  }

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-7xl px-5 pb-10 pt-5 sm:pb-14 sm:pt-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-950 sm:text-3xl">
              {unlockProfileId ? "Plan Options" : "Membership"}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-gray-600">
              Choose a plan to view premium profile details and start
              conversations with matched profiles.
            </p>
          </div>

                    <div className="rounded-lg border border-gray-200 px-5 py-3 text-sm">
            <p className="font-semibold text-gray-950">
              {access?.profileUnlocksRemaining || 0} credits —{" "}
              {activeMembership
                ? activeMembership.planSnapshot?.planName
                : "Free Plan"}
            </p>
            <p className="mt-1 text-gray-500">
              {access?.profileUnlocksRemaining || 0} profile unlocks left
            </p>
            {activeMembership?.endDate ? (
              <p className="mt-1 text-xs text-gray-400">
                Valid until{" "}
                {new Date(activeMembership.endDate).toLocaleDateString("en-IN")}
              </p>
            ) : null}
          </div>
        </div>

        {error ? (
          <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error}
          </p>
        ) : null}
        {error && /aadhaar/i.test(error) ? (
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="mt-3 cursor-pointer rounded-md border border-red-200 px-4 py-2 text-sm font-bold text-red-600"
          >
            Review profile verification
          </button>
        ) : null}
        {success ? (
          <p className="mt-6 rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
            {success}
          </p>
        ) : null}
        {paymentWarning ? (
          <p className="mt-6 rounded-lg bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
            {paymentWarning}
          </p>
        ) : null}
        {historyError ? (
          <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
            {historyError}
          </p>
        ) : null}

        <div className="mt-5 flex snap-x snap-mandatory justify-start gap-5 overflow-x-auto pb-4">
          {sortedPlans.map((plan) => {
            const activePlanId =
              activeMembership?.planId?._id || activeMembership?.planId || "";
            const isCurrentPlan = String(activePlanId) === String(plan._id);
            const cannotUpgrade =
              activeMembership && Number(plan.rank || 0) <= activePlanRank;
            const upgradePricing = getPlanUpgradePricing(plan);
            const payableAmount = getPlanPayableAmount(plan);
            const benefits = benefitCatalog.filter(({ key }) =>
              Boolean(plan.benefits?.[key]),
            );
            const theme = planTheme(plan.planName);
            const discountInfo = planDiscountInfo(plan.planName);
            const gstBreakup = getBillingBreakupFromAmount(payableAmount);
            return (
              <article
                key={plan._id}
                className="group flex w-[85vw] max-w-72 shrink-0 snap-start flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-transparent sm:w-72"
                style={{
                  borderTop: `4px solid ${theme.bg}`,
                  "--plan-glow": `${theme.bg}66`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = `0 16px 32px -8px var(--plan-glow)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = "";
                }}
              >
                <div className="flex min-h-12 items-start justify-between gap-3">
                  <div className="flex min-w-0 items-baseline gap-2">
                    <h2 className="break-words text-xl font-bold text-gray-950">
                      {plan.planName}
                    </h2>
                    <span className="shrink-0 text-sm font-bold text-gray-500">
                      {durationLabel(plan.duration)}
                    </span>
                  </div>
                  {plan.label ? (
                    <span className="shrink-0 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-[#d9043d]">
                      {plan.label}
                    </span>
                  ) : null}
                </div>

                {upgradePricing ? (
                  <p className="mt-2 text-sm font-bold text-gray-500">
                    <span className="line-through">
                      {formatMoney(
                        upgradePricing.targetPlanPrice,
                        plan.currency,
                      )}
                    </span>{" "}
                    after{" "}
                    {formatMoney(upgradePricing.creditAmount, plan.currency)}{" "}
                    current-plan credit
                  </p>
                ) : discountInfo?.discountPercent > 0 ? (
                  <p className="mt-2 text-sm font-bold text-gray-500">
                    <span className="line-through">
                      {formatMoney(discountInfo.actualPrice, plan.currency)}
                    </span>
                    {/* Clear gap between the crossed-out price and the offer. */}
                    <span className="ml-2.5 text-emerald-600">
                      {discountInfo.discountPercent}% OFF
                    </span>
                  </p>
                ) : null}
                <p
                  className={`text-3xl font-bold text-gray-950 ${
                    upgradePricing || discountInfo?.discountPercent > 0
                      ? "mt-1"
                      : "mt-2"
                  }`}
                >
                  {formatMoney(payableAmount, plan.currency)}
                </p>
                <p className="mt-1 text-xs font-semibold text-gray-500">
                  + 18% GST {formatMoney(gstBreakup.taxAmount, plan.currency)}
                </p>
                <p className="mt-1 text-sm font-bold text-gray-900">
                  Final Amount:{" "}
                  {formatMoney(gstBreakup.totalAmount, plan.currency)}
                </p>
                <ul className="mt-4 min-h-24 flex-1 space-y-2 text-sm font-medium text-gray-700">
                  <li className="flex gap-3">
                    <span
                      className="mt-1.5 h-2 w-2 rounded-full"
                      style={{ backgroundColor: theme.bg }}
                    />
                    <span>{validForLabel(plan.duration)}</span>
                  </li>
                  <li className="flex gap-3">
                    <span
                      className="mt-1.5 h-2 w-2 rounded-full"
                      style={{ backgroundColor: theme.bg }}
                    />
                    <span>View {plan.accessLimit} Contact Details</span>
                  </li>
                  {benefits.map((benefit) => (
                    <li key={benefit.key} className="flex gap-3">
                      <span
                        className="mt-1.5 h-2 w-2 rounded-full"
                        style={{ backgroundColor: theme.bg }}
                      />
                      <span>{benefit.label}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={
                    buyingPlanId === plan._id || isCurrentPlan || cannotUpgrade
                  }
                  onClick={() => buyPlan(plan)}
                  className="mt-5 h-11 w-full shrink-0 cursor-pointer rounded-md bg-[#d9043d] px-5 text-sm font-bold text-white transition hover:bg-[#bd0035] disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  {buyingPlanId === plan._id
                    ? "Preparing payment..."
                    : isCurrentPlan
                      ? "Current plan"
                      : cannotUpgrade
                        ? "Higher plan required"
                        : activeMembership
                          ? `Upgrade for ${formatMoney(payableAmount, plan.currency)}`
                          : `Buy plan for ${formatMoney(payableAmount, plan.currency)}`}
                </button>
              </article>
            );
          })}
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <section className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-bold text-gray-950">
              Membership History
            </h2>
            <div className="mt-5 space-y-3">
                            {membershipHistory.length ? (
                membershipHistory.slice(0, 5).map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col gap-3 rounded-md bg-gray-50 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">
                        {item.planSnapshot?.planName}
                        {item.status === "ACTIVE" ? (
                          <span className="ml-2 font-medium text-gray-500">
                            ({access?.profileUnlocksRemaining ?? 0} credits remaining)
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(item.startDate).toLocaleDateString("en-IN")}{" "}
                        to {new Date(item.endDate).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <span className="w-fit shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-gray-600">
                      {item.status}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">
                  No membership purchases yet.
                </p>
              )}
            </div>
          </section>

                              <section className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-bold text-gray-950">Profile Unlocks</h2>
            <div className="mt-5 space-y-3">
              {allUnlocks.length ? (
                allUnlocks.slice(0, 5).map((item) => {
                  const basic = item.targetProfileId?.basicInfo || {};
                  const profileName =
                    [basic.firstName, basic.lastName]
                      .filter(Boolean)
                      .join(" ") || "Profile";
                  return (
                    <div
                      key={item._id}
                      className="flex flex-col gap-3 rounded-md bg-gray-50 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900">
                          {profileName}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {new Date(item.createdAt).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-gray-800">
                        {item._source}
                      </span>
                    </div>
                  );
                })
) : (
                <p className="text-sm text-gray-500">
                  No profile unlocks yet.
                </p>
              )}
            </div>
            {allUnlocks.length > 5 ? (
              <button
                type="button"
                onClick={() => setShowAllUnlocks(true)}
                className="mt-4 cursor-pointer text-sm font-bold text-[#d9043d] hover:underline"
              >
                More ({allUnlocks.length - 5} more)
              </button>
            ) : null}
          </section>
        </div>

        <section className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-bold text-gray-950">Recent Payments</h2>
          <div className="mt-5 overflow-x-auto">
            {paymentOrders.length ? (
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="border-b text-xs uppercase text-gray-500">
                  <tr>
                    <th className="py-3">Date</th>
                    <th>Purpose</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {paymentOrders.slice(0, 10).map((order) =>
                    (() => {
                      const breakup = getBillingBreakupFromOrder(order);
                      return (
                        <tr key={order._id}>
                          <td className="py-3">
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                            )}
                          </td>
                          <td>
                            {String(order.purpose || "").replaceAll("_", " ")}
                          </td>
                          <td>
                            <span className="font-bold">
                              {formatMoney(breakup.totalAmount, order.currency)}
                            </span>
                            <span className="block text-xs text-gray-500">
                              Includes {breakup.taxRate}% GST{" "}
                              {formatMoney(breakup.taxAmount, order.currency)}
                            </span>
                          </td>
                          <td className="font-semibold">{order.status}</td>
                          <td>
                            {order.status === "PAID" ? (
                              <button
                                type="button"
                                onClick={() => downloadReceipt(order)}
                                disabled={downloadingReceiptId === order._id}
                                className="cursor-pointer rounded-md border border-[#d9043d] px-3 py-1.5 text-xs font-bold text-[#d9043d] transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {downloadingReceiptId === order._id
                                  ? "Downloading..."
                                  : "Download"}
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })(),
                  )}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-gray-500">No payment orders yet.</p>
            )}
          </div>
        </section>
      </section>
            <PaymentConfirmationModal
        payment={pendingPayment}
        loading={confirmingPayment}
        onCancel={cancelPaymentConfirmation}
        onPurchase={confirmPayment}
      />

      {showAllUnlocks ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowAllUnlocks(false)}
              className="absolute right-4 top-4 cursor-pointer text-2xl leading-none text-gray-400 hover:text-gray-700"
              aria-label="Close"
            >
              ×
            </button>
            <h2 className="text-xl font-bold text-gray-950">
              All Profile Unlocks
            </h2>
            <div className="mt-5 space-y-3">
              {allUnlocks.map((item) => {
                const basic = item.targetProfileId?.basicInfo || {};
                const profileName =
                  [basic.firstName, basic.lastName]
                    .filter(Boolean)
                    .join(" ") || "Profile";
                return (
                  <div
                    key={item._id}
                    className="flex flex-col gap-3 rounded-md bg-gray-50 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">
                        {profileName}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(item.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-gray-800">
                      {item._source}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default MembershipPage;
