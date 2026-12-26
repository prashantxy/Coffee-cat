import type { Metadata } from "next";
import AuthPage from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Create an account | Daily Nourish" };

export default function SignupPage() {
  return <AuthPage title="Create an account" intro="You need an account to order, so you can track your jars." mode="signup" />;
}
