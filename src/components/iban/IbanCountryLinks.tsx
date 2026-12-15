"use client";

// src/components/iban/IbanCountryLinks.tsx
// Searchable country index under the main IBAN validator, linking to
// the per-country pages (/iban/es, /en/iban/nl, ...). Data from
// src/lib/ibanCountries.ts — single source of truth.

import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import Container from "@/components/layout/Container";
import { IBAN_COUNTRIES, type IbanCountryData } from "@/lib/ibanCountries";

export default function IbanCountryLinks({ locale }: { locale: "es" | "en" }) {
  const es = locale === "es";
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (c: IbanCountryData) =>
      !q ||
      c.code.toLowerCase().includes(q) ||
      c.nameEs.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.currency.toLowerCase().includes(q);
    const all = IBAN_COUNTRIES.filter(match);
    return [
      {
        title: es ? "SEPA en euros" : "SEPA in euros",
        items: all.filter((c) => c.sepa === "yes" && c.currency === "EUR"),
      },
      {
        title: es
          ? "SEPA con otra moneda o incorporación reciente"
          : "SEPA in other currencies or recently joined",
        items: all.filter(
          (c) => c.sepa === "recent" || (c.sepa === "yes" && c.currency !== "EUR"),
        ),
      },
      {
        title: es ? "Fuera de SEPA" : "Outside SEPA",
        items: all.filter((c) => c.sepa === "no"),
      },
    ].filter((g) => g.items.length > 0);
  }, [query, es]);

  return (
    <Container className="mt-4 max-w-5xl">
      <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
        {es ? "IBAN por país" : "IBAN by country"}
      </h2>
      <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
        {es
          ? "Cada país tiene su longitud y su estructura. Entra en el tuyo para ver el formato paso a paso, un ejemplo válido, qué bancos emiten ese IBAN y un comprobador específico."
          : "Every country has its own length and structure. Open yours for the format step by step, a valid example, which banks issue that IBAN and a dedicated checker."}
      </p>

      <label className="mt-6 flex max-w-md items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-soft">
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={es ? "Busca un país o código…" : "Search a country or code…"}
          aria-label={es ? "Buscar país" : "Search country"}
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
      </label>

      {groups.map((group) => (
        <section key={group.title} className="mt-10">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            {group.title} · {group.items.length}
          </h3>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((country) => {
              const slug = country.code.toLowerCase();
              return (
                <li key={country.code}>
                  <Link
                    href={es ? `/iban/${slug}` : `/en/iban/${slug}`}
                    className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition-colors hover:border-primary"
                  >
                    <span
                      aria-hidden
                      className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-base font-black tracking-widest text-accent"
                    >
                      {country.code}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-foreground">
                        {es ? country.nameEs : country.nameEn}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {country.length}{" "}
                        {es ? "caracteres" : "characters"} · {country.currency}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {groups.length === 0 ? (
        <p className="mt-8 text-muted-foreground">
          {es
            ? "Ningún país coincide con esa búsqueda."
            : "No country matches that search."}
        </p>
      ) : null}

      <p className="mt-10 max-w-3xl leading-relaxed text-muted-foreground">
        {es ? (
          <>
            ¿Tienes una web o un blog?{" "}
            <Link
              href="/herramientas/widget-iban"
              className="font-semibold text-foreground underline-offset-4 hover:underline"
            >
              Incrusta este comprobador de IBAN gratis
            </Link>{" "}
            con un iframe, sin cookies ni rastreo para tus visitantes.
          </>
        ) : (
          <>
            Run a website or blog?{" "}
            <Link
              href="/en/herramientas/iban-widget"
              className="font-semibold text-foreground underline-offset-4 hover:underline"
            >
              Embed this IBAN checker for free
            </Link>{" "}
            with an iframe, no cookies or tracking for your visitors.
          </>
        )}
      </p>
    </Container>
  );
}
