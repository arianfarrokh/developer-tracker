import Link from "next/link";
import styles from "@/components/auth/auth-form.module.css";
import { useTranslation } from "@/hooks/use-translation";

export default function ForgotPasswordPage() {
  const { t, direction, locale } = useTranslation();

  return (
    <main className={styles.page} dir={direction} lang={locale}>
      <div className={styles.ambient} aria-hidden="true">
        <div className={styles.warmLight} />
        <div className={styles.coolLight} />
      </div>
      <section className={styles.phone} aria-labelledby="password-reset-title">
        <header className={styles.heading}>
          <h1 id="password-reset-title">{t("authForgotPassword")}</h1>
          <p>{t("authResetUnavailable")}</p>
        </header>
        <p className={styles.accountPrompt}>
          <Link href="/login">{t("authBackToLogin")}</Link>
        </p>
      </section>
    </main>
  );
}
