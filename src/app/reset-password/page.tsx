import type { Metadata } from "next";
import { PasswordResetForm } from "@/components/auth/password-reset-form";
import { translate as t } from "@/i18n";

export const metadata: Metadata = {
  title: t("authResetPassword"),
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  return <PasswordResetForm token={typeof token === "string" && token.length <= 2048 ? token : ""} />;
}
