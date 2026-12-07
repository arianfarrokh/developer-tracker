"use client";

import { LoadingAnimation } from "@/components/shared/main-loading";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, Mail, Signal, Wifi, BatteryFull } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import styles from "./auth-form.module.css";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { t, direction, locale } = useTranslation();
  const signup = mode === "signup";
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = new FormData(event.currentTarget);
    setError("");
    setPending(true);

    try {
      const url = new URL(`/auth/${mode}`, process.env.API_URI);
      const credentials = {
        email: String(form.get("email")).trim(),
        password: form.get("password"),
      };
      const body = signup
        ? {
            ...credentials,
            firstName: String(form.get("firstName")).trim(),
            lastName: String(form.get("lastName")).trim(),
          }
        : credentials;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.status === 401) {
        setError(t("authInvalidCredentials"));
        return;
      }
      if (response.status === 429) {
        setError(t("authRateLimited"));
        return;
      }
      if (signup && response.status === 409) {
        setError(t("authEmailTaken"));
        return;
      }
      if (!response.ok) {
        setError(t(signup ? "authSignupFailed" : "authLoginFailed"));
        return;
      }
      const { accessToken } = await response.json();
      if (typeof accessToken !== "string" || !accessToken) {
        setError(t("authMissingToken"));
        return;
      }

      localStorage.setItem("token", accessToken);
      // Start the dashboard with a fresh Apollo cache for this account.
      window.location.replace("/dashboard");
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

      <section className={styles.phone} aria-labelledby="login-title">
        <div className={styles.phoneChrome} dir="ltr" aria-hidden="true">
          <div className={styles.status}>
            <span>{t("authPhoneTime")}</span>
            <div className={styles.camera} />
            <div className={styles.indicators}>
              <Signal size={14} />
              <Wifi size={14} />
              <BatteryFull size={17} />
            </div>
          </div>
          <div className={styles.homeIndicator} />
        </div>

        <div className={styles.illustration}>
          <Image
            src="/login-shield.webp"
            width={640}
            height={813}
            alt=""
            preload
            unoptimized
          />
        </div>

        <header className={styles.heading}>
          <h1 id="login-title">{t(signup ? "authSignupTitle" : "authWelcomeBack")}</h1>
          <p>{t(signup ? "authSignupSubtitle" : "authLoginSubtitle")}</p>
        </header>

        <form className={styles.form} onSubmit={submit} aria-busy={pending}>
          {signup && (
            <div className={styles.nameFields}>
              <label className={styles.field}>
                {t("authFirstName")}
                <input className={styles.nameInput} name="firstName" autoComplete="given-name" required />
              </label>
              <label className={styles.field}>
                {t("authLastName")}
                <input className={styles.nameInput} name="lastName" autoComplete="family-name" required />
              </label>
            </div>
          )}
          <div className={styles.field}>
            <label htmlFor="login-email">{t("authEmail")}</label>
            <div className={styles.input} dir="ltr">
              <Mail size={17} aria-hidden="true" />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder={t("authEmailPlaceholder")}
                maxLength={256}
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="login-password">{t("authPassword")}</label>
            <div className={styles.input}>
              <LockKeyhole size={17} aria-hidden="true" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={signup ? "new-password" : "current-password"}
                placeholder={t(signup ? "authNewPasswordPlaceholder" : "authPasswordPlaceholder")}
                minLength={signup ? 15 : undefined}
                maxLength={128}
                required
              />
              <button
                className={styles.reveal}
                type="button"
                aria-label={t(showPassword ? "authHidePassword" : "authShowPassword")}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {error && <p className={styles.error} role="alert">{error}</p>}

          <button className={styles.submit} type="submit" disabled={pending}>
            {pending && <LoadingAnimation />}
            {signup
              ? t(pending ? "authSigningUp" : "authSignUp")
              : t(pending ? "authSigningIn" : "authSignIn")}
          </button>
        </form>

        <p className={styles.accountPrompt}>
          {t(signup ? "authHasAccount" : "authNoAccount")}{" "}
          <Link href={signup ? "/login" : "/signup"}>
            {t(signup ? "authSignInLink" : "authSignUpLink")}
          </Link>
        </p>
        {!signup && (
          <p className={styles.recoveryPrompt}>
            <Link href="/forgot-password">{t("authForgotPassword")}</Link>
          </p>
        )}
        <p className={styles.recoveryPrompt}>
          <Link href="/about">{t("siteOverviewLink")}</Link>
        </p>
      </section>
    </main>
  );
}
