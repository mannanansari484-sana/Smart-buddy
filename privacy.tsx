import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/chrome";
import { t } from "@/lib/i18n";
import { useLang } from "@/lib/prefs";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  const lang = useLang();
  return (
    <PageShell title={t(lang, "privacy")}>
      <article className="space-y-4 text-sm leading-relaxed">
        <p className="text-base font-semibold text-ink">{t(lang, "privacyLead")}</p>
        <section className="space-y-1">
          <h2 className="font-semibold text-ink">{t(lang, "privacyH1")}</h2>
          <p className="text-muted">{t(lang, "privacyP1")}</p>
        </section>
        <section className="space-y-1">
          <h2 className="font-semibold text-ink">{t(lang, "privacyH2")}</h2>
          <p className="text-muted">{t(lang, "privacyP2")}</p>
          <a
            className="inline-flex min-h-11 items-center font-semibold text-accent"
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noreferrer"
          >
            {t(lang, "googlePolicy")}
          </a>
        </section>
        <section className="space-y-1">
          <h2 className="font-semibold text-ink">{t(lang, "privacyH3")}</h2>
          <p className="text-muted">{t(lang, "privacyP3")}</p>
        </section>
        <section className="space-y-1">
          <h2 className="font-semibold text-ink">{t(lang, "privacyH4")}</h2>
          <p className="text-muted">{t(lang, "privacyP4")}</p>
        </section>
      </article>
    </PageShell>
  );
}
