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
