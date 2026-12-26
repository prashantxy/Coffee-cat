import { handle, HttpError, parseBody } from "@/lib/http";
import { completePayment } from "@/lib/orders";
import { isValidPaymentSignature } from "@/lib/razorpay";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyPaymentSchema } from "@/lib/validators";

/**
 * No session check: a valid signature already proves the payment, and a session
 * that expired during checkout must not leave a paid order unconfirmed.
 */
export async function POST(request: Request) {
  return handle("payment/verify", async () => {
    const input = await parseBody(request, verifyPaymentSchema);
    if (!isValidPaymentSignature(input.razorpay_order_id, input.razorpay_payment_id, input.razorpay_signature)) {
      throw new HttpError(400, "Payment could not be verified.");
    }

    const { data, error } = await createAdminClient()
      .from("orders")
      .select("id")
      .eq("id", input.order_id)
      .eq("razorpay_order_id", input.razorpay_order_id)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new HttpError(400, "Payment does not match this order.");

    const order = await completePayment(input.razorpay_order_id, input.razorpay_payment_id);
    if (!order) throw new Error(`Order ${input.order_id} disappeared during verification`);

    const { id, order_number, status, payment_status, items, subtotal, discount, shipping, total } = order;
    return Response.json({
      success: true,
      order: { id, order_number, status, payment_status, items, subtotal, discount, shipping, total },
    });
  });
}
