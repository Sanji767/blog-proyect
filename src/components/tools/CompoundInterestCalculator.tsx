"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, Copy, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import {
  BestRateNote,
  ToolChart,
  bestTrackedRate,
  useUrlSync,
  SliderField,
  StickyResultBar,
  VerdictNote,
  ToolExport,
} from "@/components/tools/toolShared";

type ContributionTiming = "start" | "end";

type SchedulePoint = {
  year: number;
  balance: number;
  contributed: number;
};

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function parseNumber(value: string, fallback: number): number {
  const normalized = value.replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function buildShareUrl(params: Record<string, string>): string {
  const url = new URL(window.location.href);
  Object.entries(params).forEach(([key, val]) => {
    if (!val) url.searchParams.delete(key);
    else url.searchParams.set(key, val);
  });
  return url.toString();
}

export default function CompoundInterestCalculator() {
  const { locale } = useLocale();
  const [principal, setPrincipal] = useState("1000");
  const [monthlyContribution, setMonthlyContribution] = useState("100");
  const [annualReturn, setAnnualReturn] = useState("7");
  const [years, setYears] = useState("10");
  const [inflation, setInflation] = useState("2.5");
  const [timing, setTiming] = useState<ContributionTiming>("end");
  const [toast, setToast] = useState<string | null>(null);

  const intlLocale = locale === "en" ? "en-US" : "es-ES";

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }),
    [intlLocale],
  );

  const percentFormatter = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [intlLocale],
  );

  const formatCurrency = (value: number) => currencyFormatter.format(value);
  const formatPercent = (value: number) => percentFormatter.format(value / 100);

  const copy =
    locale === "en"
      ? {
          badge: "Calculator",
          title: "Compound interest, contributions and",
          titleAccent: "real value",
          desc:
            "Project how much you can accumulate with monthly contributions. Includes inflation adjustment to estimate real purchasing power.",
          initial: "Initial principal",
          monthly: "Monthly contribution",
          annual: "Annual return",
          horizon: "Horizon",
          years: "years",
          copyLink: "Copy link with my calculation",
          reset: "Reset",
          linkCopied: "Link copied.",
          resetDone: "Values reset.",
          principalLabel: "Initial principal (€)",
          monthlyLabel: "Monthly contribution (€)",
          returnLabel: "Annual return (%)",
          yearsLabel: "Years",
          inflationLabel: "Inflation (%)",
          contribTiming: "Contribution timing",
          endOfMonth: "end of month",
          startOfMonth: "start of month",
          nominalResult: "Nominal result",
          contributed: "Contributed",
          interest: "Interest",
          realResult: "Real result",
          adjustedByInflation: "Adjusted for inflation",
          evolution: "Trend",
          curveNote: "Estimated balance curve per year.",
          tableTitle: "Yearly table",
          tableDesc: "Approximate values. Not financial advice.",
          year: "Year",
          balance: "Balance",
        }
      : {
          badge: "Calculadora",
          title: "Interés compuesto, aportaciones y",
          titleAccent: "valor real",
          desc:
            "Proyecta cuánto puedes acumular con aportaciones mensuales. Incluye ajuste por inflación para ver el poder adquisitivo real.",
          initial: "Capital inicial",
          monthly: "Aportación mensual",
          annual: "Rentabilidad anual",
          horizon: "Horizonte",
          years: "años",
          copyLink: "Copiar enlace con mi cálculo",
          reset: "Reset",
          linkCopied: "Enlace copiado.",
          resetDone: "Valores restablecidos.",
          principalLabel: "Capital inicial (€)",
          monthlyLabel: "Aportación mensual (€)",
          returnLabel: "Rentabilidad anual (%)",
          yearsLabel: "Años",
          inflationLabel: "Inflación anual (%)",
          contribTiming: "Aportación",
          endOfMonth: "al final del mes",
          startOfMonth: "al inicio del mes",
          nominalResult: "Resultado nominal",
          contributed: "Aportado",
          interest: "Interés",
          realResult: "Resultado real",
          adjustedByInflation: "Ajustado por inflación",
          evolution: "Evolución",
          curveNote: "Curva del balance estimado por año.",
          tableTitle: "Tabla por año",
          tableDesc: "Valores aproximados. No es asesoramiento financiero.",
          year: "Año",
          balance: "Balance",
        };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("p");
    const m = params.get("m");
    const r = params.get("r");
    const y = params.get("y");
    const i = params.get("i");
    const t = params.get("t");

    if (p) setPrincipal(p);
    if (m) setMonthlyContribution(m);
    if (r) setAnnualReturn(r);
    if (y) setYears(y);
    if (i) setInflation(i);
    if (t === "start" || t === "end") setTiming(t);
  }, []);

  useUrlSync({
    p: principal,
    m: monthlyContribution,
    r: annualReturn,
    y: years,
    i: inflation,
    t: timing,
  });

  const computed = useMemo(() => {
    const principalValue = clampNumber(parseNumber(principal, 0), 0, 10_000_000);
    const monthlyValue = clampNumber(parseNumber(monthlyContribution, 0), 0, 1_000_000);
    const annualReturnValue = clampNumber(parseNumber(annualReturn, 0), -50, 80);
    const yearsValue = clampNumber(parseNumber(years, 10), 1, 60);
    const inflationValue = clampNumber(parseNumber(inflation, 0), 0, 30);

    const months = Math.round(yearsValue * 12);
    const monthlyRate = annualReturnValue / 100 / 12;

    let balance = principalValue;
    let contributed = principalValue;
    const schedule: SchedulePoint[] = [];

    for (let month = 1; month <= months; month += 1) {
      if (timing === "start" && monthlyValue > 0) {
        balance += monthlyValue;
        contributed += monthlyValue;
      }

      balance *= 1 + monthlyRate;

      if (timing === "end" && monthlyValue > 0) {
        balance += monthlyValue;
        contributed += monthlyValue;
      }

      if (month % 12 === 0) {
        schedule.push({
          year: month / 12,
          balance,
          contributed,
        });
      }
    }

    const finalBalance = balance;
    const totalContributed = contributed;
    const totalInterest = finalBalance - totalContributed;

    const inflationFactor = Math.pow(1 + inflationValue / 100, yearsValue);
    const finalRealValue = finalBalance / inflationFactor;
    const finalReal = inflationValue > 0 ? finalRealValue : undefined;
    const totalRealGain =
      inflationValue > 0 ? finalRealValue - totalContributed / inflationFactor : undefined;

    return {
      principalValue,
      monthlyValue,
      annualReturnValue,
      yearsValue,
      inflationValue,
      schedule,
      finalBalance,
      totalContributed,
      totalInterest,
      finalReal,
      totalRealGain,
    };
  }, [annualReturn, inflation, monthlyContribution, principal, timing, years]);

  const best = bestTrackedRate(locale);
  const bestFinal = (() => {
    const months = Math.round(computed.yearsValue * 12);
    const monthlyRate = best.ratePct / 100 / 12;
    let balance = computed.principalValue;
    for (let month = 1; month <= months; month += 1) {
      if (timing === "start") balance += computed.monthlyValue;
      balance *= 1 + monthlyRate;
      if (timing === "end") balance += computed.monthlyValue;
    }
    return balance;
  })();
  const summaryRows = [
    { label: copy.initial, value: formatCurrency(computed.principalValue) },
    { label: copy.monthly, value: formatCurrency(computed.monthlyValue) },
    { label: copy.annual, value: formatPercent(computed.annualReturnValue) },
    { label: copy.horizon, value: `${computed.yearsValue} ${copy.years}` },
  ];

  const copyShareLink = async () => {
    const shareUrl = buildShareUrl({
      p: principal,
      m: monthlyContribution,
      r: annualReturn,
      y: years,
      i: inflation,
      t: timing,
    });
    await navigator.clipboard.writeText(shareUrl);
    setToast(copy.linkCopied);
    window.setTimeout(() => setToast(null), 1800);
  };

  const reset = () => {
    setPrincipal("1000");
    setMonthlyContribution("100");
    setAnnualReturn("7");
    setYears("10");
    setInflation("2.5");
    setTiming("end");
    setToast(copy.resetDone);
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div className="space-y-10">
      <Card className="relative overflow-hidden rounded-2xl bg-secondary p-8 text-secondary-foreground shadow-soft md:p-10">
        <div className="pointer-events-none absolute -top-32 -right-32 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/12 bg-secondary-foreground/5 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-primary-light">
              <BarChart3 className="h-4 w-4" />
              {copy.badge}
            </div>

            <h2 className="text-balance text-3xl font-black tracking-tight md:text-4xl">
              {copy.title}{" "}
              <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
                {copy.titleAccent}
              </span>
              .
            </h2>

            <p className="text-sm leading-relaxed text-secondary-foreground/80 md:text-base">
              {copy.desc}
            </p>

            <dl className="grid gap-2 text-sm">
              {summaryRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3">
                  <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary-foreground/70">
                    {row.label}
                  </dt>
                  <dd className="font-semibold text-secondary-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={copyShareLink} className="gap-2">
                <Copy className="h-4 w-4" />
                {copy.copyLink}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={reset}
                className="gap-2 border-secondary-foreground/20 text-secondary-foreground hover:border-secondary-foreground/35 hover:bg-secondary-foreground/5"
              >
                <RotateCcw className="h-4 w-4" />
                {copy.reset}
              </Button>
            </div>

            {toast ? (
              <p className="text-xs font-semibold text-secondary-foreground/70">
                {toast}
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-secondary-foreground/12 bg-secondary-foreground/5 p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <SliderField id="principal" label={copy.principalLabel} value={principal} onChange={setPrincipal} min={0} max={100000} step={500} presets={[{ label: "0 €", value: "0" }, { label: "1.000 €", value: "1000" }, { label: "5.000 €", value: "5000" }, { label: "10.000 €", value: "10000" }, { label: "25.000 €", value: "25000" }]} />

              <SliderField id="monthly" label={copy.monthlyLabel} value={monthlyContribution} onChange={setMonthlyContribution} min={0} max={2000} step={25} presets={[{ label: "50 €", value: "50" }, { label: "100 €", value: "100" }, { label: "200 €", value: "200" }, { label: "500 €", value: "500" }]} />

              <SliderField id="return" label={copy.returnLabel} value={annualReturn} onChange={setAnnualReturn} min={0} max={12} step={0.1} presets={[{ label: "2.8 %", value: "2.8" }, { label: "4 %", value: "4" }, { label: "7 %", value: "7" }, { label: "10 %", value: "10" }]} />

              <SliderField id="years" label={copy.yearsLabel} value={years} onChange={setYears} min={1} max={40} step={1} presets={[{ label: "10", value: "10" }, { label: "20", value: "20" }, { label: "30", value: "30" }, { label: "40", value: "40" }]} />

              <SliderField id="inflation" label={copy.inflationLabel} value={inflation} onChange={setInflation} min={0} max={8} step={0.1} presets={[{ label: "2 %", value: "2" }, { label: "2.5 %", value: "2.5" }, { label: "3 %", value: "3" }, { label: "4 %", value: "4" }]} className="sm:col-span-2" />

              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary-foreground/70">
                  {copy.contribTiming}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      { id: "end", label: copy.endOfMonth },
                      { id: "start", label: copy.startOfMonth },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTiming(opt.id)}
                      className={cn(
                        "rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                        timing === opt.id
                          ? "border-secondary bg-accent text-accent-foreground"
                          : "border-secondary-foreground/15 bg-secondary-foreground/5 text-secondary-foreground hover:border-secondary-foreground/25"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            {copy.nominalResult}
          </p>
          <p className="mt-3 text-3xl font-black tracking-tight text-foreground">
            {formatCurrency(computed.finalBalance)}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {copy.contributed}: {formatCurrency(computed.totalContributed)} ·{" "}
            {copy.interest}:{" "}
            <span className="font-semibold text-foreground">
              {formatCurrency(computed.totalInterest)}
            </span>
          </p>
        </Card>

        <Card className="p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            {copy.realResult}
          </p>
          <p className="mt-3 text-3xl font-black tracking-tight text-foreground">
            {computed.finalReal !== undefined
              ? formatCurrency(computed.finalReal)
              : "—"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {copy.adjustedByInflation} ({formatPercent(computed.inflationValue)}).
          </p>
        </Card>

      </div>

      <Card className="p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          {copy.evolution}
        </p>
        <div className="mt-4">
          <ToolChart
            ariaLabel={copy.curveNote}
            formatValue={formatCurrency}
            xLabels={[
              locale === "en" ? "Year 0" : "Año 0",
              `${locale === "en" ? "Year" : "Año"} ${computed.yearsValue}`,
            ]}
            series={[
              {
                label: copy.balance,
                tone: "primary",
                area: true,
                values: [
                  computed.principalValue,
                  ...computed.schedule.map((p) => p.balance),
                ],
              },
              {
                label: copy.contributed,
                tone: "mid",
                dashed: true,
                values: [
                  computed.principalValue,
                  ...computed.schedule.map((p) => p.contributed),
                ],
              },
            ]}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{copy.curveNote}</p>
      </Card>

      <BestRateNote locale={locale}>
        {locale === "en"
          ? `With the best rate we track today (${best.name}, ${best.rateLabel} a year), the same plan would end with ${formatCurrency(bestFinal)} in ${computed.yearsValue} years, instead of ${formatCurrency(computed.finalBalance)} at your ${formatPercent(computed.annualReturnValue)} return.`
          : `Con la mejor tasa que seguimos hoy (${best.name}, ${best.rateLabel} anual), tu mismo plan terminaría con ${formatCurrency(bestFinal)} en ${computed.yearsValue} años, frente a ${formatCurrency(computed.finalBalance)} con tu rentabilidad del ${formatPercent(computed.annualReturnValue)}.`}
      </BestRateNote>

      <Card className="overflow-hidden">
        <div className="border-b border-border/60 p-6">
          <h3 className="text-lg font-black tracking-tight">{copy.tableTitle}</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {copy.tableDesc}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-background/60 text-xs uppercase text-muted-foreground">
                <th className="px-6 py-3">{copy.year}</th>
                <th className="px-6 py-3">{copy.contributed}</th>
                <th className="px-6 py-3">{copy.balance}</th>
                <th className="px-6 py-3">{copy.interest}</th>
              </tr>
            </thead>
            <tbody>
              {computed.schedule.map((p) => {
                const interest = p.balance - p.contributed;
                return (
                  <tr key={p.year} className="border-b border-border/40 last:border-0">
                    <td className="px-6 py-3 font-semibold">{p.year}</td>
                    <td className="px-6 py-3">{formatCurrency(p.contributed)}</td>
                    <td className="px-6 py-3 font-semibold">
                      {formatCurrency(p.balance)}
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {formatCurrency(interest)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <VerdictNote>
        {locale === "en"
          ? `Contributing ${formatCurrency(computed.monthlyValue)} a month for ${computed.yearsValue} years at ${formatPercent(computed.annualReturnValue)} grows to ${formatCurrency(computed.finalBalance)}: you put in ${formatCurrency(computed.totalContributed)} and compound interest adds ${formatCurrency(computed.totalInterest)}.`
          : `Aportando ${formatCurrency(computed.monthlyValue)} al mes durante ${computed.yearsValue} años al ${formatPercent(computed.annualReturnValue)} llegas a ${formatCurrency(computed.finalBalance)}: pones ${formatCurrency(computed.totalContributed)} y el interés compuesto añade ${formatCurrency(computed.totalInterest)}.`}
      </VerdictNote>

      <ToolExport
        locale={locale}
        csvFilename="finanzaseu-interes-compuesto.csv"
        csvRows={[
          [copy.year, copy.contributed, copy.balance, copy.interest],
          ...computed.schedule.map((p) => [p.year, p.contributed.toFixed(2), p.balance.toFixed(2), (p.balance - p.contributed).toFixed(2)]),
        ]}
        copyText={
          locale === "en"
            ? `Compound interest: ${formatCurrency(computed.principalValue)} + ${formatCurrency(computed.monthlyValue)}/month for ${computed.yearsValue} years at ${formatPercent(computed.annualReturnValue)} = ${formatCurrency(computed.finalBalance)}. Calculated at finanzaseu.com`
            : `Interés compuesto: ${formatCurrency(computed.principalValue)} + ${formatCurrency(computed.monthlyValue)}/mes durante ${computed.yearsValue} años al ${formatPercent(computed.annualReturnValue)} = ${formatCurrency(computed.finalBalance)}. Calculado en finanzaseu.com`
        }
      />

      <StickyResultBar
        label={copy.nominalResult}
        value={formatCurrency(computed.finalBalance)}
        detail={`${copy.contributed}: ${formatCurrency(computed.totalContributed)}`}
      />
    </div>
  );
}
