import Link from "next/link";
import { Pulse, TornEdge } from "./Art";
import { POLICY_LINKS } from "./shop/PolicyPage";

const heading = "mb-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-turmeric";

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

export default function Footer() {
  return (
    <footer className="relative bg-ink px-[clamp(16px,4vw,56px)] pt-10 pb-7 text-butter">
      <TornEdge fill="#0b2526" position="top" />
      <div
        aria-hidden="true"
        className="relative text-center font-display text-[clamp(4.5rem,19vw,18rem)] leading-[0.85] tracking-[0.04em] text-cream"
      >
        SRIVATS
        <Pulse kind="split" className="absolute -top-[8%] right-[8%] w-[clamp(40px,6vw,90px)] rotate-30" />
      </div>
      <div className="mx-auto mt-12 grid max-w-[1328px] grid-cols-3 gap-8 border-t border-cream/15 pt-8 text-[15px] max-md:grid-cols-1">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" src="/assets/logo.svg" alt="Srivats Wellness & Lifestyle" width={1984} height={2132} className="mb-4 h-32 w-auto rounded-2xl bg-milk p-3" />
        </div>
        <div>
          <h3 className={heading}>Manufactured &amp; marketed by</h3>
          <address className="not-italic">
            Vatsalya Super Foods Private Limited
            <br />
            Flat No. 104, 1st Floor, Shivam Elegant Apartment,
            <br />
            Avas Vikas Colony, Sadar, Agra 282007, Uttar Pradesh, India
          </address>
        </div>
        <div>
          <h3 className={heading}>Customer care</h3>
          <p>
            <a className="inline-block py-1.5" href="tel:+915624021587">056240 21587</a>
            <br />
            <a className="inline-block py-1.5" href="mailto:care.vdn@gmail.com">care.vdn@gmail.com</a>
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-x-5">
            <li><Link href="/contact" className="inline-block py-1.5 underline underline-offset-4">Contact us</Link></li>
            <li><Link href="/account" className="inline-block py-1.5 underline underline-offset-4">Track an order</Link></li>
            {whatsapp && <li><a href={`https://wa.me/${whatsapp}`} className="inline-block py-1.5 underline underline-offset-4">WhatsApp</a></li>}
          </ul>
          <p className="mt-2.5 font-mono text-xs opacity-70">FSSAI Reg. No. 22726578000403</p>
        </div>
      </div>
      <nav aria-label="Policies" className="mx-auto mt-8 max-w-[1328px] border-t border-cream/15 pt-5">
        <ul className="flex flex-wrap gap-x-6 text-[15px]">
          {POLICY_LINKS.map(({ href, label }) => (
            <li key={href}><Link href={href} className="inline-block py-2 underline underline-offset-4">{label}</Link></li>
          ))}
        </ul>
      </nav>
      <p className="mx-auto mt-6 max-w-[1328px] font-mono text-xs opacity-60">
        © 2026 Srivats Wellness &amp; Lifestyle · Images for illustrative purposes only
      </p>
    </footer>
  );
}
