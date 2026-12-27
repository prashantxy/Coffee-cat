/* eslint-disable @next/next/no-img-element */

/** The Srivats logo laid out in one line, so it stays readable at header size. Give the parent link its own label. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <img src="/assets/logo-mark.svg" alt="" width={700} height={1270} className="h-11 w-auto max-[520px]:h-9" />
      <img src="/assets/logo-wordmark.svg" alt="" width={1862} height={525} className="h-7 w-auto max-[520px]:h-[22px]" />
    </span>
  );
}
