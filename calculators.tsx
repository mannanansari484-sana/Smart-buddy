import { useEffect, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { exactAge } from "@/lib/calc/age";
import { diffDates } from "@/lib/calc/dates";
import { calculateDiscount } from "@/lib/calc/discount";
import { calculateEmi, tenureToMonths } from "@/lib/calc/emi";
import { GST_RATES, calculateGst, type GstMode, type GstRate } from "@/lib/calc/gst";
import { percentChange, percentOf, whatPercent } from "@/lib/calc/percent";
import type { CalcError } from "@/lib/calc/types";
import { UNIT_CATEGORIES, convertUnits } from "@/lib/calc/units";
import { formatCount, formatDecimal, formatINR, formatMeasure, parseNumber } from "@/lib/format";
import { fill, t, unitWord, type Key, type Lang } from "@/lib/i18n";
import type { ToolId } from "@/lib/tools";
import { Actions, ExampleButton, Field, ResultCard, TextInput } from "@/components/ui";

const ERROR_KEY: Record<CalcError, Key> = {
  dob: "errDob",
  future: "errFuture",
  asOf: "errAsOf",
  amount: "errAmount",
  rate: "errRate",
  tenure: "errTenure",
  number: "errNumber",
  zeroWhole: "errZeroWhole",
  zeroBase: "errZeroBase",
  discount: "errDiscount",
  date: "errDate",
};

function errorText(lang: Lang, error: CalcError): string {
  return t(lang, ERROR_KEY[error]);
}

function spanLine(lang: Lang, years: number, months: number, days: number): string {
  return [
    `${formatCount(years)} ${unitWord(lang, years, "year", "years")}`,
    `${formatCount(months)} ${unitWord(lang, months, "month", "months")}`,
    `${formatCount(days)} ${unitWord(lang, days, "day", "days")}`,
  ].join(" · ");
}

export function ToolCalculator({
  toolId,
  lang,
  onSummary,
}: {
  toolId: ToolId;
  lang: Lang;
  onSummary: (summary: string | null) => void;
}) {
  if (toolId === "age") return <AgeTool lang={lang} onSummary={onSummary} />;
  if (toolId === "emi") return <EmiTool lang={lang} onSummary={onSummary} />;
  if (toolId === "percent") return <PercentTool lang={lang} onSummary={onSummary} />;
  if (toolId === "discount") return <DiscountTool lang={lang} onSummary={onSummary} />;
  if (toolId === "gst") return <GstTool lang={lang} onSummary={onSummary} />;
  if (toolId === "dates") return <DateTool lang={lang} onSummary={onSummary} />;
  return <UnitTool lang={lang} onSummary={onSummary} />;
}

function AgeTool({ lang, onSummary }: { lang: Lang; onSummary: (summary: string | null) => void }) {
  const [dob, setDob] = useState("");
  const [asOf, setAsOf] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<{ primary: string; lines: string[]; share: string } | null>(null);

  function clear() {
    setDob("");
    setAsOf("");
    setError(null);
    setView(null);
    onSummary(null);
  }

  function run(nextDob = dob, nextAsOf = asOf) {
    const result = exactAge(nextDob, nextAsOf);
    if (!result.ok) {
      setView(null);
      onSummary(null);
      setError(errorText(lang, result.error));
      return;
    }
    const primary = `${formatCount(result.years)} ${unitWord(lang, result.years, "year", "years")}`;
    const birthday =
      result.nextBirthdayDays === 0
        ? t(lang, "birthdayToday")
        : result.nextBirthdayDays === 1
          ? t(lang, "nextBirthdayOne")
          : fill(t(lang, "nextBirthdayIn"), { days: formatCount(result.nextBirthdayDays) });
    const lines = [
      `${formatCount(result.months)} ${unitWord(lang, result.months, "month", "months")} · ${formatCount(result.days)} ${unitWord(lang, result.days, "day", "days")}`,
      `${t(lang, "totalDays")}: ${formatCount(result.totalDays)}`,
      birthday,
    ];
    const share = `${t(lang, "ageTitle")}: ${primary}. ${lines.join(" ")}`;
    setError(null);
    setView({ primary, lines, share });
    onSummary(share);
  }

  return (
    <form
      data-testid="tool-age"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <Field label={t(lang, "dob")} error={error}>
        <TextInput
          data-testid="dob"
          type="date"
          required
          value={dob}
          max="9999-12-31"
          onChange={(event) => setDob(event.target.value)}
        />
      </Field>
      <Field label={t(lang, "asOf")} hint={t(lang, "asOfHint")}>
        <TextInput
          data-testid="asof"
          type="date"
          value={asOf}
          max="9999-12-31"
          onChange={(event) => setAsOf(event.target.value)}
        />
      </Field>
      <ExampleButton
        lang={lang}
        onClick={() => {
          setDob("1998-08-15");
          setAsOf("2026-04-02");
          run("1998-08-15", "2026-04-02");
        }}
      />
      <Actions lang={lang} onClear={clear} />
      {view ? <ResultCard lang={lang} primary={view.primary} lines={view.lines} shareText={view.share} /> : null}
    </form>
  );
}

function EmiTool({ lang, onSummary }: { lang: Lang; onSummary: (summary: string | null) => void }) {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [unit, setUnit] = useState<"years" | "months">("years");
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<{
    primary: string;
    lines: string[];
    share: string;
    principalPct: number;
  } | null>(null);

  function clear() {
    setPrincipal("");
    setRate("");
    setTenure("");
    setError(null);
    setView(null);
    onSummary(null);
  }

  function run(next?: { principal: string; rate: string; tenure: string; unit: "years" | "months" }) {
    const principalRaw = next?.principal ?? principal;
    const rateRaw = next?.rate ?? rate;
    const tenureRaw = next?.tenure ?? tenure;
    const tenureUnit = next?.unit ?? unit;
    const amount = parseNumber(principalRaw);
    const yearly = parseNumber(rateRaw);
    const length = parseNumber(tenureRaw);
    if (amount === null) return fail("amount");
    if (yearly === null) return fail("rate");
    if (length === null) return fail("tenure");
    const months = tenureToMonths(length, tenureUnit);
    if (months === null) return fail("tenure");
    const result = calculateEmi(amount, yearly, months);
    if (!result.ok) return fail(result.error);
    const principalPct = result.totalPayment === 0 ? 0 : (amount / result.totalPayment) * 100;
    const primary = formatINR(result.emi);
    const lines = [
      `${t(lang, "totalInterest")}: ${formatINR(result.totalInterest)}`,
      `${t(lang, "totalPayment")}: ${formatINR(result.totalPayment)}`,
      fill(t(lang, "instalments"), { count: formatCount(result.months) }),
    ];
    const share = `${t(lang, "emiTitle")}: ${primary}. ${lines.join(" ")}`;
    setError(null);
    setView({ primary, lines, share, principalPct });
    onSummary(share);

    function fail(code: CalcError) {
      setView(null);
      onSummary(null);
      setError(errorText(lang, code));
    }
  }

  return (
    <form
      data-testid="tool-emi"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <Field label={t(lang, "principal")} error={error}>
        <TextInput
          data-testid="principal"
          inputMode="decimal"
          value={principal}
          onChange={(event) => setPrincipal(event.target.value)}
          placeholder="10,00,000"
        />
      </Field>
      <Field label={t(lang, "annualRate")}>
        <TextInput
          data-testid="rate"
          inputMode="decimal"
          value={rate}
          onChange={(event) => setRate(event.target.value)}
          placeholder="8.5"
        />
      </Field>
      <Field label={t(lang, "tenure")}>
        <TextInput
          data-testid="tenure"
          inputMode="decimal"
          value={tenure}
          onChange={(event) => setTenure(event.target.value)}
          placeholder={unit === "years" ? "20" : "240"}
        />
      </Field>
      <div className="flex gap-2">
        <button
          type="button"
          className="chip flex-1"
          aria-pressed={unit === "years"}
          onClick={() => setUnit("years")}
        >
          {t(lang, "inYears")}
        </button>
        <button
          type="button"
          className="chip flex-1"
          aria-pressed={unit === "months"}
          onClick={() => setUnit("months")}
        >
          {t(lang, "inMonths")}
        </button>
      </div>
      <ExampleButton
        lang={lang}
        onClick={() => {
          setPrincipal("1000000");
          setRate("8.5");
          setTenure("20");
          setUnit("years");
          run({ principal: "1000000", rate: "8.5", tenure: "20", unit: "years" });
        }}
      />
      <Actions lang={lang} onClear={clear} />
      {view ? (
        <ResultCard
          lang={lang}
          primary={view.primary}
          lines={view.lines}
          shareText={view.share}
          extra={
            <div className="mt-4">
              <div className="flex h-2 overflow-hidden rounded-full bg-on-primary/20">
                <div className="bg-on-primary" style={{ width: `${view.principalPct}%` }} />
              </div>
              <p className="mt-2 text-sm on-primary-muted">
                {t(lang, "principalShare")} {formatDecimal(view.principalPct, 1)}% · {t(lang, "interestShare")}{" "}
                {formatDecimal(100 - view.principalPct, 1)}%
              </p>
            </div>
          }
        />
      ) : null}
    </form>
  );
}

function PercentTool({ lang, onSummary }: { lang: Lang; onSummary: (summary: string | null) => void }) {
  const [mode, setMode] = useState<"of" | "what" | "change">("of");
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<{ primary: string; lines: string[]; share: string } | null>(null);

  function clear() {
    setLeft("");
    setRight("");
    setError(null);
    setView(null);
    onSummary(null);
  }

  function run(next?: { mode: "of" | "what" | "change"; left: string; right: string }) {
    const active = next?.mode ?? mode;
    const a = parseNumber(next?.left ?? left);
    const b = parseNumber(next?.right ?? right);
    if (a === null || b === null) return fail("number");
    if (active === "of") {
      const result = percentOf(a, b);
      if (!result.ok) return fail(result.error);
      const primary = formatDecimal(result.result, 2);
      const share = `${a}% of ${b} = ${primary}`;
      setError(null);
      setView({ primary, lines: [`${formatDecimal(a, 2)}% × ${formatDecimal(b, 2)}`], share });
      onSummary(share);
      return;
    }
    if (active === "what") {
      const result = whatPercent(a, b);
      if (!result.ok) return fail(result.error);
      const primary = `${formatDecimal(result.result, 2)}%`;
      const share = `${a} is ${primary} of ${b}`;
      setError(null);
      setView({ primary, lines: [`${formatDecimal(a, 2)} / ${formatDecimal(b, 2)}`], share });
      onSummary(share);
      return;
    }
    const result = percentChange(a, b);
    if (!result.ok) return fail(result.error);
    const direction =
      result.percent > 0 ? t(lang, "increase") : result.percent < 0 ? t(lang, "decrease") : t(lang, "noChange");
    const primary = `${formatDecimal(Math.abs(result.percent), 2)}%`;
    const lines = [`${direction}`, `${t(lang, "changeAmount")}: ${formatDecimal(result.diff, 2)}`];
    const share = `${t(lang, "percentTitle")}: ${primary} ${direction}. ${lines[1]}`;
    setError(null);
    setView({ primary, lines, share });
    onSummary(share);

    function fail(code: CalcError) {
      setView(null);
      onSummary(null);
      setError(errorText(lang, code));
    }
  }

  const leftLabel = mode === "of" ? t(lang, "percentLabel") : mode === "what" ? t(lang, "part") : t(lang, "fromValue");
  const rightLabel = mode === "of" ? t(lang, "ofValue") : mode === "what" ? t(lang, "whole") : t(lang, "toValue");

  return (
    <form
      data-testid="tool-percent"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["of", "modeOf"],
            ["what", "modeWhat"],
            ["change", "modeChange"],
          ] as const
        ).map(([id, key]) => (
          <button
            key={id}
            type="button"
            className="chip"
            data-testid={`mode-${id}`}
            aria-pressed={mode === id}
            onClick={() => {
              setMode(id);
              setView(null);
              setError(null);
              onSummary(null);
            }}
          >
            {t(lang, key)}
          </button>
        ))}
      </div>
      <Field label={leftLabel} error={error}>
        <TextInput data-testid="percent-left" inputMode="decimal" value={left} onChange={(event) => setLeft(event.target.value)} />
      </Field>
      <Field label={rightLabel}>
        <TextInput data-testid="percent-right" inputMode="decimal" value={right} onChange={(event) => setRight(event.target.value)} />
      </Field>
      <ExampleButton
        lang={lang}
        onClick={() => {
          setMode("of");
          setLeft("18");
          setRight("2500");
          run({ mode: "of", left: "18", right: "2500" });
        }}
      />
      <Actions lang={lang} onClear={clear} />
      {view ? <ResultCard lang={lang} primary={view.primary} lines={view.lines} shareText={view.share} /> : null}
    </form>
  );
}

function DiscountTool({ lang, onSummary }: { lang: Lang; onSummary: (summary: string | null) => void }) {
  const [price, setPrice] = useState("");
  const [percent, setPercent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<{ primary: string; lines: string[]; share: string } | null>(null);

  function clear() {
    setPrice("");
    setPercent("");
    setError(null);
    setView(null);
    onSummary(null);
  }

  function run(nextPrice = price, nextPercent = percent) {
    const amount = parseNumber(nextPrice);
    const off = parseNumber(nextPercent);
    if (amount === null) return fail("amount");
    if (off === null) return fail("discount");
    const result = calculateDiscount(amount, off);
    if (!result.ok) return fail(result.error);
    const primary = formatINR(result.finalPrice);
    const lines = [
      `${t(lang, "discountAmount")}: ${formatINR(result.saved)}`,
      `${t(lang, "youSave")}: ${formatDecimal(off, 2)}%`,
    ];
    const share = `${t(lang, "discountTitle")}: ${primary}. ${lines.join(" ")}`;
    setError(null);
    setView({ primary, lines, share });
    onSummary(share);

    function fail(code: CalcError) {
      setView(null);
      onSummary(null);
      setError(errorText(lang, code));
    }
  }

  return (
    <form
      data-testid="tool-discount"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <Field label={t(lang, "originalPrice")} error={error}>
        <TextInput data-testid="price" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="1,999" />
      </Field>
      <Field label={t(lang, "discountPercent")}>
        <TextInput data-testid="discount" inputMode="decimal" value={percent} onChange={(event) => setPercent(event.target.value)} placeholder="15" />
      </Field>
      <ExampleButton
        lang={lang}
        onClick={() => {
          setPrice("1999");
          setPercent("15");
          run("1999", "15");
        }}
      />
      <Actions lang={lang} onClear={clear} />
      {view ? <ResultCard lang={lang} primary={view.primary} lines={view.lines} shareText={view.share} /> : null}
    </form>
  );
}

function GstTool({ lang, onSummary }: { lang: Lang; onSummary: (summary: string | null) => void }) {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState<GstRate>(18);
  const [mode, setMode] = useState<GstMode>("add");
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<{ primary: string; lines: string[]; share: string } | null>(null);

  function clear() {
    setAmount("");
    setError(null);
    setView(null);
    onSummary(null);
  }

  function run(next?: { amount: string; rate: GstRate; mode: GstMode }) {
    const raw = parseNumber(next?.amount ?? amount);
    if (raw === null) return fail("amount");
    const activeRate = next?.rate ?? rate;
    const activeMode = next?.mode ?? mode;
    const result = calculateGst(raw, activeRate, activeMode);
    if (!result.ok) return fail(result.error);
    const primary = formatINR(activeMode === "add" ? result.total : result.base);
    const lines = [
      `${t(lang, "taxableValue")}: ${formatINR(result.base)}`,
      `${t(lang, "gstAmount")} (${activeRate}%): ${formatINR(result.tax)}`,
      `${t(lang, "invoiceTotal")}: ${formatINR(result.total)}`,
    ];
    const share = `${t(lang, "gstTitle")}: ${primary}. ${lines.join(" ")}`;
    setError(null);
    setView({ primary, lines, share });
    onSummary(share);

    function fail(code: CalcError) {
      setView(null);
      onSummary(null);
      setError(errorText(lang, code));
    }
  }

  return (
    <form
      data-testid="tool-gst"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="flex gap-2">
        <button type="button" className="chip flex-1" aria-pressed={mode === "add"} onClick={() => setMode("add")}>
          {t(lang, "addGst")}
        </button>
        <button type="button" className="chip flex-1" data-testid="gst-remove" aria-pressed={mode === "remove"} onClick={() => setMode("remove")}>
          {t(lang, "removeGst")}
        </button>
      </div>
      <Field label={t(lang, "amount")} error={error}>
        <TextInput data-testid="gst-amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="1,000" />
      </Field>
      <div>
        <p className="mb-1.5 text-sm font-semibold text-ink">{t(lang, "gstRate")}</p>
        <div className="grid grid-cols-4 gap-2">
          {GST_RATES.map((item) => (
            <button
              key={item}
              type="button"
              className="chip"
              data-testid={`gst-${item}`}
              aria-pressed={rate === item}
              onClick={() => setRate(item)}
            >
              {item}%
            </button>
          ))}
        </div>
      </div>
      <ExampleButton
        lang={lang}
        onClick={() => {
          setAmount("1000");
          setRate(18);
          setMode("add");
          run({ amount: "1000", rate: 18, mode: "add" });
        }}
      />
      <Actions lang={lang} onClear={clear} />
      {view ? <ResultCard lang={lang} primary={view.primary} lines={view.lines} shareText={view.share} /> : null}
    </form>
  );
}

function DateTool({ lang, onSummary }: { lang: Lang; onSummary: (summary: string | null) => void }) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<{ primary: string; lines: string[]; share: string } | null>(null);

  function clear() {
    setStart("");
    setEnd("");
    setError(null);
    setView(null);
    onSummary(null);
  }

  function run(nextStart = start, nextEnd = end) {
    const result = diffDates(nextStart, nextEnd);
    if (!result.ok) {
      setView(null);
      onSummary(null);
      setError(errorText(lang, result.error));
      return;
    }
    const weeks = Math.floor(result.totalDays / 7);
    const spare = result.totalDays % 7;
    const primary =
      result.totalDays === 0
        ? t(lang, "sameDay")
        : `${formatCount(result.totalDays)} ${unitWord(lang, result.totalDays, "day", "days")}`;
    const lines = [
      result.totalDays === 0 ? t(lang, "sameDay") : spanLine(lang, result.years, result.months, result.days),
      `${formatCount(weeks)} ${unitWord(lang, weeks, "week", "weeks")} · ${formatCount(spare)} ${unitWord(lang, spare, "day", "days")}`,
    ];
    if (result.swapped) lines.push(t(lang, "earlierNote"));
    const share = `${t(lang, "dateTitle")}: ${primary}. ${lines.join(" ")}`;
    setError(null);
    setView({ primary, lines, share });
    onSummary(share);
  }

  return (
    <form
      data-testid="tool-dates"
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <Field label={t(lang, "startDate")} error={error}>
        <TextInput data-testid="start-date" type="date" value={start} onChange={(event) => setStart(event.target.value)} />
      </Field>
      <Field label={t(lang, "endDate")}>
        <TextInput data-testid="end-date" type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
      </Field>
      <ExampleButton
        lang={lang}
        onClick={() => {
          setStart("2024-01-01");
          setEnd("2026-03-15");
          run("2024-01-01", "2026-03-15");
        }}
      />
      <Actions lang={lang} onClear={clear} />
      {view ? <ResultCard lang={lang} primary={view.primary} lines={view.lines} shareText={view.share} /> : null}
    </form>
  );
}

function UnitTool({ lang, onSummary }: { lang: Lang; onSummary: (summary: string | null) => void }) {
  const [categoryId, setCategoryId] = useState(UNIT_CATEGORIES[0].id);
  const category = UNIT_CATEGORIES.find((item) => item.id === categoryId) ?? UNIT_CATEGORIES[0];
  const [fromId, setFromId] = useState(category.units[0].id);
  const [toId, setToId] = useState(category.units[1]?.id ?? category.units[0].id);
  const [raw, setRaw] = useState("");

  const from = category.units.find((unit) => unit.id === fromId) ?? category.units[0];
  const to = category.units.find((unit) => unit.id === toId) ?? category.units[0];
  const amount = parseNumber(raw);
  const converted = amount === null ? null : convertUnits(amount, from, to);
  const fromLabel = lang === "hi" ? from.hi : from.en;
  const toLabel = lang === "hi" ? to.hi : to.en;

  useEffect(() => {
    if (amount === null || converted === null) {
      onSummary(null);
      return;
    }
    onSummary(`${formatMeasure(amount)} ${fromLabel} = ${formatMeasure(converted)} ${toLabel}`);
  }, [amount, converted, fromLabel, toLabel, onSummary]);

  function selectCategory(id: string) {
    const next = UNIT_CATEGORIES.find((item) => item.id === id) ?? UNIT_CATEGORIES[0];
    setCategoryId(next.id);
    setFromId(next.units[0].id);
    setToId(next.units[1]?.id ?? next.units[0].id);
  }

  return (
    <form data-testid="tool-units" className="space-y-4" onSubmit={(event) => event.preventDefault()}>
      <div className="flex flex-wrap gap-2">
        {UNIT_CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip"
            data-testid={`unit-${item.id}`}
            aria-pressed={item.id === category.id}
            onClick={() => selectCategory(item.id)}
          >
            {lang === "hi" ? item.hi : item.en}
          </button>
        ))}
      </div>
      <Field label={t(lang, "value")}>
        <TextInput data-testid="unit-value" inputMode="decimal" value={raw} onChange={(event) => setRaw(event.target.value)} />
      </Field>
      <div className="space-y-3">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">{t(lang, "fromUnit")}</span>
          <select data-testid="unit-from" className="field" value={from.id} onChange={(event) => setFromId(event.target.value)}>
            {category.units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {lang === "hi" ? unit.hi : unit.en}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn btn-ghost w-full"
          aria-label={t(lang, "swap")}
          onClick={() => {
            setFromId(to.id);
            setToId(from.id);
          }}
        >
          <ArrowLeftRight className="size-5" aria-hidden="true" />
          {t(lang, "swap")}
        </button>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">{t(lang, "toUnit")}</span>
          <select data-testid="unit-to" className="field" value={to.id} onChange={(event) => setToId(event.target.value)}>
            {category.units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {lang === "hi" ? unit.hi : unit.en}
              </option>
            ))}
          </select>
        </label>
      </div>
      {raw.trim() === "" ? null : converted !== null && amount !== null ? (
        <ResultCard
          lang={lang}
          primary={formatMeasure(converted)}
          lines={[`${formatMeasure(amount)} ${fromLabel}`]}
          shareText={`${formatMeasure(amount)} ${fromLabel} = ${formatMeasure(converted)} ${toLabel}`}
        />
      ) : (
        <p role="alert" className="text-sm text-danger">
          {t(lang, "errNumber")}
        </p>
      )}
    </form>
  );
}
