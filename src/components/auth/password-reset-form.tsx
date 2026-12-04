"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { LoadingAnimation } from "@/components/shared/main-loading";
import { useTranslation } from "@/hooks/use-translation";
import styles from "./auth-form.module.css";

export function PasswordResetForm({ token }: { token?: string }) {
  const { t, direction, locale } = useTranslation();
  const resetting = token !== undefined;
  const [pending, setPending] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const [invalidLink, setInvalidLink] = useState(token === "");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || complete || invalidLink) return;

    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("password") ?? "");
    setError("");

    if (resetting && (newPassword.length < 15 || newPassword.length > 128 || !newPassword.trim())) {
      setError(t("authResetPasswordLength"));
      return;
    }

    if (resetting && newPassword !== form.get("confirmPassword")) {
      setError(t("authResetPasswordsMismatch"));
      return;
    }

    setPending(true);
    try {
      const path = resetting ? "/auth/reset-password" : "/auth/forgot-password";
      const response = await fetch(new URL(path, process.env.API_URI), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resetting ? { token, newPassword } : { email: String(form.get("email")).trim() }),
      });

      if (response.status === 429) {
        setError(t("authRateLimited"));
      } else if (response.status === 400 && resetting) {
        setInvalidLink(true);
      } else if (!response.ok) {
        setError(t("authResetFailed"));
      } else {
        if (resetting) window.history.replaceState(null, "", "/reset-password");
        setComplete(true);
      }
    } catch {
      setError(t("authConnectionFailed"));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className={styles.page} dir={direction} lang={locale}>
      <div className={styles.ambient} aria-hidden="true">
        <div className={styles.warmLight} />
        <div className={styles.coolLight} />
      </div>
      <section className={styles.phone} aria-labelledby="password-reset-title">
        <header className={styles.heading}>
          <h1 id="password-reset-title">{t(resetting ? "authResetPassword" : "authForgotPassword")}</h1>
          {!resetting && !complete && <p>{t("authResetRequestHint")}</p>}
        </header>
        {complete && <p role="status">{t(resetting ? "authResetComplete" : "authResetRequested")}</p>}
        {invalidLink && (
          <div className={styles.accountPrompt}>
            <p role="alert">{t("authResetInvalidLink")}</p>
            <Link href="/forgot-password">{t("authResetRequestAgain")}</Link>
          </div>
        )}
        {!complete && !invalidLink && (
          <form className={styles.form} onSubmit={submit} aria-busy={pending}>
            {resetting ? (
              <>
                <label className={styles.field}>
                  {t("authResetNewPassword")}
                  <input className={styles.nameInput} name="password" type="password" autoComplete="new-password" minLength={15} maxLength={128} placeholder={t("authNewPasswordPlaceholder")} required />
                </label>
                <label className={styles.field}>
                  {t("authResetConfirmPassword")}
                  <input className={styles.nameInput} name="confirmPassword" type="password" autoComplete="new-password" minLength={15} maxLength={128} required />
                </label>
              </>
            ) : (
              <label className={styles.field}>
                {t("authEmail")}
                <input className={styles.nameInput} name="email" type="email" autoComplete="email" dir="ltr" maxLength={256} placeholder={t("authEmailPlaceholder")} required />
              </label>
            )}
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button type="submit" className={styles.submit} disabled={pending}>
              {pending && <LoadingAnimation />}
              {t(resetting ? "authResetPassword" : "authResetSendLink")}
            </button>
          </form>
        )}
        <p className={styles.accountPrompt}>
          <Link href="/login">{t("authBackToLogin")}</Link>
        </p>
      </section>
    </main>
  );
}
