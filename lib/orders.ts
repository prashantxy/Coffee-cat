import "server-only";
import { sendOrderEmails } from "./email/send";
import { createAdminClient } from "./supabase/admin";
import type { Order } from "./types";

/**
 * Marks an order paid. Safe to call repeatedly, and from verify and the webhook
 * at once: the database lets only the first call change stock and send emails.
 * Call only after a signature check. Returns null if the order is unknown.
 */
export async function completePayment(razorpayOrderId: string, paymentId: string): Promise<Order | null> {
  const { data, error } = await createAdminClient().rpc("complete_order_payment", {
    p_razorpay_order_id: razorpayOrderId,
    p_payment_id: paymentId,
  });
  if (error) throw error;
  if (!data) return null;

  const { newly_paid, order } = data as { newly_paid: boolean; order: Order };
  if (newly_paid) await sendOrderEmails(order);
  return order;
}
