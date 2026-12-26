import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { escapeHtml, orderConfirmationEmail } from "../lib/email/templates.ts";
import { calculateTotals, evaluateCoupon, type CouponContext } from "../lib/pricing.ts";
import { isValidPaymentSignature, isValidWebhookSignature } from "../lib/razorpay.ts";
import { safeRedirect } from "../lib/redirect.ts";
import type { Coupon, Order, OrderItem } from "../lib/types.ts";
import { adminOrderUpdateSchema, createOrderSchema } from "../lib/validators.ts";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const item = (product_id: string, price: number, quantity: number): OrderItem => ({
  product_id, product_name: "Jar", price, quantity, image_url: null,
});
const coupon = (overrides: Partial<Coupon> = {}): Coupon => ({
  id: "c", code: "SAVE5", discount_type: "percentage", discount_value: 5, min_order_value: 0,
  max_discount: null, usage_limit: null, used_count: 0, per_user_limit: null,
  applies_to_product_ids: null, first_order_only: false, is_active: true, expires_at: null, ...overrides,
});
const ctx = (overrides: Partial<CouponContext> = {}): CouponContext => ({
  userId: "u", userRedemptions: 0, userPaidOrders: 0, ...overrides,
});
const cart = [item(A, 499, 2)];

test("coupon discounts", () => {
  const discount = (c: Coupon, items = cart) => {
    const result = evaluateCoupon(c, items, ctx());
    assert.ok(result.valid);
    return result.discount;
  };
  assert.equal(discount(coupon()), 49); // 5% of 998, rounded down
  assert.equal(discount(coupon({ max_discount: 20 })), 20);
  assert.equal(discount(coupon({ discount_type: "fixed", discount_value: 100 })), 100);
  assert.equal(discount(coupon({ discount_type: "fixed", discount_value: 5000 })), 998);
  assert.equal(
    discount(coupon({ discount_value: 10, applies_to_product_ids: [B] }), [item(A, 500, 1), item(B, 200, 1)]),
    20,
  );
});

test("coupon rejections say why", () => {
  const cases: [Coupon | null, Partial<CouponContext>, RegExp][] = [
    [null, {}, /not valid/],
    [coupon({ is_active: false }), {}, /not valid/],
    [coupon({ expires_at: "2020-01-01T00:00:00Z" }), {}, /expired/],
    [coupon({ usage_limit: 3, used_count: 3 }), {}, /limit/],
    [coupon({ min_order_value: 2000 }), {}, /minimum/],
    [coupon({ applies_to_product_ids: [B] }), {}, /does not apply/],
    [coupon({ per_user_limit: 1 }), { userRedemptions: 1 }, /already used/],
    [coupon({ first_order_only: true }), { userPaidOrders: 1 }, /first order/],
    [coupon({ first_order_only: true }), { userId: null }, /log in/],
  ];
  for (const [c, overrides, message] of cases) {
    const result = evaluateCoupon(c, cart, ctx(overrides));
    assert.ok(!result.valid);
    assert.match(result.message, message);
  }
});

test("total never drops below ₹1", () => {
  const totals = calculateTotals(cart, 998);
  assert.equal(totals.total, 1);
  assert.equal(totals.subtotal - totals.discount + totals.shipping, totals.total);
});

test("create-order input validation", () => {
  const address = {
    full_name: "Asha", phone: "9876543210", address_line1: "1 MG Road", city: "Agra", state: "UP", pincode: "282007",
  };
  const parse = (addressPatch = {}, quantity: unknown = 1) =>
    createOrderSchema.safeParse({
      items: [{ product_id: A, quantity, price: 1 }], shipping_address: { ...address, ...addressPatch }, total: 1,
    });
  const good = parse();
  assert.ok(good.success);
  assert.deepEqual(good.data.items, [{ product_id: A, quantity: 1 }]); // client price is dropped
  assert.ok(!("total" in good.data));
  for (const phone of ["1234567890", "98765", "+919876543210", ""]) assert.ok(!parse({ phone }).success, phone);
  for (const pincode of ["28200", "2820071", "abcdef"]) assert.ok(!parse({ pincode }).success, pincode);
  for (const quantity of [0, -1, 1.5, 11, "1"]) assert.ok(!parse({}, quantity).success, String(quantity));
  assert.ok(!parse({ city: "  " }).success);
  for (const full_name of ["A\u0000B", "A\ud800B"]) assert.ok(!parse({ full_name }).success);
  assert.ok(parse({ full_name: "आशा 🌿" }).success);
});

test("tracking links must be https", () => {
  const parse = (tracking_url: string) =>
    adminOrderUpdateSchema.safeParse({ status: "shipped", tracking_number: "1", courier: "DTDC", tracking_url }).success;
  assert.ok(parse("https://example.com/t/1"));
  assert.ok(!parse("javascript:alert(1)"));
});

test("signatures", () => {
  process.env.RAZORPAY_KEY_SECRET = "key";
  process.env.RAZORPAY_WEBHOOK_SECRET = "hook";
  const sign = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("hex");
  assert.ok(isValidPaymentSignature("order_1", "pay_1", sign("order_1|pay_1", "key")));
  assert.ok(!isValidPaymentSignature("order_1", "pay_2", sign("order_1|pay_1", "key")));
  assert.ok(!isValidPaymentSignature("order_1", "pay_1", ""));
  assert.ok(isValidWebhookSignature("{}", sign("{}", "hook")));
  assert.ok(!isValidWebhookSignature("{}", sign("{}", "key")));
});

test("emails escape customer input", () => {
  assert.equal(escapeHtml(`<a href="x">'&`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
  const { html } = orderConfirmationEmail({
    order_number: "DN-1", items: cart, subtotal: 998, discount: 0, shipping: 0, total: 998, coupon_code: null,
    shipping_address: { full_name: "<script>", phone: "9", address_line1: "<img>", city: "c", state: "s", pincode: "1" },
  } as Order);
  assert.ok(!html.includes("<script>") && !html.includes("<img>"));
});

test("redirects stay on this site", () => {
  const to = (next: string | null) => safeRedirect(next, "https://shop.test/auth/callback").href;
  assert.equal(to("/orders?id=1"), "https://shop.test/orders?id=1");
  for (const next of [null, "https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert(1)"]) {
    assert.equal(to(next), "https://shop.test/", String(next));
  }
});
