"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CalendarIcon,
  CodeXmlIcon,
  FolderKanbanIcon,
  LayoutDashboardIcon,
  PanelRightCloseIcon,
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
  { title: "داشبورد", href: "/dashboard", icon: LayoutDashboardIcon, color: "text-muted-foreground" },
  { title: "پروژه‌ها", href: "/projects", icon: FolderKanbanIcon, color: "text-success" },
  { title: "تقویم", href: "/calendar", icon: CalendarIcon, color: "text-warning" },
  { title: "اهداف", href: "/goals", icon: TargetIcon, color: "text-destructive" },
  { title: "عادت‌ها", href: "/habits", icon: RepeatIcon, color: "text-violet-400" },
  { title: "یادداشت‌ها", href: "/notes", icon: StickyNoteIcon, color: "text-info" },
] as const;

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, open, openMobile, setOpenMobile, toggleSidebar } = useSidebar();
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const isVisible = isMobile ? openMobile : open;
  const searchTerm = query.trim().toLowerCase();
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
      side="right"
      dir="rtl"
      variant="floating"
      className="p-2.5 [&>[data-slot=sidebar-inner]]:rounded-2xl"
    >
      <div inert={!isVisible} className="flex h-full min-h-0 flex-col">
        <SidebarHeader className="gap-2.5 px-3 pt-3 pb-1.5">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/dashboard"
              onNavigate={handleNavigation}
              className="flex min-w-0 items-center gap-2 rounded-lg text-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <CodeXmlIcon className="size-4" aria-hidden="true" />
              </span>
              <span dir="ltr" className="truncate text-sm font-semibold">Developer Tracker</span>
            </Link>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={toggleSidebar}
              aria-label="بستن نوار کناری"
              title="بستن نوار کناری"
              className="rounded-full border-sidebar-border bg-secondary text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <PanelRightCloseIcon aria-hidden="true" />
            </Button>
          </div>
          <div className="relative">
            <SearchIcon aria-hidden="true" className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="search"
              aria-label="جست‌وجوی بخش‌ها"
              placeholder="جست‌وجو"
              aria-keyshortcuts="/"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-9 w-full rounded-lg border border-transparent bg-transparent ps-8 pe-9 text-sm text-sidebar-foreground outline-none placeholder:text-muted-foreground hover:bg-muted focus:border-sidebar-border focus:bg-background focus-visible:ring-1 focus-visible:ring-sidebar-ring"
            />
            {!query && (
              <kbd aria-hidden="true" className="pointer-events-none absolute end-2.5 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded border border-sidebar-border bg-muted font-mono text-xs text-muted-foreground">
                /
              </kbd>
            )}
          </div>
        </SidebarHeader>
        <SidebarContent className="px-3 py-1">
          <nav aria-label="ناوبری اصلی">
            <SidebarMenu className="gap-1">
              {visibleItems.map(({ title, href, icon: Icon, color }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    isActive={pathname === href || pathname.startsWith(href + "/")}
                    render={
                      <Link
                        href={href}
                        aria-current={pathname === href ? "page" : undefined}
                        onNavigate={handleNavigation}
                      />
                    }
                    className="h-9 gap-2.5 rounded-lg px-2.5 data-active:ring-1 data-active:ring-inset data-active:ring-sidebar-border"
                  >
                    <Icon className={color} aria-hidden="true" />
                    <span>{title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
            {visibleItems.length === 0 && (
              <p role="status" className="px-2.5 py-2 text-sm text-muted-foreground">بخشی پیدا نشد.</p>
            )}
          </nav>
        </SidebarContent>
        <SidebarFooter className="px-3 pb-3">
          <div className="space-y-2.5 rounded-xl border border-sidebar-border bg-background p-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <StickyNoteIcon className="size-4 text-info" aria-hidden="true" />
              ثبت سریع
            </p>
            <Link
              href="/notes/new"
              onNavigate={handleNavigation}
              className={buttonVariants({ size: "sm", className: "w-full" })}
            >
              <PlusIcon aria-hidden="true" />
              یادداشت جدید
            </Link>
          </div>
        </SidebarFooter>
      </div>
    </Sidebar>
  );
}
