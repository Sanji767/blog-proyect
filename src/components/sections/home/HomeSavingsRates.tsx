// src/components/sections/home/HomeSavingsRates.tsx
// Homepage "best savings rates" data block: top 5 of the shared ranking in
// src/lib/savingsRates.ts (standard EUR rates from the bank fichas, never
// invented), each row linking to the bank's profile. The verified date is
// the ranking's real last-checked date.
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";

import Container from "@/components/layout/Container";
import { banks } from "@/lib/banks";
import { withLocale, type Locale } from "@/lib/i18n";
import { SAVINGS_RANKING, SAVINGS_RATES_AS_OF } from "@/lib/savingsRates";
import { formatIsoYmdToEnDate, formatIsoYmdToEsDate } from "@/lib/seo";

const COPY = {
  es: {
    kicker: "Datos verificados",
    title: "Mejores tasas de ahorro",
    desc: "Tipos estándar en euros (las promos van en la nota de cada entidad) de las fichas de FinanzasEU. Los tipos son variables: verifica siempre el tipo vigente en la web oficial de cada entidad.",
    verified: (date: string) => `Verificado el ${date}`,
    colBank: "Entidad",
    colRate: "Tipo estándar (EUR)",
    colNote: "Condición",
    viewProfile: "Ver ficha",
    fullRanking: "Ver ranking completo",
  },
  en: {
    kicker: "Verified data",
    title: "Best savings rates",
    desc: "Standard euro rates (promos are noted per provider) from the FinanzasEU bank profiles. Rates are variable: always check the current rate on each provider's official website.",
    verified: (date: string) => `Verified ${date}`,
    colBank: "Provider",
    colRate: "Standard rate (EUR)",
    colNote: "Condition",
    viewProfile: "View profile",
    fullRanking: "See the full ranking",
  },
} as const;

export default function HomeSavingsRates({
  locale = "es",
}: {
  locale?: Locale;
}) {
  const copy = COPY[locale];
  const verifiedLabel =
    locale === "en"
      ? formatIsoYmdToEnDate(SAVINGS_RATES_AS_OF)
      : formatIsoYmdToEsDate(SAVINGS_RATES_AS_OF);

  const rows = SAVINGS_RANKING.slice(0, 5).map((entry) => ({
    ...entry,
    bank: banks.find((b) => b.slug === entry.slug),
  }));

  return (
    <section className="py-16 md:py-24">
      <Container>
        <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
              {copy.kicker}
            </p>
            <h2 className="text-balance text-3xl font-black tracking-tight md:text-5xl">
              {copy.title}
            </h2>
            <p className="max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">
              {copy.desc}
            </p>
          </div>

          {verifiedLabel ? (
            <p className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border bg-muted px-4 py-2 text-xs font-semibold text-foreground md:self-auto">
              <ShieldCheck className="h-4 w-4 text-primary-text" />
              {copy.verified(verifiedLabel)}
            </p>
          ) : null}
        </header>

        <div className="mt-10 overflow-hidden rounded-xl border border-border bg-card shadow-soft">
          <div className="hidden grid-cols-[3rem_1.2fr_1fr_1.6fr_auto] items-center gap-4 border-b border-border bg-muted/60 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground md:grid">
            <span>#</span>
            <span>{copy.colBank}</span>
            <span>{copy.colRate}</span>
            <span>{copy.colNote}</span>
            <span aria-hidden="true" />
          </div>

          <ol className="divide-y divide-border">
            {rows.map((row, index) => (
              <li key={row.slug}>
                <Link
                  href={withLocale(`/bancos/${row.slug}`, locale)}
                  className="group grid grid-cols-[2.25rem_1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-5 transition-colors hover:bg-muted/50 md:grid-cols-[3rem_1.2fr_1fr_1.6fr_auto] md:px-6"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent font-display text-sm font-bold text-accent-foreground">
                    {index + 1}
                  </span>

                  <span className="min-w-0">
                    <span className="block truncate font-display text-lg font-bold tracking-tight text-foreground group-hover:underline group-hover:underline-offset-4">
                      {row.bank?.name ?? row.slug}
                    </span>
                    <span className="block text-xs text-muted-foreground md:hidden">
                      {row.productType[locale]}
                    </span>
                  </span>

                  <span className="font-display text-2xl font-black tracking-tight text-primary-text md:text-3xl">
                    {row.rate}
                  </span>

                  <span className="col-span-3 text-sm leading-relaxed text-muted-foreground md:col-span-1">
                    {row.rateNote[locale]}
                    <span className="mt-0.5 hidden text-xs md:block">
                      {row.productType[locale]}
                    </span>
                  </span>

                  <span className="hidden items-center gap-1 text-sm font-semibold text-primary-text md:inline-flex">
                    {copy.viewProfile}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6">
          <Link
            href={withLocale("/comparativa", locale)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary-text hover:underline hover:underline-offset-4"
          >
            {copy.fullRanking}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
