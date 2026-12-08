import { Link } from "@tanstack/react-router";
import { Ellipsis, Search, SearchX, Star } from "lucide-react";
import { t } from "@/lib/i18n";
import { useLang, usePrefs } from "@/lib/prefs";
import { TOOLS, getTool, toolMatches, toolTitle, type Tool } from "@/lib/tools";
import { Logo } from "@/components/chrome";

function ToolCard({ tool, favourite }: { tool: Tool; favourite: boolean }) {
  const lang = useLang();
  const toggle = usePrefs((state) => state.toggleFavorite);
  const Icon = tool.icon;
  return (
    <div className="card rise relative">
      <Link
        to="/tools/$toolId"
        params={{ toolId: tool.id }}
        data-testid={`tool-${tool.id}`}
        className="tap flex min-h-36 flex-col p-4 pr-12"
      >
        <span
          className={
            tool.tone === "primary"
              ? "flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary"
              : "flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent"
          }
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="mt-4 text-base font-semibold leading-tight text-ink">{toolTitle(lang, tool)}</span>
        <span className="mt-1 text-sm text-muted">{t(lang, tool.blurb)}</span>
      </Link>
      <button
        type="button"
        className="icon-btn absolute top-2 right-2"
        aria-pressed={favourite}
        aria-label={favourite ? t(lang, "favouriteRemove") : t(lang, "favouriteAdd")}
        onClick={() => toggle(tool.id)}
      >
        <Star
          className={favourite ? "size-5 text-primary" : "size-5 text-muted"}
          fill={favourite ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

export function Dashboard({ query, onQuery }: { query: string; onQuery: (value: string) => void }) {
  const lang = useLang();
  const setLang = usePrefs((state) => state.setLang);
  const favorites = usePrefs((state) => state.favorites);
  const recents = usePrefs((state) => state.recents);
  const tools = TOOLS.filter((tool) => toolMatches(tool, query));
  const recentTools = recents
    .map((id) => getTool(id))
    .filter((tool): tool is Tool => Boolean(tool));
  const favouriteTools = favorites
    .map((id) => getTool(id))
    .filter((tool): tool is Tool => Boolean(tool));

  return (
    <>
      <header className="topbar px-5 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-ink">{t(lang, "appName")}</h1>
              <p className="text-sm text-muted">{t(lang, "tagline")}</p>
            </div>
          </div>
          <div className="flex items-center">
            <button
              type="button"
              className="icon-btn"
              aria-label={lang === "en" ? t(lang, "switchToHindi") : t(lang, "switchToEnglish")}
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
            >
              <span className="text-sm font-semibold">{lang === "en" ? "हिं" : "EN"}</span>
            </button>
            <Link to="/more" className="icon-btn" aria-label={t(lang, "openMenu")} data-testid="more">
              <Ellipsis className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="relative mt-4">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            data-testid="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder={t(lang, "searchPlaceholder")}
            className="field pr-4 pl-11"
            type="search"
            enterKeyHint="search"
          />
        </div>
      </header>

      <div className="space-y-6 px-5 pt-2">
        {query.trim() === "" && favouriteTools.length > 0 ? (
          <section>
            <h2 className="text-sm font-semibold text-muted">{t(lang, "favourites")}</h2>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {favouriteTools.map((tool) => (
                <Link
                  key={tool.id}
                  to="/tools/$toolId"
                  params={{ toolId: tool.id }}
                  className="chip shrink-0"
                >
                  {toolTitle(lang, tool)}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {query.trim() === "" && recentTools.length > 0 ? (
          <section>
            <h2 className="text-sm font-semibold text-muted">{t(lang, "recent")}</h2>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {recentTools.map((tool) => (
                <Link
                  key={tool.id}
                  to="/tools/$toolId"
                  params={{ toolId: tool.id }}
                  className="chip shrink-0"
                >
                  {toolTitle(lang, tool)}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <h2 className="text-sm font-semibold text-muted">{t(lang, "allTools")}</h2>
          {tools.length === 0 ? (
            <div className="card mt-3 flex flex-col items-start gap-3 p-5">
              <SearchX className="size-6 text-muted" aria-hidden="true" />
              <p className="text-sm text-muted">{t(lang, "noResults")}</p>
              <button type="button" className="btn btn-ghost" onClick={() => onQuery("")}>
                {t(lang, "clearSearch")}
              </button>
            </div>
          ) : (
            <div className="tool-grid mt-3 grid grid-cols-2 gap-3">
              {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} favourite={favorites.includes(tool.id)} />
              ))}
            </div>
          )}
        </section>

        <p className="pb-2 text-center text-sm text-muted">
          {t(lang, "offlineNote")}
          <span className="px-1.5" aria-hidden="true">
            ·
          </span>
          {t(lang, "madeForIndia")}
        </p>
      </div>
    </>
  );
}
