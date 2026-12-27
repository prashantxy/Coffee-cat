import type { Metadata } from "next";
import ContactForm from "@/components/shop/ContactForm";
import { STORE } from "@/lib/store-config";
import { pageTitle } from "@/lib/ui";

export const metadata: Metadata = { title: "Contact us | Daily Nourish" };

export default function ContactPage() {
  return (
    <div className="mx-auto grid w-full max-w-[600px] gap-6">
      <h1 className={pageTitle}>Contact us</h1>
      <p>
        Write to us below, email <a className="inline-block py-1 underline" href={`mailto:${STORE.supportEmail}`}>{STORE.supportEmail}</a> or call{" "}
        <a className="inline-block py-1 underline" href="tel:+915624021587">{STORE.supportPhone}</a>.
      </p>
      <ContactForm />
    </div>
  );
}
