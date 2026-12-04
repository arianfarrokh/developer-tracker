"use client";

import { useEffect, useRef } from "react";
import { translate } from "@/i18n";
import { cn } from "@/lib/utils";

export function LoadingAnimation({ className }: { className?: string }) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPreference.matches) return;
    let disposed = false;
    let destroy: (() => void) | undefined;

    void import("lottie-web").then(({ default: lottie }) => {
      if (disposed || motionPreference.matches) return;

      const animation = lottie.loadAnimation({
        container,
        renderer: "svg",
        rendererSettings: { className: "size-full" },
        autoplay: true,
        loop: true,
        path: "/loading.json",
      });
      animation.setSpeed(0.35);
      destroy = () => animation.destroy();
    }).catch(() => {
      // The status text remains available to assistive technology.
    });

    return () => {
      disposed = true;
      destroy?.();
    };
  }, []);

  return <span ref={containerRef} aria-hidden="true" className={cn("inline-block size-7 shrink-0 align-middle motion-reduce:hidden", className)} />;
}

export function MainLoading({ className, label = translate("loading") }: { className?: string; label?: string }) {
  return (
    <div role="status" className={cn("grid min-h-dvh place-content-center justify-items-center text-muted-foreground", className)}>
      <LoadingAnimation className="size-56" />
      <span aria-hidden="true" className="hidden size-10 rounded-full border-4 border-current border-t-transparent motion-reduce:block" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
