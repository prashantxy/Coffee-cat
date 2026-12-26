import Footer from "@/components/Footer";
import SiteHeader from "@/components/shop/SiteHeader";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-[clamp(16px,4vw,56px)] pt-12 pb-32">{children}</main>
      <Footer />
    </div>
  );
}
