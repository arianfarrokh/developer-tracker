import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { translate as t } from "@/i18n";

export const metadata: Metadata = {
  title: t("authSignIn"),
  robots: { index: false },
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
