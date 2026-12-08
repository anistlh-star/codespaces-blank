// Shared server-side checkout pricing rules.
export const SHIPPING_FREE_THRESHOLD = 100;
export const STANDARD_SHIPPING_AMOUNT = 8.99;

export const roundMoney = (amount) =>
  Math.round((Number(amount || 0) + Number.EPSILON) * 100) / 100;

export const calculateShipping = (subtotal) =>
  roundMoney(Number(subtotal) > SHIPPING_FREE_THRESHOLD ? 0 : STANDARD_SHIPPING_AMOUNT);
