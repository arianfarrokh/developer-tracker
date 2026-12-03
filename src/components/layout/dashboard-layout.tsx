"use client";

import { useTranslation } from "@/hooks/use-translation";
import { LayoutDashboardIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppSidebar, dashboardNavItems } from "@/components/layout/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const section = dashboardNavItems.find(({ href }) =>
    pathname === href || pathname.startsWith(href + "/"),
  );

  return (
    <SidebarProvider className="bg-card/50">
      <AppSidebar />
      <SidebarInset className="min-w-0 md:m-2.5 md:ms-0 md:rounded-2xl md:border">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b bg-sidebar px-4 md:rounded-t-2xl">
          <SidebarTrigger aria-label={t("toggleSidebar")} />
          <Separator orientation="vertical" className="h-4 data-vertical:self-center" />
          <nav aria-label={t("currentPage")} className="flex items-center gap-2 text-sm text-muted-foreground">
            {section && section.href !== "/dashboard" ? (
              <>
                <Link href="/dashboard" aria-label={t("dashboard")} className="rounded-sm hover:text-foreground focus-visible:outline">
                  <LayoutDashboardIcon aria-hidden="true" className="size-4" />
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-foreground">{section.title}</span>
              </>
            ) : (
              <>
                <LayoutDashboardIcon aria-hidden="true" className="size-4" />
                <span>{t("dashboard")}</span>
              </>
            )}
          </nav>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5 lg:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
