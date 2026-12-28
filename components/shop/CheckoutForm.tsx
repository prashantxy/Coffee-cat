"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { sendJson } from "@/lib/api-client";
import { rupees } from "@/lib/format";
import { calculateTotals } from "@/lib/pricing";
import { INDIAN_STATES } from "@/lib/states";
import { STORE } from "@/lib/store-config";
import type { Product, ShippingAddress } from "@/lib/types";
import { btn, card, input } from "@/lib/ui";
import { useCart } from "@/store/cart";
import { Field, FormMessage } from "./Field";
import Loading from "./Loading";
import OrderSummary from "./OrderSummary";

type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayWindow = Window & { Razorpay?: new (options: object) => { open: () => void } };

function loadRazorpay(): Promise<void> {
  if ((window as RazorpayWindow).Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove(); // So the next attempt can load it again.
      reject(new Error("Razorpay did not load"));
    };
    document.head.append(script);
  });
}

const noSubscription = () => () => {};

export default function CheckoutForm({
  email,
  address,
  products,
}: {
  email: string;
  address: Partial<ShippingAddress>;
  products: Product[];
}) {
  const router = useRouter();
  const cart = useCart();
  // The saved cart only exists in the browser, so the server render cannot know it.
  const mounted = useSyncExternalStore(noSubscription, () => true, () => false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; cartKey: string } | null>(null);

  if (!mounted) return <Loading />;

  // Use today's price, not the one saved when the item went into the cart.
  const items = cart.items.flatMap(({ product, quantity }) => {
    const current = products.find((p) => p.id === product.id);
    return current
      ? [{ product_id: current.id, product_name: current.name, price: current.price, quantity, image_url: current.image_url }]
      : [];
  });
  const unavailable = cart.items.filter(({ product }) => !products.some((p) => p.id === product.id));
  const lines = items.map(({ product_id, quantity }) => ({ product_id, quantity }));
  const cartKey = JSON.stringify(items);
  // A coupon was checked against one exact cart, so it lapses when the cart changes.
  const applied = coupon?.cartKey === cartKey ? coupon : null;

  if (cart.items.length === 0) {
    return (
      <div className="grid justify-items-start gap-5">
        <p>{busy ?? "Your cart is empty."}</p>
        {!busy && <Link href="/#shop" className={btn.solid}>Shop the blend</Link>}
      </div>
    );
  }

  const totals = calculateTotals(items, applied?.discount ?? 0);

  async function applyCoupon() {
    if (!code.trim()) return setCouponMessage("Enter a coupon code.");
    setCouponMessage("");
    const result = await sendJson<{ valid: boolean; discount?: number; message: string }>("/api/coupon/validate", { code, items: lines });
    if (!result.ok) return setCouponMessage(result.error);
    if (!result.data.valid) return setCouponMessage(result.data.message);
    setCoupon({ code: code.trim().toUpperCase(), discount: result.data.discount ?? 0, cartKey });
  }

  async function confirmPayment(orderId: string, payment: RazorpayResult) {
    setBusy("Confirming your payment. Please keep this page open.");
    // The money has left, so try a few times. If all fail, the webhook still completes the order.
    for (let attempt = 0; attempt < 3; attempt++) {
      const result = await sendJson("/api/payment/verify", { order_id: orderId, ...payment });
      if (result.ok) break;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    router.push(`/orders/${orderId}?placed=1`);
    cart.clear();
  }

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const shipping_address = Object.fromEntries(new FormData(event.currentTarget)) as ShippingAddress;
    setError("");
    setBusy("Opening secure payment…");
    const fail = (message: string) => {
      setError(message);
      setBusy(null);
    };

    try {
      await loadRazorpay();
    } catch {
      return fail("The payment window could not load. Check your connection or ad blocker and try again.");
    }
    const result = await sendJson<{ order_id: string; razorpay_order_id: string; amount: number }>(
      "/api/payment/create-order",
      { items: lines, shipping_address, coupon_code: applied?.code },
    );
    if (!result.ok) return fail(result.error);

    const { order_id, razorpay_order_id, amount } = result.data;
    if (amount !== totals.total * 100) {
      setCoupon(null);
      router.refresh();
      return fail(`The total has changed to ${rupees(amount / 100)}. Please check your order and try again.`);
    }

    const Razorpay = (window as RazorpayWindow).Razorpay!;
    new Razorpay({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      order_id: razorpay_order_id,
      amount,
      currency: "INR",
      name: STORE.name,
      prefill: { name: shipping_address.full_name, email, contact: `+91${shipping_address.phone}` },
      theme: { color: "#123f41" },
      handler: (payment: RazorpayResult) => confirmPayment(order_id, payment),
      modal: { ondismiss: () => fail("The payment was not completed. Your cart is saved, so you can try again.") },
    }).open();
  }

  return (
    <form onSubmit={pay} className="grid grid-cols-[1.2fr_1fr] items-start gap-8 max-md:grid-cols-1">
      <fieldset disabled={busy !== null} className={`${card} grid gap-4`}>
        <h2 className="font-display text-2xl uppercase">Delivery address</h2>
        <Field label="Full name" name="full_name" autoComplete="name" required maxLength={100} defaultValue={address.full_name} />
        <Field
          label="Mobile number" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required
          pattern="[6-9][0-9]{9}" title="A 10 digit Indian mobile number" hint="10 digits, without +91" defaultValue={address.phone}
        />
        <Field label="Address" name="address_line1" autoComplete="address-line1" required maxLength={200} defaultValue={address.address_line1} />
        <Field label="Landmark or area" name="address_line2" autoComplete="address-line2" maxLength={200} defaultValue={address.address_line2} />
        <div className="grid grid-cols-2 gap-4 max-[420px]:grid-cols-1">
          <Field label="City" name="city" autoComplete="address-level2" required maxLength={100} defaultValue={address.city} />
          <Field label="Pincode" name="pincode" inputMode="numeric" autoComplete="postal-code" required pattern="[0-9]{6}" title="A 6 digit pincode" defaultValue={address.pincode} />
        </div>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">State</span>
          <select name="state" autoComplete="address-level1" required defaultValue={address.state ?? ""} className={input}>
            <option value="" disabled>Choose a state</option>
            {INDIAN_STATES.map((state) => <option key={state}>{state}</option>)}
          </select>
        </label>
      </fieldset>

      <section aria-labelledby="summary-title" className={`${card} grid gap-5`}>
        <h2 id="summary-title" className="font-display text-2xl uppercase">Your order</h2>
        {unavailable.map(({ product }) => (
          <p key={product.id} className="text-sm">
            {product.name} is no longer available.{" "}
            <button type="button" className="cursor-pointer font-semibold underline underline-offset-4" onClick={() => cart.remove(product.id)}>Remove it</button>
          </p>
        ))}
        <OrderSummary items={items} totals={totals} couponCode={applied?.code} />
        {applied ? (
          <p className="flex items-center justify-between text-sm">
            <span role="status">Coupon {applied.code} saves you {rupees(applied.discount)}.</span>
            <button type="button" className="min-h-11 cursor-pointer underline underline-offset-4" onClick={() => setCoupon(null)}>Remove</button>
          </p>
        ) : (
          <div className="grid gap-2">
            <label htmlFor="coupon" className="text-sm font-semibold">Coupon code</label>
            <div className="flex gap-2">
              <input
                id="coupon" value={code} maxLength={40} autoCapitalize="characters" autoComplete="off" className={input}
                onChange={(event) => setCode(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault(); // Enter here applies the coupon instead of paying.
                  applyCoupon();
                }}
              />
              <button type="button" onClick={applyCoupon} className={`${btn.ghost} cursor-pointer`}>Apply</button>
            </div>
            <FormMessage>{couponMessage}</FormMessage>
          </div>
        )}
        <FormMessage>{error}</FormMessage>
        <button type="submit" disabled={busy !== null || unavailable.length > 0} className={`${btn.solid} cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}>
          Pay <span className="font-sans text-base">{rupees(totals.total)}</span>
        </button>
        <p className="text-sm text-ink/70">
          By paying, you agree to our <Link href="/terms" target="_blank" className="underline underline-offset-4">terms</Link> and{" "}
          <Link href="/refunds" target="_blank" className="underline underline-offset-4">refund policy</Link>.
        </p>
        <p role="status" className="text-sm text-ink/70">{busy ?? "Payment is handled securely by Razorpay."}</p>
      </section>
    </form>
  );
}
