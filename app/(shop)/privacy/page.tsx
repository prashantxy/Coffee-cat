import type { Metadata } from "next";
import PolicyPage, { EmailLink, List, Section } from "@/components/shop/PolicyPage";
import { COMPANY } from "@/lib/store-config";

export const metadata: Metadata = { title: "Privacy policy | Daily Nourish" };

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy policy" intro={`This explains what personal information ${COMPANY.name} collects on this site, why, and what you can ask us to do with it.`}>
      <Section title="What we collect">
        <List items={[
          <><strong>Account:</strong> your name, email address and password. The password is stored only in scrambled (hashed) form.</>,
          <><strong>Orders:</strong> what you bought, your delivery name, address and mobile number, and the payment status and reference.</>,
          <><strong>Messages:</strong> your name, email address and what you write in the contact form.</>,
          <><strong>Technical data:</strong> your IP address and basic request details, used to keep the site secure and limit abuse.</>,
        ]} />
        <p>Razorpay collects your payment details directly. We do not receive or store card numbers, UPI PINs or bank passwords.</p>
      </Section>
      <Section title="Why we use it">
        <List items={["to take, deliver and support your orders", "to run your account and send order and password emails", "to answer your messages", "to prevent fraud and abuse", "to keep the tax and business records the law requires"]} />
        <p>We do not sell your information.</p>
      </Section>
      <Section title="Who we share it with">
        <p>We share only what each service needs to do its job:</p>
        <List items={[
          <><strong>Razorpay</strong> for payments and refunds</>,
          <><strong>Courier companies</strong> for delivery</>,
          <><strong>Supabase</strong> for accounts and the order database</>,
          <><strong>Resend</strong> for sending emails</>,
          <><strong>Vercel</strong> for hosting this site</>,
        ]} />
        <p>Some of these companies may process data outside India. We may also share information when the law requires it.</p>
      </Section>
      <Section title="Cookies and browser storage">
        <p>We use cookies that keep you logged in, and your browser&apos;s storage to remember your cart. This site has no advertising or analytics cookies. Razorpay may set its own cookies when you pay.</p>
      </Section>
      <Section title="How long we keep it">
        <p>We keep account details while your account is open. We keep order records for as long as tax and accounting law requires, even if you close your account.</p>
      </Section>
      <Section title="Your choices">
        <p>Email <EmailLink /> to see, correct or delete your information, to withdraw your consent, or to make a complaint. We may need to confirm it is you, and we may have to keep some records by law. If you are not satisfied with our answer, you can complain to the Data Protection Board of India where the law provides for it.</p>
      </Section>
      <Section title="Children">
        <p>This site is for adults. We do not knowingly collect information from anyone under 18. If you think a child has given us information, contact us and we will delete it.</p>
      </Section>
      <Section title="Security and changes">
        <p>The site uses encrypted connections, and access to customer data is restricted. No system is perfectly secure, so please use a strong password. If we change this policy, we will update the date at the top.</p>
      </Section>
    </PolicyPage>
  );
}
