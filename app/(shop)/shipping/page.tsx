import type { Metadata } from "next";
import PolicyPage, { PolicyLink, Section } from "@/components/shop/PolicyPage";
import { rupees } from "@/lib/format";
import { FREE_SHIPPING_ABOVE, POLICY, SHIPPING_FEE } from "@/lib/store-config";

export const metadata: Metadata = { title: "Shipping | Daily Nourish" };

export default function ShippingPage() {
  return (
    <PolicyPage title="Shipping" intro="We pack every order in Agra, Uttar Pradesh, and deliver across India.">
      <Section title="Where we deliver">
        <p>We deliver to addresses in India only. If our courier does not serve your pincode, we will contact you and refund you in full.</p>
      </Section>
      <Section title="Delivery charge">
        {SHIPPING_FEE === 0 ? (
          <p>Delivery is free on all orders.</p>
        ) : (
          <p>
            Delivery costs {rupees(SHIPPING_FEE)} per order.
            {FREE_SHIPPING_ABOVE !== null && ` It is free on orders of ${rupees(FREE_SHIPPING_ABOVE)} or more.`}
          </p>
        )}
        <p>Checkout shows the full amount before you pay.</p>
      </Section>
      <Section title="Delivery time">
        <p>We ship within {POLICY.dispatchDays} working days of your payment. Delivery then usually takes {POLICY.deliveryDays} working days, depending on your pincode.</p>
        <p>Weather, public holidays and courier delays can add time. These are estimates, not guaranteed dates.</p>
      </Section>
      <Section title="Tracking your order">
        <p>When your order ships, we email you the courier name and tracking number. You can also see them in <PolicyLink href="/account">your account</PolicyLink>.</p>
      </Section>
      <Section title="Your address">
        <p>Please check your address and phone number before you pay. To correct a mistake, contact us before the order ships.</p>
      </Section>
      <Section title="Damaged or missing parcels">
        <p>Tell us within {POLICY.reportHours} hours of delivery. See <PolicyLink href="/refunds">refunds and cancellations</PolicyLink> for what happens next.</p>
      </Section>
    </PolicyPage>
  );
}
