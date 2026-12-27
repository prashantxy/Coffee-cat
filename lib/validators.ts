import { z } from "zod";
import { MAX_QUANTITY_PER_ITEM } from "./store-config.ts";

/** Control characters and broken Unicode, which Postgres refuses to store. Tabs and newlines are fine. */
const isCleanText = (value: string) => !/[\p{Cc}\p{Cs}]/u.test(value.replace(/[\t\r\n]/g, ""));

const text = (label: string, max: number) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} is too long.`)
    .refine(isCleanText, `${label} contains invalid characters.`);

export const itemsSchema = z
  .array(
    z.object({
      product_id: z.uuid("Invalid product."),
      quantity: z
        .number({ error: "Invalid quantity." })
        .int("Invalid quantity.")
        .min(1, "Quantity must be at least 1.")
        .max(MAX_QUANTITY_PER_ITEM, `You can order up to ${MAX_QUANTITY_PER_ITEM} of each item.`),
    }),
    { error: "Your cart is empty." },
  )
  .min(1, "Your cart is empty.")
  .max(20, "Too many items.")
  .refine((items) => new Set(items.map((i) => i.product_id)).size === items.length, "Duplicate items in cart.");

export const addressSchema = z.object({
  full_name: text("Full name", 100),
  phone: z
    .string({ error: "Phone number is required." })
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit Indian mobile number."),
  address_line1: text("Address", 200),
  address_line2: z
    .string()
    .trim()
    .max(200, "Address is too long.")
    .refine(isCleanText, "Address contains invalid characters.")
    .optional(),
  city: text("City", 100),
  state: text("State", 100),
  pincode: z.string({ error: "Pincode is required." }).trim().regex(/^\d{6}$/, "Enter a valid 6 digit pincode."),
});

const couponCode = z
  .string({ error: "Enter a coupon code." })
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9_-]{0,40}$/, "This coupon code is not valid.");

export const couponRequestSchema = z.object({
  code: couponCode.min(1, "Enter a coupon code."),
  items: itemsSchema,
});

export const createOrderSchema = z.object({
  items: itemsSchema,
  shipping_address: addressSchema,
  coupon_code: couponCode.nullish(),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: text("razorpay_order_id", 100),
  razorpay_payment_id: text("razorpay_payment_id", 100),
  razorpay_signature: text("razorpay_signature", 200),
  order_id: z.uuid("Invalid order."),
});

export const contactSchema = z.object({
  name: text("Name", 100),
  email: z.email("Enter a valid email address.").max(254),
  message: text("Message", 5000),
});

export const adminOrderUpdateSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("shipped"),
    tracking_number: text("Tracking number", 100),
    courier: text("Courier", 100),
    tracking_url: z.url({ protocol: /^https$/, error: "Tracking link must be an https URL." }).max(500).optional(),
  }),
  z.object({ status: z.literal("delivered") }),
  z.object({ status: z.literal("cancelled") }),
]);

const wholeNumber = (label: string, min: number) =>
  z.number({ error: `${label} must be a number.` }).int(`${label} must be a whole number.`).min(min, `${label} must be at least ${min}.`).max(1_000_000, `${label} is too large.`);

export const adminProductUpdateSchema = z.object({
  price: wholeNumber("Price", 1),
  mrp: wholeNumber("MRP", 0).nullable(),
  // Sent only when the admin changed the stock, with the number they changed it from.
  stock_quantity: wholeNumber("Stock", 0).optional(),
  stock_was: wholeNumber("Stock", 0).optional(),
  is_active: z.boolean(),
}).refine((p) => (p.stock_quantity === undefined) === (p.stock_was === undefined), "Reload the page and try again.");

export const adminCouponSchema = z
  .object({
    code: couponCode.min(1, "Enter a coupon code."),
    discount_type: z.enum(["percentage", "fixed"]),
    discount_value: wholeNumber("Discount", 1),
    min_order_value: wholeNumber("Minimum order", 0),
    max_discount: wholeNumber("Maximum discount", 1).nullable(),
    usage_limit: wholeNumber("Total uses", 1).nullable(),
    per_user_limit: wholeNumber("Uses per customer", 1).nullable(),
    first_order_only: z.boolean(),
    expires_at: z.iso.datetime({ offset: true, error: "Invalid date." }).nullable(),
  })
  .refine((c) => c.discount_type === "fixed" || c.discount_value <= 100, "A percentage cannot be more than 100.");

export const adminCouponUpdateSchema = z.object({ is_active: z.boolean() });

const email = z.string({ error: "Email is required." }).trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address."));
// 72 bytes is the most that bcrypt, which Supabase uses, takes into account.
const newPassword = z
  .string({ error: "Password is required." })
  .min(8, "Use at least 8 characters.")
  .refine((value) => Buffer.byteLength(value) <= 72, "That password is too long.");

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Password is required." }).min(1, "Password is required.").max(200),
});
export const signupSchema = z.object({
  full_name: text("Full name", 100),
  email,
  password: newPassword,
  next: z.string().max(500).optional(),
});
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ password: newPassword });
