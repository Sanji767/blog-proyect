// src/components/bic/BicIndexPage.tsx
// Shared ES/EN index for /bic and /en/bic: every published bank with its
// verified BIC (or an honest "unconfirmed" label), from bankBic.ts.

import Link from "next/link";

import Container from "@/components/layout/Container";
import { getBankBic } from "@/lib/bankBic";
import { publishedBanks } from "@/lib/banks";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";
import { SITE_URL, toJsonLd } from "@/lib/seo";

const COPY = {
  es: {
    eyebrow: "Códigos BIC/SWIFT",
    titleA: "BIC/SWIFT de",
    titleB: "cada banco",
    intro:
      "El código BIC/SWIFT de los bancos que comparamos, verificado en la web oficial de cada entidad y con fecha de comprobación. Si un banco no publica su BIC en una fuente oficial, lo decimos en vez de inventarlo. Recuerda: dentro de SEPA, para transferencias en euros basta el IBAN.",
    unverified: "Sin verificar",
  },
  en: {
    eyebrow: "BIC/SWIFT codes",
    titleA: "BIC/SWIFT code of",
    titleB: "every bank",
    intro:
      "The BIC/SWIFT code of the banks we compare, verified on each bank's official website with a checked date. If a bank does not publish its BIC on an official source, we say so instead of inventing one. Remember: inside SEPA, euro transfers only need the IBAN.",
    unverified: "Unverified",
  },
} as const;

export default function BicIndexPage({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const pageUrl = `${SITE_URL}${withLocale("/bic", locale)}`;
  const banks = [...publishedBanks].sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: locale === "en" ? "Home" : "Inicio",
        item: `${SITE_URL}${locale === "en" ? "/en" : ""}`,
      },
      { "@type": "ListItem", position: 2, name: "BIC/SWIFT", item: pageUrl },
    ],
  };

  return (
    <section className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }}
      />
      <Container className="max-w-4xl space-y-10">
        <header className="space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
            {copy.eyebrow}
          </p>
          <h1 className="text-balance text-4xl font-black tracking-tight md:text-5xl">
            {copy.titleA}{" "}
            <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
              {copy.titleB}
            </span>
          </h1>
          <p className="mx-auto max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {copy.intro}
          </p>
        </header>

        <div className="grid gap-3 sm:grid-cols-2">
          {banks.map((bank) => {
            const entry = getBankBic(bank.slug);
            return (
              <Link
                key={bank.slug}
                href={withLocale(`/bic/${bank.slug}`, locale)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-soft transition-colors hover:border-primary/40"
              >
                <span className="font-bold tracking-tight">{bank.name}</span>
                {entry?.bic ? (
                  <span className="font-mono text-sm text-muted-foreground">
                    {entry.bic}
                  </span>
                ) : (
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {copy.unverified}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
