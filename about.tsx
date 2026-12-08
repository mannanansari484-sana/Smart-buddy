import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/chrome";
import { t } from "@/lib/i18n";
import { useLang } from "@/lib/prefs";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  const lang = useLang();
  return (
    <PageShell title={t(lang, "about")}>
      <article className="space-y-4 text-sm leading-relaxed text-ink">
        <p className="text-base font-semibold">{t(lang, "aboutLead")}</p>
        <p className="text-muted">{t(lang, "aboutP1")}</p>
        <p className="text-muted">{t(lang, "aboutP2")}</p>
        <p className="text-muted">{t(lang, "aboutP3")}</p>
      </article>
    </PageShell>
  );
}
