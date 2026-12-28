import Link from "next/link";
import type { ReactNode } from "react";
import { COMPANY, POLICY, STORE } from "@/lib/store-config";
import { pageTitle } from "@/lib/ui";

export const POLICY_LINKS = [
  { href: "/refunds", label: "Refunds & cancellations" },
  { href: "/shipping", label: "Shipping" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

const link = "underline underline-offset-4";

export function EmailLink() {
  return <a className={link} href={`mailto:${STORE.supportEmail}`}>{STORE.supportEmail}</a>;
}

export function PolicyLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className={link} href={href}>{children}</Link>;
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-2xl leading-tight uppercase text-pine">{title}</h2>
      {children}
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return <ul className="grid list-disc gap-2 pl-5">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>;
}

/** Shared frame for the four policy pages. Every one ends with who to contact. */
export default function PolicyPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <article className="mx-auto grid w-full max-w-[68ch] gap-9">
      <header className="grid gap-4">
        <h1 className={pageTitle}>{title}</h1>
        <p className="text-sm text-ink/70">Last updated {POLICY.updated}</p>
        <p>{intro}</p>
      </header>
      {children}
      <Section title="Contact us">
        <p>
          {COMPANY.name}, {COMPANY.address}
        </p>
        <p>
          Email <EmailLink /> or call{" "}
          <a className={link} href={`tel:+91${STORE.supportPhone.replace(/\D/g, "").replace(/^0/, "")}`}>{STORE.supportPhone}</a>.
        </p>
      </Section>
    </article>
  );
}
