import type { Metadata } from "next";
import PolicyPage, { EmailLink, List, Section } from "@/components/shop/PolicyPage";
import { POLICY } from "@/lib/store-config";

export const metadata: Metadata = { title: "Refunds and cancellations | Daily Nourish" };

export default function RefundsPage() {
  return (
    <PolicyPage title="Refunds and cancellations" intro="If something is wrong with your order, tell us and we will replace it or refund you.">
      <Section title="Cancelling an order">
        <p>You can cancel for a full refund any time before your order ships. Email <EmailLink /> or call us with your order number.</p>
        <p>Once an order has shipped, it can no longer be cancelled.</p>
      </Section>
      <Section title="When we replace or refund">
        <p>Contact us within {POLICY.reportHours} hours of delivery if:</p>
        <List items={["the jar arrived damaged, leaking or with a broken seal", "you received the wrong item or size", "something is missing from your order", "the product was spoiled or past its best before date when it arrived"]} />
        <p>Send your order number and clear photos of the jar and the packaging. If we confirm the problem, you choose a replacement or a full refund, at no extra cost to you.</p>
      </Section>
      <Section title="What we cannot take back">
        <p>Daily Nourish is a food product. For safety, we do not accept returns because of a change of mind or taste, whether or not the jar has been opened. This does not affect the cases listed above, or any rights you have under Indian consumer law.</p>
      </Section>
      <Section title="If your order does not arrive">
        <p>If a parcel is lost or returned to us before it reaches you, we will send it again or refund you in full.</p>
      </Section>
      <Section title="How refunds are paid">
        <p>We send approved refunds to the payment method you used, through Razorpay. They usually reach you within {POLICY.refundDays} working days of approval, depending on your bank.</p>
      </Section>
    </PolicyPage>
  );
}
