import type { Metadata } from "next";
import AuthPage from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Log in | Daily Nourish" };

export default function LoginPage() {
  return <AuthPage title="Log in" mode="login" />;
}
