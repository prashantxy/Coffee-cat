import { handle, HttpError, readBody } from "@/lib/http";
import { completePayment } from "@/lib/orders";
import { isValidWebhookSignature } from "@/lib/razorpay";
import { createAdminClient } from "@/lib/supabase/admin";

type Payment = { id: string; order_id: string | null; amount: number; amount_refunded: number };
type WebhookEvent = { event: string; payload: { payment?: { entity: Payment } } };

/** A database failure returns 500 on purpose, so that Razorpay retries the event. */
export async function POST(request: Request) {
  return handle("payment/webhook", async () => {
    const rawBody = await readBody(request, 256 * 1024);
    if (!isValidWebhookSignature(rawBody, request.headers.get("x-razorpay-signature") ?? "")) {
      throw new HttpError(400, "Invalid signature.");
    }

    const { event, payload } = JSON.parse(rawBody) as WebhookEvent;
    const payment = payload.payment?.entity;
    if (!payment?.order_id) return Response.json({ received: true });

    if (event === "payment.captured") {
      const order = await completePayment(payment.order_id, payment.id);
      if (!order) console.error(`[payment/webhook] no order for ${payment.order_id}, payment ${payment.id}`);
    } else if (event === "payment.failed") {
      // Only from pending: a late failure must not undo a successful retry.
      const { error } = await createAdminClient()
        .from("orders")
        .update({ payment_status: "failed", payment_id: payment.id })
        .eq("razorpay_order_id", payment.order_id)
        .eq("payment_status", "pending");
      if (error) throw error;
    } else if (event === "refund.processed" && payment.amount_refunded >= payment.amount) {
      // Full refunds only. Stock is not returned automatically: this is food.
      const { error } = await createAdminClient()
        .from("orders")
        .update({ payment_status: "refunded" })
        .eq("razorpay_order_id", payment.order_id)
        .eq("payment_id", payment.id);
      if (error) throw error;
    }
    return Response.json({ received: true });
  });
}
