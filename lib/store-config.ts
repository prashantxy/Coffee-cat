/** Business settings shared by the server and the browser. */

export const STORE = {
  name: "Daily Nourish by Srivats",
  supportEmail: "care.vdn@gmail.com",
  supportPhone: "056240 21587",
  fssai: "22726578000403",
};

// PLACEHOLDER: free shipping until the real charge is decided.
export const SHIPPING_FEE: number = 0;
/** Orders with a subtotal at or above this ship free. null = never free. */
export const FREE_SHIPPING_ABOVE: number | null = null;

export const MAX_QUANTITY_PER_ITEM = 10;
