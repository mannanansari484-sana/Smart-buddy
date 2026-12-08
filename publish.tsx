import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/chrome";
import { ADS } from "@/lib/ads/config";
import { t } from "@/lib/i18n";
import { useLang } from "@/lib/prefs";

export const Route = createFileRoute("/publish")({
  component: PublishPage,
});

function PublishPage() {
  const lang = useLang();
  return (
    <PageShell title={t(lang, "publish")}>
      <article className="space-y-4 text-sm leading-relaxed">
        <p className="text-base font-semibold text-ink">{t(lang, "publishLead")}</p>
        <p className="text-muted">{t(lang, "publishP1")}</p>
        <section className="space-y-2">
          <h2 className="font-semibold text-ink">{t(lang, "publishH1")}</h2>
          <p className="text-muted">{t(lang, "publishP2")}</p>
          <dl className="card space-y-3 p-4">
            <IdRow label="App ID" value={ADS.APP_ID} />
            <IdRow label="Banner" value={ADS.BANNER_UNIT_ID} />
            <IdRow label="Interstitial" value={ADS.INTERSTITIAL_UNIT_ID} />
            <IdRow label="Package" value={ADS.PACKAGE_NAME} />
          </dl>
          <p className="text-muted">
            {lang === "hi"
              ? "वेब: src/lib/ads/config.ts · Android: android ऐप का Ads.kt। USE_TEST_ADS को false करें।"
              : "Web: src/lib/ads/config.ts · Android: Ads.kt in the Android app. Set USE_TEST_ADS to false."}
          </p>
        </section>
        <section className="space-y-1">
          <h2 className="font-semibold text-ink">{t(lang, "publishH2")}</h2>
          <p className="text-muted">{t(lang, "publishP3")}</p>
        </section>
        <section className="space-y-1">
          <h2 className="font-semibold text-ink">{t(lang, "publishH3")}</h2>
          <p className="text-muted">{t(lang, "publishP4")}</p>
        </section>
      </article>
    </PageShell>
  );
}

function IdRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="mt-0.5 text-xs break-all text-ink">{value}</dd>
    </div>
  );
}
