"use client";

// Bank comparison list (ES + EN): search, honest filters, explicit sort.
// Data comes pre-built from bankComparisonData.ts (single source: banks.ts).
import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Search } from "lucide-react";

import type { BankComparisonItem } from "./bankComparisonData";

type Locale = "es" | "en";
type SortKey = "editorial" | "name" | "free";
type FilterKey =
  | "free"
  | "spanishIban"
  | "spanishSupport"
  | "multiCurrency"
  | "neobanco"
  | "tradicional";

const COPY = {
  es: {
    searchPlaceholder: "Buscar banco…",
    sortLabel: "Orden",
    sorts: {
      editorial: "Selección editorial",
      name: "Nombre (A–Z)",
      free: "Cuota 0 € confirmada primero",
    } as Record<SortKey, string>,
    filters: {
      free: "Cuota 0 € confirmada",
      spanishIban: "IBAN español",
      spanishSupport: "Soporte en español",
      multiCurrency: "Multidivisa",
      neobanco: "Neobancos",
      tradicional: "Bancos tradicionales",
    } as Record<FilterKey, string>,
    results: (n: number, total: number) =>
      n === total ? `${total} bancos` : `${n} de ${total} bancos`,
    clear: "Quitar filtros",
    empty: "Ningún banco cumple todos los filtros. Prueba a quitar alguno.",
    monthlyFee: "Cuota mensual",
    card: "Tarjeta",
    supportEs: "Soporte en español",
    yes: "Sí",
    no: "No",
    viewProfile: "Ver ficha",
    officialSite: "Web oficial",
    categories: {
      neobanco: "Neobanco",
      tradicional: "Banco tradicional",
      "cuenta-multidivisa": "Cuenta multidivisa",
      fintech: "Fintech",
    } as Record<string, string>,
    tags: {
      "sin-comisiones": "Sin comisiones",
      "tarjeta-fisica": "Tarjeta física",
      "tarjeta-virtual": "Tarjeta virtual",
      multidivisa: "Multidivisa",
      crypto: "Cripto",
      "para-freelancers": "Para freelancers",
      "para-empresa": "Para empresa",
      "no-residentes": "Acepta no residentes",
      espanol: "App en español",
      "iban-es": "IBAN ES",
      "iban-nl": "IBAN NL",
      "iban-de": "IBAN DE",
      "iban-lt": "IBAN LT",
      "iban-be": "IBAN BE",
      "seguro-depositos": "Depósitos protegidos",
      "soporte-24-7": "Soporte 24/7",
    } as Record<string, string>,
  },
  en: {
    searchPlaceholder: "Search banks…",
    sortLabel: "Sort",
    sorts: {
      editorial: "Editorial selection",
      name: "Name (A–Z)",
      free: "Confirmed €0 fee first",
    } as Record<SortKey, string>,
    filters: {
      free: "Confirmed €0 fee",
      spanishIban: "Spanish IBAN",
      spanishSupport: "Spanish support",
      multiCurrency: "Multi-currency",
      neobanco: "Neobanks",
      tradicional: "Traditional banks",
    } as Record<FilterKey, string>,
    results: (n: number, total: number) =>
      n === total ? `${total} banks` : `${n} of ${total} banks`,
    clear: "Clear filters",
    empty: "No bank matches all filters. Try removing one.",
    monthlyFee: "Monthly fee",
    card: "Card",
    supportEs: "Spanish support",
    yes: "Yes",
    no: "No",
    viewProfile: "View profile",
    officialSite: "Official site",
    categories: {
      neobanco: "Neobank",
      tradicional: "Traditional bank",
      "cuenta-multidivisa": "Multi-currency account",
      fintech: "Fintech",
    } as Record<string, string>,
    tags: {
      "sin-comisiones": "No fees",
      "tarjeta-fisica": "Physical card",
      "tarjeta-virtual": "Virtual card",
      multidivisa: "Multi-currency",
      crypto: "Crypto",
      "para-freelancers": "For freelancers",
      "para-empresa": "For business",
      "no-residentes": "Accepts non-residents",
      espanol: "App in Spanish",
      "iban-es": "ES IBAN",
      "iban-nl": "NL IBAN",
      "iban-de": "DE IBAN",
      "iban-lt": "LT IBAN",
      "iban-be": "BE IBAN",
      "seguro-depositos": "Protected deposits",
      "soporte-24-7": "24/7 support",
    } as Record<string, string>,
  },
} as const;

const FILTER_KEYS: FilterKey[] = [
  "free",
  "spanishIban",
  "spanishSupport",
  "multiCurrency",
  "neobanco",
  "tradicional",
];

function matchesFilter(bank: BankComparisonItem, key: FilterKey): boolean {
  switch (key) {
    case "free":
      return bank.freeConfirmed;
    case "spanishIban":
      return bank.spanishIban;
    case "spanishSupport":
      return bank.spanishSupport;
    case "multiCurrency":
      return bank.multiCurrency;
    case "neobanco":
      return bank.category === "neobanco";
    case "tradicional":
      return bank.category === "tradicional";
  }
}

export default function BankComparison({
  banks,
  locale,
}: {
  banks: BankComparisonItem[];
  locale: Locale;
}) {
  const copy = COPY[locale];
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Set<FilterKey>>(new Set());
  const [sort, setSort] = useState<SortKey>("editorial");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = banks.filter(
      (bank) =>
        (!q ||
          bank.name.toLowerCase().includes(q) ||
          bank.country.toLowerCase().includes(q)) &&
        [...active].every((key) => matchesFilter(bank, key)),
    );
    const sorted = [...filtered];
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "free")
      sorted.sort(
        (a, b) =>
          Number(b.freeConfirmed) - Number(a.freeConfirmed) ||
          a.priority - b.priority,
      );
    else sorted.sort((a, b) => a.priority - b.priority);
    return sorted;
  }, [banks, query, active, sort]);

  const toggle = (key: FilterKey) =>
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div>
      <div className="sticky top-20 z-30 -mx-4 border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur md:top-[5.5rem] md:mx-0 md:rounded-2xl md:border md:p-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary-accent"
          />
        </label>
        <div className="relative mt-2">
          <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {FILTER_KEYS.map((key) => {
              const on = active.has(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggle(key)}
                  aria-pressed={on}
                  className={
                    on
                      ? "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                      : "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary-accent"
                  }
                >
                  {on ? <Check className="h-3 w-3" /> : null}
                  {copy.filters[key]}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-background to-transparent md:hidden"
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <p className="flex min-w-0 items-center gap-2.5">
            <span className="whitespace-nowrap font-medium text-foreground">
              {copy.results(visible.length, banks.length)}
            </span>
            {active.size > 0 || query ? (
              <button
                type="button"
                onClick={() => {
                  setActive(new Set());
                  setQuery("");
                }}
                className="whitespace-nowrap font-semibold text-primary-text underline underline-offset-2"
              >
                {copy.clear}
              </button>
            ) : null}
          </p>
          <label className="flex shrink-0 items-center gap-1.5">
            <span className="hidden sm:inline">{copy.sortLabel}:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label={copy.sortLabel}
              className="h-8 max-w-[9.5rem] rounded-full border border-border bg-card px-2.5 text-xs font-medium text-foreground outline-none focus:border-primary-accent sm:max-w-none"
            >
              {(Object.keys(copy.sorts) as SortKey[]).map((key) => (
                <option key={key} value={key}>
                  {copy.sorts[key]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          {copy.empty}
        </p>
      ) : (
        <section className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((bank) => (
            <BankCard key={bank.slug} bank={bank} locale={locale} />
          ))}
        </section>
      )}
    </div>
  );
}

function BankCard({
  bank,
  locale,
}: {
  bank: BankComparisonItem;
  locale: Locale;
}) {
  const copy = COPY[locale];
  const detailUrl =
    locale === "en" ? `/en/bancos/${bank.slug}` : `/bancos/${bank.slug}`;
  const chips = [
    copy.categories[bank.category] ?? bank.category,
    ...bank.tags
      .filter((t) => !t.startsWith("iban-"))
      .slice(0, 2)
      .map((t) => copy.tags[t] ?? t),
  ];

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
      <header className="flex items-center gap-3">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-border bg-white">
          <Image
            src={bank.logo}
            alt={bank.name}
            fill
            sizes="44px"
            className="object-contain p-1"
          />
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-display text-lg font-bold tracking-tight text-foreground">
            {bank.name}
          </h2>
          <p className="truncate text-xs text-muted-foreground">
            {bank.country} · IBAN {bank.ibanPrefixes.join(" · ")}
          </p>
        </div>
      </header>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {bank.tagline}
      </p>

      <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-sm">
        <Fact
          label={copy.monthlyFee}
          value={bank.monthlyFee}
          highlight={bank.freeConfirmed}
        />
        <Fact label={copy.card} value={bank.cardType} />
        <Fact
          label={copy.supportEs}
          value={bank.spanishSupport ? copy.yes : copy.no}
          highlight={bank.spanishSupport}
        />
      </dl>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <span
            key={chip}
            className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground"
          >
            {chip}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center gap-2 pt-5">
        <Link
          href={detailUrl}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          {copy.viewProfile}
          <ArrowRight className="h-4 w-4" />
        </Link>
        <a
          href={bank.website}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-border px-4 text-sm font-medium text-foreground hover:border-primary-accent"
        >
          {copy.officialSite}
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
        </a>
      </div>
    </article>
  );
}

function Fact({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd
        className={`min-w-0 break-words text-right text-[13px] ${
          highlight
            ? "font-semibold text-primary-text"
            : "font-medium text-foreground"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
