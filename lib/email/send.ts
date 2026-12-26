import "server-only";
import { requireEnv } from "../env";
import { STORE } from "../store-config";
import { createAdminClient } from "../supabase/admin";
import type { Order } from "../types";
import { adminOrderEmail, orderConfirmationEmail, shippingEmail, type Email } from "./templates";

export async function sendEmail(to: string, email: Email, options: { replyTo?: string; idempotencyKey?: string } = {}) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${requireEnv("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
      ...(options.idempotencyKey && { "Idempotency-Key": options.idempotencyKey }),
    },
    body: JSON.stringify({
      from: requireEnv("EMAIL_FROM"),
      to: [to],
      reply_to: options.replyTo ?? STORE.supportEmail,
      subject: email.subject.replace(/[\r\n]+/g, " "),
      html: email.html,
    }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Resend failed: ${response.status} ${await response.text()}`);
}

async function customerEmailFor(order: Order) {
  if (!order.user_id) return null;
  const { data, error } = await createAdminClient().auth.admin.getUserById(order.user_id);
  if (error) throw error;
  return data.user.email ?? null;
}

/** Never throws: a failed email must not fail the payment or status change. */
export async function sendOrderEmails(order: Order) {
  const customer = await customerEmailFor(order).catch((error) => {
    console.error(`[email] customer lookup failed for ${order.order_number}`, error);
    return null;
  });
  const results = await Promise.allSettled([
    customer && sendEmail(customer, orderConfirmationEmail(order), { idempotencyKey: `confirm-${order.id}` }),
    (async () =>
      sendEmail(requireEnv("ADMIN_EMAIL"), adminOrderEmail(order, customer), {
        idempotencyKey: `admin-${order.id}`,
      }))(),
  ]);
  for (const result of results) {
    if (result.status === "rejected") console.error(`[email] order ${order.order_number}`, result.reason);
  }
}

/** Never throws. Returns whether the email was sent. */
export async function sendShippingEmail(order: Order) {
  try {
    const customer = await customerEmailFor(order);
    if (!customer) return false;
    await sendEmail(customer, shippingEmail(order), { idempotencyKey: `shipped-${order.id}` });
    return true;
  } catch (error) {
    console.error(`[email] shipping ${order.order_number}`, error);
    return false;
  }
}
