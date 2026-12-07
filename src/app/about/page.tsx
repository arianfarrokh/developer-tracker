import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, FolderKanban, StickyNote } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { locale, translate as t } from "@/i18n";
import { publicOverviewPath, siteOrigin } from "@/lib/site-url";

const canonical = siteOrigin ? new URL(publicOverviewPath, siteOrigin).href : undefined;

export const metadata: Metadata = {
  title: t("siteOverviewTitle"),
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    siteName: "Developer Tracker",
    title: `${t("siteOverviewTitle")} | Developer Tracker`,
    description: t("siteDescription"),
    locale: locale === "fa" ? "fa_IR" : "en_US",
    url: canonical,
  },
};

const features = [
  { icon: FolderKanban, title: t("siteProjectsAndGoals"), description: t("siteProjectsDescription") },
  { icon: CalendarDays, title: t("siteCalendarAndHabits"), description: t("siteCalendarDescription") },
  { icon: StickyNote, title: t("notes"), description: t("siteNotesDescription") },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-20">
      <header className="max-w-3xl space-y-4">
        <p className="font-semibold text-primary-light"><bdi>Developer Tracker</bdi></p>
        <h1 className="text-3xl leading-tight font-bold sm:text-5xl">{t("siteOverviewTitle")}</h1>
        <p className="max-w-xl text-base leading-relaxed text-muted-foreground">{t("siteDescription")}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link className={buttonVariants({ size: "lg" })} href="/signup">{t("authSignupTitle")}</Link>
          <Link className={buttonVariants({ size: "lg", variant: "outline" })} href="/login">{t("authSignIn")}</Link>
        </div>
      </header>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <section key={title} className="space-y-3 rounded-xl border border-border bg-card p-5">
            <Icon className="size-5 text-primary-light" aria-hidden="true" />
            <h2 className="text-base font-semibold">{title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
