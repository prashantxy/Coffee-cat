import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { requireEnv } from "./env.ts";

function signatureMatches(payload: string, signature: string, secret: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export const isValidPaymentSignature = (orderId: string, paymentId: string, signature: string) =>
  signatureMatches(`${orderId}|${paymentId}`, signature, requireEnv("RAZORPAY_KEY_SECRET"));

export const isValidWebhookSignature = (rawBody: string, signature: string) =>
  signatureMatches(rawBody, signature, requireEnv("RAZORPAY_WEBHOOK_SECRET"));

export async function createRazorpayOrder(totalRupees: number, receipt: string) {
  const credentials = `${requireEnv("RAZORPAY_KEY_ID")}:${requireEnv("RAZORPAY_KEY_SECRET")}`;
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(credentials).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount: totalRupees * 100, currency: "INR", receipt }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`Razorpay order failed: ${response.status} ${await response.text()}`);
  }
  return (await response.json()) as { id: string; amount: number };
}
