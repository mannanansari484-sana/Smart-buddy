import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { ADS } from "@/lib/ads/config";
import { t, type Lang } from "@/lib/i18n";
import { useLang, usePrefs } from "@/lib/prefs";
import { useUi } from "@/lib/ui-store";

export function Logo({ className = "size-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--color-primary)" />
      <rect x="6" y="6" width="8.5" height="8.5" rx="2.2" fill="var(--color-on-primary)" />
      <rect x="17.5" y="6" width="8.5" height="8.5" rx="2.2" fill="var(--color-accent-soft)" />
      <rect x="6" y="17.5" width="8.5" height="8.5" rx="2.2" fill="var(--color-accent-soft)" />
      <rect x="17.5" y="17.5" width="8.5" height="8.5" rx="2.2" fill="var(--color-on-primary)" />
    </svg>
  );
}

export function Boot() {
  const lang = useLang();

  useEffect(() => {
    void usePrefs.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
  }, [lang]);

  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  return null;
}

export function AdBanner({ lang }: { lang: Lang }) {
  return (
    <aside className="ad-slot" aria-label={t(lang, "adLabel")} data-testid="ad-banner">
      <div className="flex h-16 items-center justify-center gap-3 px-4">
        <span className="rounded-md bg-primary-soft px-2 py-1 text-xs font-semibold tracking-wide text-primary">
          {t(lang, "adLabel")}
        </span>
        <span className="text-sm text-muted">
          {ADS.USE_TEST_ADS ? t(lang, "adTestBanner") : t(lang, "adLabel")}
        </span>
      </div>
    </aside>
  );
}

export function Interstitial() {
  const lang = useLang();
  const open = useUi((state) => state.interstitial);
  const close = useUi((state) => state.closeInterstitial);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    buttonRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/50 p-4 sm:items-center" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ad-title"
        data-testid="interstitial"
        className="card w-full max-w-sm p-5"
      >
        <p className="text-xs font-semibold tracking-wide text-primary">{t(lang, "adLabel")}</p>
        <h2 id="ad-title" className="mt-2 text-xl font-semibold text-ink">
          {t(lang, "adTestTitle")}
        </h2>
        <p className="mt-2 text-sm text-muted">{t(lang, "adTestBody")}</p>
        <button ref={buttonRef} type="button" className="btn btn-primary mt-5 w-full" onClick={close}>
          {t(lang, "close")}
        </button>
      </div>
    </div>
  );
}

export function Toast() {
  const toast = useUi((state) => state.toast);
  const clear = useUi((state) => state.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clear, 2200);
    return () => window.clearTimeout(timer);
  }, [toast, clear]);

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4" role="status">
      <p className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-on-primary">{toast}</p>
    </div>
  );
}

export function PageShell({
  title,
  children,
  showAd = true,
}: {
  title: string;
  children: React.ReactNode;
  showAd?: boolean;
}) {
  const lang = useLang();
  return (
    <div className="app-frame">
      <div className={showAd ? "app-pad-ad" : "app-pad"}>
        <header className="topbar flex items-center gap-1 px-2 py-2">
          <Link to="/" className="icon-btn" aria-label={t(lang, "back")}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </Link>
          <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        </header>
        <div className="space-y-4 px-5 pb-8">{children}</div>
      </div>
      {showAd ? <AdBanner lang={lang} /> : null}
    </div>
  );
}

export async function shareApp(lang: Lang): Promise<void> {
  const text = `${t(lang, "appName")} — ${t(lang, "tagline")}`;
  const url = window.location.origin;
  if (navigator.share) {
    try {
      await navigator.share({ title: t(lang, "appName"), text, url });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    useUi.getState().showToast(t(lang, "copied"));
  } catch {
    useUi.getState().showToast(t(lang, "shareFailed"));
  }
}
