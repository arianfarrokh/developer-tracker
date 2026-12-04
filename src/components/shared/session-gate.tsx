"use client";

import { useRouter } from "next/navigation";
import { Fragment, type ReactNode, useEffect, useSyncExternalStore } from "react";
import { MainLoading } from "@/components/shared/main-loading";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getToken() {
  return localStorage.getItem("token");
}

function getServerToken() {
  return undefined;
}

export function SessionGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const token = useSyncExternalStore(subscribe, getToken, getServerToken);

  useEffect(() => {
    if (token === null || token === "") router.replace("/login");
  }, [router, token]);

  // Remount the providers if another tab switches accounts.
  return token ? <Fragment key={token}>{children}</Fragment> : <MainLoading />;
}
