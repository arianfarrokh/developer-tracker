import type { Metadata } from "next";
import { PasswordResetForm } from "@/components/auth/password-reset-form";
import { translate as t } from "@/i18n";

export const metadata: Metadata = {
  title: t("authForgotPassword"),
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return <PasswordResetForm />;
}
