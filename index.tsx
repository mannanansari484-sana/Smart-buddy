import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdBanner } from "@/components/chrome";
import { Dashboard } from "@/components/dashboard";
import { useLang } from "@/lib/prefs";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const lang = useLang();
  const [query, setQuery] = useState("");
  return (
    <div className="app-frame">
      <div className="app-pad-ad">
        <Dashboard query={query} onQuery={setQuery} />
      </div>
      <AdBanner lang={lang} />
    </div>
  );
}
