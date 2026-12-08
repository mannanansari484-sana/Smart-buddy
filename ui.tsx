import type { ReactNode } from "react";
import { Copy } from "lucide-react";
import { t, type Lang } from "@/lib/i18n";
import { useUi } from "@/lib/ui-store";

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1.5 block text-sm text-danger">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1.5 block text-sm text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className="field" />;
}

export function ResultCard({
  lang,
  primary,
  lines,
  shareText,
  extra,
}: {
  lang: Lang;
  primary: string;
  lines: string[];
  shareText: string;
  extra?: ReactNode;
}) {
  return (
    <section aria-live="polite" data-testid="result" className="rounded-3xl bg-primary p-5 text-on-primary">
      <p className="text-sm font-semibold on-primary-muted">{t(lang, "result")}</p>
      <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{primary}</p>
      <ul className="mt-3 space-y-1 text-sm">
        {lines.map((line) => (
          <li key={line} className="on-primary-muted">
            {line}
          </li>
        ))}
      </ul>
      {extra}
      <button
        type="button"
        className="btn btn-ghost mt-4 w-full bg-surface text-ink"
        onClick={() => {
          void navigator.clipboard
            .writeText(shareText)
            .then(() => useUi.getState().showToast(t(lang, "copied")))
            .catch(() => useUi.getState().showToast(t(lang, "shareFailed")));
        }}
      >
        <Copy className="size-4" aria-hidden="true" />
        {t(lang, "copyResult")}
      </button>
    </section>
  );
}

export function Actions({ lang, onClear }: { lang: Lang; onClear: () => void }) {
  return (
    <div className="flex gap-2">
      <button type="submit" data-testid="calc-submit" className="btn btn-primary flex-1">
        {t(lang, "calculate")}
      </button>
      <button type="button" className="btn btn-ghost" onClick={onClear}>
        {t(lang, "clear")}
      </button>
    </div>
  );
}

export function ExampleButton({ lang, onClick }: { lang: Lang; onClick: () => void }) {
  return (
    <button type="button" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent" onClick={onClick}>
      {t(lang, "tryExample")}
    </button>
  );
}
