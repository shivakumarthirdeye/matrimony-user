import {
  formatMoney,
  getBillingBreakupFromOrder,
} from "../paymentBreakup";

const PaymentConfirmationModal = ({
  payment,
  loading = false,
  onCancel,
  onPurchase,
}) => {
  if (!payment) return null;

  const order = payment.orderResult?.order || {};
  const breakup = getBillingBreakupFromOrder(order);
  const currency = order.currency || "INR";
  const title = payment.title || "Confirm Payment";
  const itemLabel = payment.itemLabel || "Payment amount";
  const upgradePricing = order.metadata?.upgradePricing;
  const showUpgradeCredit =
    upgradePricing?.isUpgrade && Number(upgradePricing.creditAmount || 0) > 0;

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-confirmation-title"
    >
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 text-left shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onCancel}
          className="absolute right-4 top-4 cursor-pointer text-2xl leading-none text-gray-400 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Close"
        >
          x
        </button>

        <p className="text-sm font-bold uppercase text-[#d9043d]">
          Payment Summary
        </p>
        <h2
          id="payment-confirmation-title"
          className="mt-2 pr-8 text-2xl font-bold text-gray-950"
        >
          {title}
        </h2>
        {payment.description ? (
          <p className="mt-2 text-sm leading-6 text-gray-600">
            {payment.description}
          </p>
        ) : null}

        <div className="mt-6 space-y-4 text-sm text-gray-800">
          {showUpgradeCredit ? (
            <>
              <div className="flex items-center justify-between gap-4">
                <span className="min-w-0 break-words font-semibold">Plan price</span>
                <span className="shrink-0 font-bold">
                  {formatMoney(upgradePricing.targetPlanPrice, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 text-green-700">
                <span className="min-w-0 break-words font-semibold">
                  {upgradePricing.currentPlanName || "Current plan"} credit
                </span>
                <span className="shrink-0 font-bold">
                  -{formatMoney(upgradePricing.creditAmount, currency)}
                </span>
              </div>
            </>
          ) : null}
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0 break-words font-semibold">{itemLabel}</span>
            <span className="shrink-0 font-bold">
              {formatMoney(breakup.taxableAmount, currency)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0 break-words font-semibold">CGST ({breakup.cgstRate}%)</span>
            <span className="shrink-0 font-bold">
              {formatMoney(breakup.cgstAmount, currency)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0 break-words font-semibold">SGST ({breakup.sgstRate}%)</span>
            <span className="shrink-0 font-bold">
              {formatMoney(breakup.sgstAmount, currency)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-md bg-rose-50 px-4 py-3">
            <span className="min-w-0 break-words font-bold">GST ({breakup.taxRate}%)</span>
            <span className="shrink-0 font-bold text-[#d9043d]">
              {formatMoney(breakup.taxAmount, currency)}
            </span>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0 break-words text-lg font-bold text-gray-950">Total payable</span>
              <span className="shrink-0 text-xl font-bold text-gray-950">
                {formatMoney(breakup.totalAmount, currency)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 cursor-pointer rounded-md border border-gray-300 bg-white px-4 text-sm font-bold text-gray-900 transition hover:border-[#d9043d] hover:text-[#d9043d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onPurchase}
            disabled={loading}
            className="h-12 cursor-pointer rounded-md bg-[#d9043d] px-4 text-sm font-bold text-white transition hover:bg-[#bd0035] disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {loading ? "Opening Razorpay..." : "Purchase"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentConfirmationModal;
