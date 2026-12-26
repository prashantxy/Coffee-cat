import { Suspense, type ComponentProps } from "react";
import Loading from "@/components/shop/Loading";
import { pageTitle } from "@/lib/ui";
import AuthForm from "./AuthForm";

export default function AuthPage({ title, intro, mode }: { title: string; intro?: string } & ComponentProps<typeof AuthForm>) {
  return (
    <div className="mx-auto grid w-full max-w-[460px] gap-6">
      <h1 className={pageTitle}>{title}</h1>
      {intro && <p>{intro}</p>}
      <Suspense fallback={<Loading />}>
        <AuthForm mode={mode} />
      </Suspense>
    </div>
  );
}
