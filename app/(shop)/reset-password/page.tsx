import type { Metadata } from "next";
import { Suspense } from "react";
import AuthPage from "@/components/auth/AuthPage";
import Loading from "@/components/shop/Loading";
import { requireUser } from "@/lib/guards";

export const metadata: Metadata = { title: "Set a new password | Daily Nourish" };

/** The emailed link logs the customer in first, then lands here. */
async function ResetPassword() {
  await requireUser("/reset-password");
  return <AuthPage title="Set a new password" mode="reset" />;
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<Loading />}><ResetPassword /></Suspense>;
}
