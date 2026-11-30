
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import styles from "./NoteCard.module.css";

export type NoteCardProps = {
  title?: string;
  description?: string;
  tag?: string;
  timestamp?: string;
  icon?: ReactNode;
  href?: string;
};

export function NoteCard({
  title = "تنظیمات API پروژه",
  description = "تنظیمات API پروژه را در این بخش مدیریت کنید و مستندات آن را به‌روز نگه دارید.",
  tag = "API",
  timestamp = "۲۵ دقیقه پیش",
  icon = <Zap size={28} fill="currentColor" />,
  href,
}: NoteCardProps) {
  const arrow = <ArrowRight size={19} aria-hidden="true" />;

  return (
    <article className={styles.card} dir="rtl">
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <div className={styles.body}>
        <h3 dir="auto">{title}</h3>
        <p dir="auto">{description}</p>
      </div>
      <div className={styles.footer}>
        {href ? (
          <Link className={styles.arrow} href={href} aria-label={title}>{arrow}</Link>
        ) : (
          <span className={styles.arrow} aria-hidden="true">{arrow}</span>
        )}
        <span className={styles.timestamp} dir="auto">{timestamp}</span>
        <bdi className={styles.tag}>{tag}</bdi>
      </div>
    </article>
  );
}
