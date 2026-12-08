import { useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight, Info, Share2, Shield, Star } from "lucide-react";
import { PageShell, shareApp } from "@/components/chrome";
import { t } from "@/lib/i18n";
import { useLang, usePrefs } from "@/lib/prefs";

export const Route = createFileRoute("/more")({
  component: MorePage,
});

function MorePage() {
  const lang = useLang();
  const setLang = usePrefs((state) => state.setLang);
  const rating = usePrefs((state) => state.rating);
  const setRating = usePrefs((state) => state.setRating);
  const [rateOpen, setRateOpen] = useState(false);
  const [draft, setDraft] = useState(rating ?? 0);

  return (
    <PageShell title={t(lang, "more")}>
      <p className="text-sm text-muted">{t(lang, "moreHint")}</p>
      <div className="card divide-y divide-line overflow-hidden">
        <Row icon={<Info className="size-5" aria-hidden="true" />} label={t(lang, "about")} to="/about" />
        <Row icon={<Shield className="size-5" aria-hidden="true" />} label={t(lang, "privacy")} to="/privacy" />
        <Row icon={<BookOpen className="size-5" aria-hidden="true" />} label={t(lang, "publish")} to="/publish" />
        <button
          type="button"
          className="flex min-h-14 w-full items-center gap-3 px-4 text-left"
          onClick={() => void shareApp(lang)}
        >
          <Share2 className="size-5 text-primary" aria-hidden="true" />
          <span className="flex-1 font-semibold">{t(lang, "shareApp")}</span>
        </button>
        <button
          type="button"
          data-testid="rate"
          className="flex min-h-14 w-full items-center gap-3 px-4 text-left"
          onClick={() => {
            setDraft(rating ?? 0);
            setRateOpen(true);
          }}
        >
          <Star className="size-5 text-primary" aria-hidden="true" />
          <span className="flex-1 font-semibold">{t(lang, "rateApp")}</span>
        </button>
        <button
          type="button"
          className="flex min-h-14 w-full items-center gap-3 px-4 text-left"
          onClick={() => setLang(lang === "en" ? "hi" : "en")}
        >
          <span className="flex size-5 items-center justify-center text-sm font-semibold text-primary">अ</span>
          <span className="flex-1 font-semibold">{t(lang, "language")}</span>
          <span className="text-sm text-muted">{lang === "en" ? t(lang, "english") : t(lang, "hindi")}</span>
        </button>
      </div>
      <p className="text-center text-sm text-muted">{t(lang, "version")}</p>

      {rateOpen ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/50 p-4 sm:items-center">
          <div role="dialog" aria-modal="true" aria-labelledby="rate-title" className="card w-full max-w-sm p-5">
            <h2 id="rate-title" className="text-xl font-semibold">
              {t(lang, "rateTitle")}
            </h2>
            <p className="mt-1 text-sm text-muted">{t(lang, "rateHint")}</p>
            <div className="mt-4 flex justify-between">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  className="icon-btn"
                  aria-label={`${value}`}
                  onClick={() => setDraft(value)}
                >
                  <Star
                    className={value <= draft ? "size-7 text-primary" : "size-7 text-muted"}
                    fill={value <= draft ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
            {rating !== null || draft > 0 ? (
              <p className="mt-3 text-sm text-muted">{t(lang, "rateThanks")}</p>
            ) : null}
            <button
              type="button"
              className="btn btn-primary mt-4 w-full"
              onClick={() => {
                if (draft > 0) setRating(draft);
                setRateOpen(false);
              }}
            >
              {t(lang, "rateClose")}
            </button>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}

function Row({
  icon,
  label,
  to,
}: {
  icon: ReactNode;
  label: string;
  to: "/about" | "/privacy" | "/publish";
}) {
  return (
    <Link to={to} className="flex min-h-14 items-center gap-3 px-4">
      <span className="text-primary">{icon}</span>
      <span className="flex-1 font-semibold">{label}</span>
      <ChevronRight className="size-4 text-muted" aria-hidden="true" />
    </Link>
  );
}
