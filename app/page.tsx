import { Suspense } from "react";
import ProductOffer from "@/components/shop/ProductOffer";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Manifesto from "@/components/Manifesto";
import WhyCards from "@/components/WhyCards";
import Ingredients from "@/components/Ingredients";
import Rituals from "@/components/Rituals";
import Nutrition from "@/components/Nutrition";
import ShopCta from "@/components/ShopCta";
import Footer from "@/components/Footer";
import { TornEdge } from "@/components/Art";

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <Marquee />
        <div className="relative mt-[70px] bg-espresso pb-[60px] text-cream">
          <TornEdge fill="#24160E" position="top" />
          <Manifesto />
          <WhyCards />
          <TornEdge fill="#F5EDE1" position="bottom" />
        </div>
        <Ingredients />
        <Rituals />
        <Nutrition />
        <ShopCta>
          <Suspense fallback={<p role="status" className="min-h-[120px] text-latte">Loading price…</p>}>
            <ProductOffer />
          </Suspense>
        </ShopCta>
      </main>
      <Footer />
    </>
  );
}
