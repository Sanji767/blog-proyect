"use client";

// Shared pieces for the calculator tools (2026-12-15 improvement round):
// shareable URL sync, an elegant hand-rolled SVG chart, a bar comparison
// and the "best rate we track" note fed by src/lib/savingsRates.ts.

import { useEffect, useId, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Card } from "@/components/ui/card";
import { SAVINGS_RANKING, SAVINGS_RATES_AS_OF } from "@/lib/savingsRates";
import type { Locale } from "@/lib/i18n";

/**
 * Reflect the calculator inputs in the URL query string as they change
 * (debounced, history.replaceState — no reload, no history spam), so the
 * address bar always holds a shareable link to the current calculation.
 * The initial read-from-URL effect in each calculator runs first; the
 * debounce means the default values never overwrite incoming params.
 */
export function useUrlSync(params: Record<string, string>) {
  const serialized = JSON.stringify(params);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const entries = Object.entries(
        JSON.parse(serialized) as Record<string, string>,
      );
      const url = new URL(window.location.href);
      entries.forEach(([key, val]) => {
        if (!val) url.searchParams.delete(key);
        else url.searchParams.set(key, val);
      });
      window.history.replaceState(null, "", url.toString());
    }, 400);
    return () => window.clearTimeout(timer);
  }, [serialized]);
}

export type ChartSeries = {
  label: string;
  values: number[];
  tone?: "primary" | "mid" | "muted";
  dashed?: boolean;
  area?: boolean;
};

const TONE_STROKE: Record<NonNullable<ChartSeries["tone"]>, string> = {
  primary: "rgb(var(--primary))",
  mid: "#2e7d32",
  muted: "#9ca3af",
};

/**
 * Elegant line/area chart: deep-green primary series with a soft fill,
 * quiet gridlines with value labels, first/last x labels and a legend.
 * Responsive (viewBox), readable at mobile width, no clutter.
 */
export function ToolChart({
  series,
  xLabels,
  formatValue,
  ariaLabel,
}: {
  series: ChartSeries[];
  xLabels: [string, string];
  formatValue: (value: number) => string;
  ariaLabel: string;
}) {
  const gradientId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const width = 640;
  const height = 280;
  const pad = { top: 26, right: 14, bottom: 30, left: 14 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const all = series.flatMap((s) => s.values).filter(Number.isFinite);
  const rawMax = all.length ? Math.max(...all) : 1;
  const rawMin = all.length ? Math.min(...all) : 0;
  const lo = Math.min(0, rawMin);
  const hi = rawMax > lo ? rawMax * 1.04 : lo + 1;

  const x = (index: number, length: number) =>
    pad.left + (length <= 1 ? innerW : (index / (length - 1)) * innerW);
  const y = (value: number) =>
    pad.top + innerH - ((value - lo) / (hi - lo)) * innerH;

  const gridValues = [lo, lo + (hi - lo) / 2, hi / 1.04];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
        {series.map((s) => (
          <span
            key={s.label}
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className="h-1 w-6 rounded-full"
              style={{ backgroundColor: TONE_STROKE[s.tone ?? "primary"] }}
            />
            {s.label}
          </span>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        className="mt-3 h-auto w-full text-muted-foreground"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--primary))" stopOpacity="0.22" />
            <stop offset="100%" stopColor="rgb(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridValues.map((gv, i) => (
          <g key={i}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y(gv)}
              y2={y(gv)}
              stroke="currentColor"
              strokeOpacity={i === 0 ? 0.35 : 0.14}
              strokeWidth="1"
            />
            <text
              x={pad.left}
              y={y(gv) - 6}
              fontSize="12"
              fontWeight="600"
              fill="currentColor"
            >
              {formatValue(gv)}
            </text>
          </g>
        ))}

        {series.map((s) => {
          const pts = s.values.map(
            (v, i) => `${x(i, s.values.length).toFixed(1)},${y(v).toFixed(1)}`,
          );
          if (pts.length === 0) return null;
          const line = `M${pts.join(" L")}`;
          const stroke = TONE_STROKE[s.tone ?? "primary"];
          const last = s.values[s.values.length - 1];
          return (
            <g key={s.label}>
              {s.area ? (
                <path
                  d={`${line} L${x(s.values.length - 1, s.values.length).toFixed(1)},${y(lo).toFixed(1)} L${pad.left},${y(lo).toFixed(1)} Z`}
                  fill={`url(#${gradientId})`}
                  stroke="none"
                />
              ) : null}
              <path
                d={line}
                fill="none"
                stroke={stroke}
                strokeWidth={s.tone === "muted" ? 2 : 2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={s.dashed ? "6 5" : undefined}
              />
              <circle
                cx={x(s.values.length - 1, s.values.length)}
                cy={y(last)}
                r="4.5"
                fill={stroke}
                stroke="rgb(var(--background))"
                strokeWidth="2"
              />
            </g>
          );
        })}

        <text x={pad.left} y={height - 8} fontSize="12" fontWeight="600" fill="currentColor">
          {xLabels[0]}
        </text>
        <text
          x={width - pad.right}
          y={height - 8}
          fontSize="12"
          fontWeight="600"
          textAnchor="end"
          fill="currentColor"
        >
          {xLabels[1]}
        </text>
      </svg>
    </div>
  );
}

/** Simple elegant horizontal bar comparison (e.g. TIN vs TAE vs best rate). */
export function ToolBars({
  bars,
  formatValue,
}: {
  bars: { label: string; value: number; tone?: "primary" | "mid" | "muted" }[];
  formatValue: (value: number) => string;
}) {
  const max = Math.max(0.0001, ...bars.map((b) => Math.abs(b.value)));
  return (
    <div className="space-y-4">
      {bars.map((bar) => (
        <div key={bar.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-semibold text-muted-foreground">{bar.label}</span>
            <span className="font-black tracking-tight text-foreground">
              {formatValue(bar.value)}
            </span>
          </div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(2, (Math.abs(bar.value) / max) * 100)}%`,
                backgroundColor: TONE_STROKE[bar.tone ?? "primary"],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function titleCaseSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** The best standard savings rate we track today, from savingsRates.ts. */
export function bestTrackedRate(locale: Locale) {
  const top = SAVINGS_RANKING[0];
  const ratePct = Number.parseFloat(top.rate.replace("~", "").replace(",", "."));
  const asOf = new Date(`${SAVINGS_RATES_AS_OF}T00:00:00Z`).toLocaleDateString(
    locale === "en" ? "en-GB" : "es-ES",
    { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
  );
  return {
    name: titleCaseSlug(top.slug),
    ratePct: Number.isFinite(ratePct) ? ratePct : 0,
    rateLabel: top.rate,
    note: top.rateNote[locale],
    productType: top.productType[locale],
    asOf,
  };
}

/**
 * Card that connects a calculator result to the best real rate we track,
 * with a natural link to the bank comparison. The calculator composes the
 * sentence (children) with its own numbers.
 */
export function BestRateNote({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const best = bestTrackedRate(locale);
  return (
    <Card className="border-primary/25 bg-primary/5 p-7 dark:bg-primary/10">
      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary-text dark:text-primary-light">
        <Sparkles className="h-4 w-4" />
        {locale === "en" ? "With a real rate" : "Con una tasa real"}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-foreground md:text-base">
        {children}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {best.name} · {best.productType} · {best.note}.{" "}
        {locale === "en"
          ? `Rate checked ${best.asOf}; variable, may change.`
          : `Tasa comprobada el ${best.asOf}; variable, puede cambiar.`}
      </p>
      <Link
        href={locale === "en" ? "/en/bancos" : "/bancos"}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary-text underline-offset-4 hover:underline dark:text-primary-light"
      >
        {locale === "en"
          ? "Compare all the banks we track"
          : "Compara todos los bancos que seguimos"}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </Card>
  );
}
