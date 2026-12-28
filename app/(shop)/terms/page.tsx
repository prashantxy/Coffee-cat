import type { Metadata } from "next";
import PolicyPage, { PolicyLink, Section } from "@/components/shop/PolicyPage";
import { COMPANY, MAX_QUANTITY_PER_ITEM, STORE } from "@/lib/store-config";

export const metadata: Metadata = { title: "Terms and conditions | Daily Nourish" };

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms and conditions"
      intro={`This site is run by ${COMPANY.name}, which makes and sells Daily Nourish under the Srivats brand. By using the site or placing an order, you agree to these terms.`}
    >
      <Section title="Your account">
        <p>You need an account to place an order. Give accurate details and keep your password private. You must be 18 or older to buy, or have a parent or guardian order for you.</p>
      </Section>
      <Section title="Prices and payment">
        <p>Prices are in Indian rupees. Checkout shows the full amount, including any delivery charge, before you pay. Prices can change, but not for an order you have already paid for.</p>
        <p>Payments are processed by Razorpay. We never see or store your card, UPI or bank login details.</p>
      </Section>
      <Section title="Orders">
        <p>Your order is confirmed once we receive your payment and email you a confirmation. You can buy up to {MAX_QUANTITY_PER_ITEM} jars of each size in one order.</p>
        <p>If we cannot fulfil a paid order, for example because it is out of stock or was wrongly priced, we will tell you and refund you in full.</p>
      </Section>
      <Section title="Coupons">
        <p>Coupons may have a minimum order, an end date or a limit on uses. They cannot be exchanged for cash.</p>
      </Section>
      <Section title="Delivery, cancellations and refunds">
        <p>See <PolicyLink href="/shipping">shipping</PolicyLink> and <PolicyLink href="/refunds">refunds and cancellations</PolicyLink>. Both are part of these terms.</p>
      </Section>
      <Section title="Product and health information">
        <p>Daily Nourish contains oats, almonds, cashew nuts, pistachios and sesame seeds. Read the ingredients on the jar before eating, especially if you have an allergy.</p>
        <p>It is a food, not a medicine. Nothing on this site is medical advice. If you are pregnant, have a health condition or are buying for a young child, ask a doctor first. Images are for illustration only.</p>
        <p>FSSAI Reg. No. {STORE.fssai}.</p>
      </Section>
      <Section title="Using this site">
        <p>The text, images, logo and design belong to us or our licensors. Please do not copy them for commercial use. Do not misuse the site, for example by trying to break its security or placing fake orders.</p>
      </Section>
      <Section title="Our responsibility">
        <p>As far as the law allows, our responsibility for an order is limited to the amount you paid for it. Nothing here limits rights that the law does not let us limit, including your rights as a consumer.</p>
      </Section>
      <Section title="Law and disputes">
        <p>Please contact us first, as most problems can be solved quickly. These terms follow the laws of India, and the courts in Agra, Uttar Pradesh, have jurisdiction, subject to your rights under consumer law.</p>
      </Section>
      <Section title="Changes">
        <p>We may update these terms. The version on this page when you order applies to that order.</p>
      </Section>
    </PolicyPage>
  );
}
