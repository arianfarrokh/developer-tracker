import type { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { SessionGate } from "@/components/shared/session-gate";
import { SetupVerification } from "@/components/shared/setup-verification";
import { AppProviders } from "@/providers/app-providers";

export const metadata: Metadata = {
  robots: { index: false },
};

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SessionGate>
      <AppProviders>
        <SetupVerification />
        <DashboardLayout>{children}</DashboardLayout>
      </AppProviders>
    </SessionGate>
  );
}
