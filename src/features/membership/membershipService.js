import axiosInstance, { apiRequest } from "../../lib/axiosInstance";

const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
const RAZORPAY_LOGO_URL =
  "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/app_icon_round.png";
const USER_PAYMENT_STATUS_QUERY = "PAID,FAILED";
const USER_PAYMENT_STATUSES = new Set(USER_PAYMENT_STATUS_QUERY.split(","));

export const getMembershipPlans = () => apiRequest({ url: "/membership/plans" });

export const getMembershipBenefitCatalog = () =>
  apiRequest({ url: "/membership/benefits" });

export const getActiveMembership = async () => {
  const response = await axiosInstance.get("/membership/me/active");
  const payload = response.data;

  if (payload?.success === false) {
    const error = new Error(payload.message || "Unable to load active membership");
    error.status = response.status;
    error.data = payload;
    throw error;
  }

  return payload?.data || null;
};

export const getAccessSummary = () =>
  apiRequest({ url: "/membership/me/access" });

export const getMembershipHistory = () =>
  apiRequest({ url: "/membership/me/history" });

export const getMembershipProfileGrants = () =>
  apiRequest({ url: "/membership/me/profile-grants" });

export const getPaymentOrders = async () => {
  const result = await apiRequest({
    url: `/payments/me/orders?limit=20&status=${USER_PAYMENT_STATUS_QUERY}`,
  });

  return {
    ...result,
    items: (result?.items || []).filter((order) =>
      USER_PAYMENT_STATUSES.has(order.status)
    ),
  };
};

export const getPaymentTransactions = () =>
  apiRequest({ url: "/payments/me/transactions?limit=20" });

const getFilenameFromDisposition = (contentDisposition, fallback) => {
  const match = /filename\*?=(?:UTF-8''|")?([^";]+)/i.exec(contentDisposition || "");
  return match ? decodeURIComponent(match[1].replaceAll('"', "")) : fallback;
};

export const downloadPaymentReceipt = async (orderId) => {
  const response = await axiosInstance.get(
    `/payments/me/orders/${encodeURIComponent(orderId)}/receipt`,
    { responseType: "blob" },
  );
  const filename = getFilenameFromDisposition(
    response.headers["content-disposition"],
    `receipt-${orderId}.pdf`,
  );
  const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const getProfileAccess = (profileId) =>
  apiRequest({ url: `/membership/access/profiles/${encodeURIComponent(profileId)}` });

export const revealProfileContact = (profileId) =>
  apiRequest({
    url: `/membership/access/profiles/${encodeURIComponent(profileId)}/contact/reveal`,
    method: "POST",
  });

// Fired after a contact is viewed (unlocked), from wherever it happened, so
// every card for that person turns to the green "Profile Viewed".
export const CONTACT_VIEWED_EVENT = "sk:contact-viewed";

export const unlockProfileWithMembership = async (profileId) => {
  const result = await apiRequest({
    url: `/membership/access/profiles/${encodeURIComponent(profileId)}/unlock-membership`,
    method: "POST",
  });
  try {
    window.dispatchEvent(new CustomEvent(CONTACT_VIEWED_EVENT, { detail: { profileId: String(profileId) } }));
  } catch {
    // Only affects the button colour; the unlock itself already succeeded.
  }
  return result;
};

export const createMembershipOrder = (planId) =>
  apiRequest({
    url: "/membership/orders/membership",
    method: "POST",
    body: { planId },
  });

export const verifyMembershipPayment = ({
  gatewayOrderId,
  gatewayPaymentId,
  gatewaySignature,
}) =>
  apiRequest({
    url: "/membership/payments/verify",
    method: "POST",
    body: {
      gatewayOrderId,
      gatewayPaymentId,
      gatewaySignature,
    },
  });

export const recordPaymentFailure = ({ gatewayOrderId, gatewayPaymentId, error }) =>
  apiRequest({
    url: "/membership/payments/failure",
    method: "POST",
    body: {
      gatewayOrderId,
      gatewayPaymentId,
      error,
    },
  });

export const loadRazorpayCheckout = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }

    const existingScript = document.querySelector(
      `script[src="${RAZORPAY_SCRIPT_URL}"]`,
    );

    const scriptLoadError = () => {
      const error = new Error(
        "Unable to load payment checkout. Please check your internet connection and try again.",
      );
      error.isNetworkError = true;
      return error;
    };

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.Razorpay), {
        once: true,
      });
      existingScript.addEventListener(
        "error",
        () => reject(scriptLoadError()),
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(scriptLoadError());
    document.body.appendChild(script);
  });

const getFailureMetadata = (response = {}) =>
  response?.error?.metadata || response?.metadata || {};

const buildFailurePayload = (response = {}) => {
  const error = response?.error || response;
  return {
    code: error?.code,
    description: error?.description || error?.message,
    source: error?.source,
    step: error?.step,
    reason: error?.reason,
    metadata: error?.metadata || response?.metadata,
  };
};

const recordCheckoutPaymentFailure = async ({ order, response }) => {
  const metadata = getFailureMetadata(response);
  const gatewayOrderId =
    metadata.order_id || metadata.razorpay_order_id || order.gatewayOrderId;
  const gatewayPaymentId =
    metadata.payment_id || metadata.razorpay_payment_id;

  if (!gatewayOrderId || !gatewayPaymentId) return;

  try {
    await recordPaymentFailure({
      gatewayOrderId,
      gatewayPaymentId,
      error: buildFailurePayload(response),
    });
  } catch (error) {
    console.warn("Unable to record failed payment attempt", error);
  }
};

export const openRazorpayCheckout = async ({
  orderResult,
  description,
  prefill,
  paymentMethod,
}) => {
  const Razorpay = await loadRazorpayCheckout();
  const order = orderResult?.order || {};
  const rawGatewayOrder = order?.metadata?.rawGatewayOrder || {};
  const amount = rawGatewayOrder.amount || Math.round(Number(order.amount || 0) * 100);
  const paymentInstruments = {
    upi: [{ method: "upi" }],
    debit_card: [{ method: "card", types: ["debit"] }],
    credit_card: [{ method: "card", types: ["credit"] }],
    netbanking: [{ method: "netbanking" }],
  };
  const selectedInstruments = paymentInstruments[paymentMethod];
  const paymentDisplayConfig = selectedInstruments
    ? {
        display: {
          blocks: {
            selected: {
              name: "Preferred payment method",
              instruments: selectedInstruments,
            },
          },
          sequence: ["block.selected"],
          preferences: {
            show_default_blocks: true,
          },
        },
      }
    : undefined;

  return new Promise((resolve, reject) => {
    let settled = false;

    const rejectOnce = (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    };

    const checkout = new Razorpay({
      key: orderResult?.keyId,
      amount,
      currency: rawGatewayOrder.currency || order.currency || "INR",
      name: "Shubha Kalyana",
      image: RAZORPAY_LOGO_URL,
      description: order.taxRate
        ? `${description} incl. ${order.taxRate}% GST`
        : description,
      order_id: order.gatewayOrderId,
      // Payer's name/email/phone from the server, so the Razorpay dashboard
      // shows the real customer instead of a placeholder.
      prefill: prefill || orderResult?.prefill,
      notes: {
        orderId: order._id,
        purpose: order.purpose,
      },
      config: paymentDisplayConfig,
      theme: {
        color: "#d9043d",
      },
      handler: async (response) => {
        if (settled) return;
        settled = true;

        try {
          const result = await verifyMembershipPayment({
            gatewayOrderId: response.razorpay_order_id,
            gatewayPaymentId: response.razorpay_payment_id,
            gatewaySignature: response.razorpay_signature,
          });
          resolve(result);
        } catch (error) {
          // Razorpay already reported success by the time this handler runs
          // -- if OUR verification call then fails purely due to a network
          // problem (not a real rejection from the backend), the payment
          // itself likely still went through. Flag this so the UI doesn't
          // tell the user their payment failed and invite a risky retry.
          if (error?.isNetworkError) {
            error.paymentMayHaveSucceeded = true;
          }
          reject(error);
        }
      },
      modal: {
        ondismiss: () => rejectOnce(new Error("Payment was cancelled.")),
      },
    });

    checkout.on("payment.failed", async (response) => {
      if (settled) return;
      settled = true;

      await recordCheckoutPaymentFailure({ order, response });
      reject(new Error(response?.error?.description || "Payment failed."));
    });

    checkout.open();
  });
};
