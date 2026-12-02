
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
  title = "تنظیمات API پروژه",
  description = "تنظیمات API پروژه را در این بخش مدیریت کنید و مستندات آن را به‌روز نگه دارید.",
  tag = "API",
  timestamp = "۲۵ دقیقه پیش",
  icon = <Zap size={28} fill="currentColor" />,
  href,
  actions,
}: NoteCardProps) {
  return (
    <article className={styles.card} dir="rtl">
      {(href || actions) && (
        <div className={styles.actions}>
          {href && (
            <Link
              href={href}
              className="inline-flex size-8 items-center justify-center rounded-lg text-violet-100 hover:bg-white/10 focus-visible:outline-2"
              title="ویرایش یادداشت"
              aria-label={`ویرایش یادداشت ${title}`}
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
