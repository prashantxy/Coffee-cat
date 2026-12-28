/** Business settings shared by the server and the browser. */

export const STORE = {
  name: "Daily Nourish by Srivats",
  supportEmail: "care.vdn@gmail.com",
  supportPhone: "056240 21587",
  fssai: "22726578000403",
};

export const COMPANY = {
  name: "Vatsalya Super Foods Private Limited",
  address: "Flat No. 104, 1st Floor, Shivam Elegant Apartment, Avas Vikas Colony, Sadar, Agra 282007, Uttar Pradesh, India",
};

/** Promises made to customers on the policy pages. Change `updated` whenever a policy changes. */
export const POLICY = {
  updated: "29 December 2026",
  /** To report a damaged, wrong or missing item after delivery. */
  reportHours: 48,
  /** Working days, from payment to handing over to the courier. */
  dispatchDays: "2",
  /** Working days with the courier. */
  deliveryDays: "5 to 7",
  /** Working days for an approved refund to arrive. */
  refundDays: "5 to 7",
};

/** Shown only when products cannot be loaded. Keep in step with /admin/products, which sets what customers pay. */
export const LIST_PRICES = [
  { size: "250g", price: 349 },
  { size: "500g", price: 559 },
];

// PLACEHOLDER: free shipping until the real charge is decided.
export const SHIPPING_FEE: number = 0;
/** Orders with a subtotal at or above this ship free. null = never free. */
export const FREE_SHIPPING_ABOVE: number | null = null;

export const MAX_QUANTITY_PER_ITEM = 10;
