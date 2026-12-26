import Link from "next/link";
import AccountLink from "./AccountLink";
import CartButton from "./CartButton";

export default function SiteHeader() {
  return (
    <header className="border-b-[1.5px] border-espresso bg-cream">
      <nav aria-label="Main" className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-[clamp(16px,4vw,56px)] py-4">
        <Link href="/" aria-label="Srivats home" className="-mr-[0.3em] font-display text-[22px] tracking-[0.3em] text-espresso no-underline">
          SRIVATS
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/#shop" className="px-2 py-3 text-sm font-semibold underline-offset-4 hover:underline max-[420px]:hidden">Shop</Link>
          <AccountLink />
          <CartButton />
        </div>
      </nav>
    </header>
  );
}
