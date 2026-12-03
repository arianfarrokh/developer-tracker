
import { translate as t } from "@/i18n";
import type { ReactNode } from "react";
import Link from "next/link";
import { Pencil, Zap } from "lucide-react";
import styles from "./NoteCard.module.css";

export type NoteCardProps = {
  title?: string;
  description?: string;
  tag?: string;
  timestamp?: string;
  icon?: ReactNode;
  href?: string;
  actions?: ReactNode;
};

export function NoteCard({
  title = t("projectApiSettings"),
  description = t("manageProjectApiSettingsAndKeepThe"),
  tag = "API",
  timestamp = t("twentyFiveMinutesAgo"),
  icon = <Zap size={28} fill="currentColor" />,
  href,
  actions,
}: NoteCardProps) {
  return (
    <article className={styles.card}>
      {(href || actions) && (
        <div className={styles.actions}>
          {href && (
            <Link
              href={href}
              className="inline-flex size-8 items-center justify-center rounded-lg text-foreground hover:bg-accent focus-visible:outline-2"
              title={t("editNote")}
              aria-label={t("editNamedNote", title)}
            >
              <Pencil className="size-4" aria-hidden="true" />
            </Link>
          )}
          {actions}
        </div>
      )}
      <div className={styles.body}>
        <h3 dir="auto">{title}</h3>
        <p dir="auto">{description}</p>
      </div>
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <div className={styles.footer}>
        <span className={styles.timestamp} dir="auto">{timestamp}</span>
        <bdi className={styles.tag}>{tag}</bdi>
      </div>
    </article>
  );
}
