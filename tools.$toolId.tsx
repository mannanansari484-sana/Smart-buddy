import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, Heart } from "lucide-react";
import { ToolCalculator } from "@/components/calculators";
import { t } from "@/lib/i18n";
import { useLang, usePrefs } from "@/lib/prefs";
import { getTool, toolTitle } from "@/lib/tools";
import { useUi } from "@/lib/ui-store";

export const Route = createFileRoute("/tools/$toolId")({
  component: ToolPage,
});

function ToolPage() {
  const { toolId } = Route.useParams();
  const tool = getTool(toolId);
  const lang = useLang();
  const navigate = useNavigate();
  const favourite = usePrefs((state) => state.favorites.includes(toolId));
  const toggleFavorite = usePrefs((state) => state.toggleFavorite);
  const [done, setDone] = useState(false);
  const onSummary = useCallback((summary: string | null) => {
    setDone(summary !== null);
  }, []);

  useEffect(() => {
    if (!tool) return;
    usePrefs.getState().touchRecent(tool.id);
  }, [tool]);

  if (!tool) {
    return (
      <div className="app-frame">
        <div className="app-pad px-5 py-8">
          <h1 className="text-xl font-semibold">{t(lang, "notFound")}</h1>
          <p className="mt-2 text-sm text-muted">{t(lang, "notFoundBody")}</p>
          <Link to="/" className="btn btn-primary mt-6">
            {t(lang, "goHome")}
          </Link>
        </div>
      </div>
    );
  }

  function leave() {
    if (done) {
      const show = usePrefs.getState().noteToolExit(Date.now());
      if (show) useUi.getState().openInterstitial();
    }
    void navigate({ to: "/" });
  }

  return (
    <div className="app-frame">
      <div className="app-pad">
        <header className="topbar flex items-center gap-1 px-2 py-2">
          <button type="button" className="icon-btn" aria-label={t(lang, "back")} onClick={leave}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight">{toolTitle(lang, tool)}</h1>
          <button
            type="button"
            className="icon-btn"
            aria-pressed={favourite}
            aria-label={favourite ? t(lang, "favouriteRemove") : t(lang, "favouriteAdd")}
            onClick={() => toggleFavorite(tool.id)}
          >
            <Heart
              className={favourite ? "size-5 text-primary" : "size-5 text-muted"}
              fill={favourite ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>
        </header>
        <div className="px-5 pb-8">
          <p className="mb-4 text-sm text-muted">{t(lang, tool.blurb)}</p>
          <ToolCalculator toolId={tool.id} lang={lang} onSummary={onSummary} />
        </div>
      </div>
    </div>
  );
}
