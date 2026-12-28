import { Suspense } from "react";
import PriceList, { PriceLine } from "@/components/shop/PriceList";
import ProductOffer from "@/components/shop/ProductOffer";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Manifesto from "@/components/Manifesto";
import WhyCards from "@/components/WhyCards";
import GrindStory from "@/components/GrindStory";
import Ingredients from "@/components/Ingredients";
import Rituals from "@/components/Rituals";
import Nutrition from "@/components/Nutrition";
import ShopCta from "@/components/ShopCta";
import Footer from "@/components/Footer";
import { TornEdge } from "@/components/Art";

export default function Home() {
  return (
    <>
      <Hero
        barPrices={
          <Suspense fallback="Loading prices…">
            <PriceLine />
          </Suspense>
        }
        prices={
          <Suspense fallback={<p role="status">Loading prices…</p>}>
            <PriceList />
          </Suspense>
        }
      />
      <main>
        <Marquee />
        <div className="relative mt-[70px] bg-pine pb-[60px] text-cream">
          <TornEdge fill="#123f41" position="top" />
          <Manifesto />
          <WhyCards />
          <TornEdge fill="#fbf4df" position="bottom" />
        </div>
        <GrindStory />
        <Ingredients />
        <Rituals />
        <Nutrition />
        <ShopCta>
          <Suspense fallback={<p role="status" className="min-h-[120px] text-butter">Loading price…</p>}>
            <ProductOffer />
          </Suspense>
        </ShopCta>
      </main>
      <Footer />
    </>
  );
}
