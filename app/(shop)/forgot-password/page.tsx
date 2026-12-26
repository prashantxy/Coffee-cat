import type { Metadata } from "next";
import AuthPage from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Forgot password | Daily Nourish" };

export default function ForgotPasswordPage() {
  return <AuthPage title="Forgot password" intro="Enter your email and we will send you a link to set a new one." mode="forgot" />;
}
