"use client";

import { translate as t } from "@/i18n";
import { useTranslation } from "@/hooks/use-translation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  CalendarIcon,
  FolderKanbanIcon,
  LayoutDashboardIcon,
  PanelRightCloseIcon,
  PanelRightOpenIcon,
  PlusIcon,
  RepeatIcon,
  SearchIcon,
  StickyNoteIcon,
  TargetIcon,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export const dashboardNavItems = [
  { title: t("dashboard"), href: "/dashboard", icon: LayoutDashboardIcon, color: "var(--muted-foreground)" },
  { title: t("projects"), href: "/projects", icon: FolderKanbanIcon, color: "var(--success)" },
  { title: t("calendar"), href: "/calendar", icon: CalendarIcon, color: "var(--warning)" },
  { title: t("goals"), href: "/goals", icon: TargetIcon, color: "var(--destructive)" },
  { title: t("habits"), href: "/habits", icon: RepeatIcon, color: "var(--color-violet-400)" },
  { title: t("notes"), href: "/notes", icon: StickyNoteIcon, color: "var(--info)" },
] as const;

export function AppSidebar() {
  const { t, direction } = useTranslation();
  const pathname = usePathname();
  const { isMobile, open, openMobile, setOpenMobile, toggleSidebar } = useSidebar();
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const isVisible = isMobile ? openMobile : open;
  const isCollapsed = !isMobile && !open;
  const toggleLabel = isCollapsed ? t("openSidebar") : t("closeSidebar");
  const searchTerm = isCollapsed ? "" : query.trim().toLowerCase();
  const visibleItems = dashboardNavItems.filter(
    ({ title, href }) => title.includes(searchTerm) || href.slice(1).includes(searchTerm),
  );

  useEffect(() => {
    if (!isVisible) return;

    function focusSearch(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing
      ) return;

      const input = searchRef.current;
      const focused = document.activeElement;
      const dialog = focused?.closest('[role="dialog"]');
      if (!input || focused?.closest("input, textarea, select, [contenteditable]")) return;
      if (dialog && !dialog.contains(input)) return;

      event.preventDefault();
      input.focus();
    }

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, [isVisible]);

  function handleNavigation() {
    setQuery("");
    if (isMobile) setOpenMobile(false);
  }

  return (
    <Sidebar
      side={direction === "rtl" ? "right" : "left"}
      dir={direction}
      variant="floating"
      collapsible="icon"
      className="p-2.5 [&>[data-slot=sidebar-inner]]:rounded-2xl"
    >
      <div className="flex h-full min-h-0 flex-col">
        <SidebarHeader className="gap-2.5 px-3 pt-3 pb-1.5 group-data-[collapsible=icon]:px-0">
          <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
            <Link
              href="/dashboard"
              aria-label="Developer Tracker"
              onNavigate={handleNavigation}
              className="group/brand flex min-w-0 items-center gap-2.5 rounded-lg text-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:hidden"
            >
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl border border-primary-light/35 bg-primary-muted transition-colors group-hover/brand:border-primary-light/70">
                <span className="relative flex h-4 w-5 items-end justify-center gap-0.5 pb-0.5 before:absolute before:left-0 before:top-1/2 before:size-1.5 before:-translate-y-1/2 before:rotate-45 before:border-b before:border-l before:border-primary-light after:absolute after:right-0 after:top-1/2 after:size-1.5 after:-translate-y-1/2 after:rotate-45 after:border-t after:border-r after:border-primary-light">
                  <span className="h-1 w-0.5 rounded-full bg-primary-light" />
                  <span className="h-2 w-0.5 rounded-full bg-primary-light" />
                  <span className="h-3 w-0.5 rounded-full bg-primary-light" />
                </span>
              </span>
              <span dir="ltr" className="truncate pe-0.5 text-[0.875rem] leading-none font-medium tracking-tight">
                Developer <span className="font-bold italic text-primary-light">Tracker</span>
              </span>
            </Link>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={toggleSidebar}
              aria-label={toggleLabel}
              aria-expanded={isVisible}
              title={toggleLabel}
              className="rounded-full border-sidebar-border bg-secondary text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              {isCollapsed ? <PanelRightOpenIcon className="ltr:rotate-180" aria-hidden="true" /> : <PanelRightCloseIcon className="ltr:rotate-180" aria-hidden="true" />}
            </Button>
          </div>
          <div className="relative group-data-[collapsible=icon]:hidden">
            <SearchIcon aria-hidden="true" className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="search"
              aria-label={t("searchSections")}
              placeholder={t("search")}
              aria-keyshortcuts="/"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-7 w-full rounded-md border border-transparent bg-transparent ps-8 pe-9 text-sm text-sidebar-foreground outline-none placeholder:text-muted-foreground hover:bg-muted focus:border-sidebar-border focus:bg-background focus-visible:ring-1 focus-visible:ring-sidebar-ring"
            />
            {!query && (
              <kbd aria-hidden="true" className="pointer-events-none absolute end-2.5 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded border border-sidebar-border bg-muted font-mono text-xs text-muted-foreground">
                /
              </kbd>
            )}
          </div>
        </SidebarHeader>
        <SidebarContent className="px-3 py-1 group-data-[collapsible=icon]:overflow-auto group-data-[collapsible=icon]:px-0">
          <nav aria-label={t("mainNavigation")}>
            <SidebarMenu className="gap-1">
              {visibleItems.map(({ title, href, icon: Icon, color }) => {
                const isCurrentPage = pathname === href;
                const isActive = isCurrentPage || pathname.startsWith(href + "/");
                return (
                  <SidebarMenuItem key={href} className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={{ children: title, side: "inline-end" }}
                      render={
                        <Link
                          href={href}
                          aria-label={title}
                          aria-current={isCurrentPage ? "page" : isActive ? "location" : undefined}
                          onNavigate={handleNavigation}
                        />
                      }
                      style={{ "--nav-icon-color": color } as CSSProperties}
                      className="h-9 gap-2.5 rounded-lg border-s-2 border-transparent px-2.5 data-active:border-s-[color:var(--nav-icon-color)] data-active:bg-sidebar-primary/15"
                    >
                      <Icon className="text-[color:var(--nav-icon-color)]" aria-hidden="true" />
                      <span className="group-data-[collapsible=icon]:hidden">{title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
            {visibleItems.length === 0 && (
              <p role="status" className="px-2.5 py-2 text-sm text-muted-foreground">{t("noSectionsFound")}</p>
            )}
          </nav>
        </SidebarContent>
        <SidebarFooter className="px-3 pb-3 group-data-[collapsible=icon]:hidden">
          <div className="space-y-2.5 rounded-xl border border-sidebar-border bg-background p-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <StickyNoteIcon className="size-4 text-info" aria-hidden="true" />{t("quickCapture")}</p>
            <Link
              href="/notes/new"
              onNavigate={handleNavigation}
              className={buttonVariants({ size: "sm", className: "w-full" })}
            >
              <PlusIcon aria-hidden="true" />{t("newNote")}</Link>
          </div>
        </SidebarFooter>
      </div>
    </Sidebar>
  );
}
