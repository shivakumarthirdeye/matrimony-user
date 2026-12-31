export const GST_RATE = 18;
export const CGST_RATE = GST_RATE / 2;
export const SGST_RATE = GST_RATE / 2;

const roundMoney = (value) => Math.round(Number(value || 0) * 100) / 100;

export const formatMoney = (amount, currency = "INR") => {
  const value = Number(amount || 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const getBillingBreakupFromAmount = (amount) => {
  const taxableAmount = roundMoney(amount);
  const taxAmount = roundMoney((taxableAmount * GST_RATE) / 100);
  const cgstAmount = roundMoney((taxableAmount * CGST_RATE) / 100);
  const sgstAmount = roundMoney(taxAmount - cgstAmount);

  return {
    taxableAmount,
    taxAmount,
    taxRate: GST_RATE,
    cgstAmount,
    cgstRate: CGST_RATE,
    sgstAmount,
    sgstRate: SGST_RATE,
    totalAmount: roundMoney(taxableAmount + taxAmount),
  };
};

export const getBillingBreakupFromOrder = (order = {}) => {
  const metadataBreakup = order.metadata?.billingBreakup || {};
  const taxableAmount = roundMoney(
    order.taxableAmount ?? metadataBreakup.taxableAmount ?? order.amount,
  );
  const totalAmount = roundMoney(
    order.amount ?? metadataBreakup.totalAmount ?? taxableAmount,
  );
  const taxAmount = roundMoney(
    order.taxAmount ?? metadataBreakup.taxAmount ?? totalAmount - taxableAmount,
  );
  const taxRate = Number(order.taxRate ?? metadataBreakup.taxRate ?? GST_RATE);
  const cgstRate = Number(metadataBreakup.cgstRate ?? taxRate / 2);
  const sgstRate = Number(metadataBreakup.sgstRate ?? taxRate / 2);
  const cgstAmount = roundMoney(metadataBreakup.cgstAmount ?? taxAmount / 2);
  const sgstAmount = roundMoney(metadataBreakup.sgstAmount ?? taxAmount - cgstAmount);

  return {
    taxableAmount,
    taxAmount,
    taxRate,
    cgstAmount,
    cgstRate,
    sgstAmount,
    sgstRate,
    totalAmount,
  };
};
