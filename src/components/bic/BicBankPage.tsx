// src/components/bic/BicBankPage.tsx
// Shared ES/EN body for /bic/[bank] and /en/bic/[bank]. BIC data comes
// from src/lib/bankBic.ts (official-source verified, dated); IBAN
// countries from src/lib/banks.ts. Unverified BICs are stated honestly.

import Link from "next/link";
import { ArrowRight, Landmark, ShieldCheck } from "lucide-react";

import CopyBicButton from "@/components/bic/CopyBicButton";
import Container from "@/components/layout/Container";
import FreshnessNote from "@/components/trust/FreshnessNote";
import { getBankBic } from "@/lib/bankBic";
import { getIbanPrefixes, publishedBanks, type Bank } from "@/lib/banks";
import { getIbanCountry } from "@/lib/ibanCountries";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";
import { SITE_URL, toJsonLd } from "@/lib/seo";

export function bicBankTitle(bank: Bank, locale: Locale): string {
  const entry = getBankBic(bank.slug);
  if (locale === "en") {
    return entry?.bic
      ? `${bank.name} BIC/SWIFT code: ${entry.bic}`
      : `${bank.name} BIC/SWIFT code`;
  }
  return entry?.bic
    ? `Código BIC/SWIFT de ${bank.name}: ${entry.bic}`
    : `Código BIC/SWIFT de ${bank.name}`;
}

export function bicBankDescription(bank: Bank, locale: Locale): string {
  const entry = getBankBic(bank.slug);
  if (locale === "en") {
    return entry?.bic
      ? `The BIC/SWIFT code of ${bank.name} is ${entry.bic}, verified on the bank's official site. When you need it, SEPA vs international transfers, and the bank's IBAN countries.`
      : `${bank.name} does not publish a BIC we could verify on its official site. What to use instead for SEPA and international transfers, explained honestly.`;
  }
  return entry?.bic
    ? `El código BIC/SWIFT de ${bank.name} es ${entry.bic}, verificado en la web oficial del banco. Cuándo lo necesitas, SEPA frente a transferencias internacionales y países IBAN del banco.`
    : `${bank.name} no publica un BIC que hayamos podido verificar en su web oficial. Qué usar en su lugar para transferencias SEPA e internacionales, explicado con honestidad.`;
}

const COPY = {
  es: {
    eyebrow: "Código BIC/SWIFT",
    bicOf: (name: string) => `BIC/SWIFT de ${name}`,
    entity: "Entidad",
    unverifiedTitle: "Sin BIC verificado en fuente oficial",
    unverifiedBody: (name: string) =>
      `No hemos encontrado el código BIC de ${name} publicado en su web oficial, así que no lo inventamos. Para transferencias SEPA en euros normalmente basta el IBAN; para una transferencia internacional, pide el BIC a ${name} o cópialo de tu extracto o de la app del banco antes de enviar dinero.`,
    whatTitle: "Qué es el código BIC/SWIFT",
    whatBody:
      "El BIC (Bank Identifier Code), también llamado código SWIFT, identifica al banco en transferencias internacionales. Tiene 8 u 11 caracteres: 4 del banco, 2 del país, 2 de la localidad y, opcionalmente, 3 de la sucursal (XXX significa oficina principal).",
    whenTitle: "Cuándo lo necesitas",
    whenBody:
      "Dentro de la zona SEPA, para transferencias en euros basta el IBAN: el BIC no es necesario y ningún banco puede exigirte uno de un país SEPA concreto. El BIC se pide en transferencias internacionales fuera de SEPA, en otras divisas, o cuando el banco emisor está fuera de Europa.",
    ibanTitle: "Países IBAN de este banco",
    ibanBody: (name: string) =>
      `${name} emite IBAN de estos países. Pulsa en cada uno para ver el formato, la longitud y cómo comprobar un IBAN de ese país.`,
    relatedTitle: "Otros bancos",
    profileCta: (name: string) => `Ficha completa de ${name}`,
    assistantCta: "¿Qué banco me acepta?",
    comparisonCta: "Comparar los bancos",
    allBicCta: "Todos los códigos BIC",
    sourceLabel: "Fuente oficial",
    faqTitle: "Preguntas frecuentes",
  },
  en: {
    eyebrow: "BIC/SWIFT code",
    bicOf: (name: string) => `${name} BIC/SWIFT`,
    entity: "Entity",
    unverifiedTitle: "No BIC verified on an official source",
    unverifiedBody: (name: string) =>
      `We could not find ${name}'s BIC code published on its official website, so we do not invent one. For SEPA euro transfers the IBAN is normally enough; for an international transfer, ask ${name} for the BIC or copy it from your statement or banking app before sending money.`,
    whatTitle: "What a BIC/SWIFT code is",
    whatBody:
      "The BIC (Bank Identifier Code), also called the SWIFT code, identifies the bank in international transfers. It has 8 or 11 characters: 4 for the bank, 2 for the country, 2 for the location and, optionally, 3 for the branch (XXX means head office).",
    whenTitle: "When you need it",
    whenBody:
      "Inside the SEPA area, euro transfers only need the IBAN: the BIC is not required and no bank may demand one from a specific SEPA country. The BIC is asked for international transfers outside SEPA, in other currencies, or when the sending bank is outside Europe.",
    ibanTitle: "This bank's IBAN countries",
    ibanBody: (name: string) =>
      `${name} issues IBANs from these countries. Tap each one for the format, length and how to check an IBAN from that country.`,
    relatedTitle: "Other banks",
    profileCta: (name: string) => `Full ${name} profile`,
    assistantCta: "Which bank will accept me?",
    comparisonCta: "Compare the banks",
    allBicCta: "All BIC codes",
    sourceLabel: "Official source",
    faqTitle: "Frequently asked questions",
  },
} as const;

export default function BicBankPage({
  bank,
  locale,
}: {
  bank: Bank;
  locale: Locale;
}) {
  const copy = COPY[locale];
  const entry = getBankBic(bank.slug);
  const pageUrl = `${SITE_URL}${withLocale(`/bic/${bank.slug}`, locale)}`;
  const prefixes = getIbanPrefixes(bank);
  const related = publishedBanks
    .filter((b) => b.slug !== bank.slug && getBankBic(b.slug)?.bic)
    .slice(0, 6);

  const faqs =
    locale === "en"
      ? [
          {
            q: `What is the BIC/SWIFT code of ${bank.name}?`,
            a: entry?.bic
              ? `The BIC/SWIFT code of ${bank.name} (${entry.entityEn}) is ${entry.bic}, verified on the bank's official site.`
              : `${bank.name} does not publish a BIC we could verify on its official website. For SEPA transfers the IBAN is enough; for international transfers, confirm the BIC with the bank before sending.`,
          },
          {
            q: "Do I need the BIC for a SEPA transfer?",
            a: "No. Inside SEPA, euro transfers only need the IBAN. The BIC is used for international transfers outside SEPA or in other currencies.",
          },
          {
            q: "What does XXX at the end of a BIC mean?",
            a: "XXX means the head office. An 8-character BIC and the same code ending in XXX identify the same bank.",
          },
        ]
      : [
          {
            q: `¿Cuál es el código BIC/SWIFT de ${bank.name}?`,
            a: entry?.bic
              ? `El código BIC/SWIFT de ${bank.name} (${entry.entityEs}) es ${entry.bic}, verificado en la web oficial del banco.`
              : `${bank.name} no publica un BIC que hayamos podido verificar en su web oficial. Para transferencias SEPA basta el IBAN; para internacionales, confirma el BIC con el banco antes de enviar.`,
          },
          {
            q: "¿Necesito el BIC para una transferencia SEPA?",
            a: "No. Dentro de SEPA, las transferencias en euros solo necesitan el IBAN. El BIC se usa en transferencias internacionales fuera de SEPA o en otras divisas.",
          },
          {
            q: "¿Qué significa XXX al final de un BIC?",
            a: "XXX significa oficina principal. Un BIC de 8 caracteres y el mismo código terminado en XXX identifican al mismo banco.",
          },
        ];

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
      {
        "@type": "ListItem",
        position: 2,
        name: "BIC/SWIFT",
        item: `${SITE_URL}${withLocale("/bic", locale)}`,
      },
      { "@type": "ListItem", position: 3, name: bank.name, item: pageUrl },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <section className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(faqJsonLd) }}
      />
      <Container className="max-w-4xl space-y-10">
        <header className="space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
            {copy.eyebrow}
          </p>
          <h1 className="text-balance text-4xl font-black tracking-tight md:text-5xl">
            {copy.bicOf(bank.name)}
          </h1>
        </header>

        {entry?.bic ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
            <p className="font-mono text-4xl font-black tracking-[0.12em] text-foreground md:text-5xl">
              {entry.bic}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              {copy.entity}: {locale === "en" ? entry.entityEn : entry.entityEs}
            </p>
            {(locale === "en" ? entry.noteEn : entry.noteEs) ? (
              <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {locale === "en" ? entry.noteEn : entry.noteEs}
              </p>
            ) : null}
            <div className="mt-5 flex justify-center">
              <CopyBicButton bic={entry.bic} locale={locale} />
            </div>
            <FreshnessNote
              locale={locale}
              label="BIC/SWIFT"
              dateIso={entry.checkedAt}
              className="mt-5 justify-center"
            />
            {entry.source ? (
              <p className="mt-2 text-xs text-muted-foreground">
                {copy.sourceLabel}:{" "}
                <a
                  href={entry.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {new URL(entry.source).hostname}
                </a>
              </p>
            ) : null}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-8 shadow-soft">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-black tracking-tight">
              {copy.unverifiedTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {copy.unverifiedBody(bank.name)}
            </p>
            {entry && (locale === "en" ? entry.noteEn : entry.noteEs) ? (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {locale === "en" ? entry.noteEn : entry.noteEs}
              </p>
            ) : null}
          </div>
        )}

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted text-primary">
              <Landmark className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-black tracking-tight">{copy.whatTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {copy.whatBody}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted text-primary">
              <ArrowRight className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-black tracking-tight">{copy.whenTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {copy.whenBody}
            </p>
          </div>
        </section>

        {prefixes.length > 0 ? (
          <section className="rounded-2xl border border-border bg-card p-8 shadow-soft">
            <h2 className="text-2xl font-black tracking-tight">{copy.ibanTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {copy.ibanBody(bank.name)}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {prefixes.map((code) => {
                const country = getIbanCountry(code.toLowerCase());
                const label = country
                  ? `${code} · ${locale === "en" ? country.nameEn : country.nameEs}`
                  : code;
                return country ? (
                  <Link
                    key={code}
                    href={withLocale(`/iban/${code.toLowerCase()}`, locale)}
                    className="rounded-full border border-border bg-muted px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary/40"
                  >
                    {label}
                  </Link>
                ) : (
                  <span
                    key={code}
                    className="rounded-full border border-border bg-muted px-4 py-2 text-sm font-semibold text-muted-foreground"
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          </section>
        ) : null}

        <section className="space-y-4">
          <h2 className="text-2xl font-black tracking-tight">{copy.faqTitle}</h2>
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-border bg-card p-6 shadow-soft"
            >
              <h3 className="font-black tracking-tight">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {faq.a}
              </p>
            </div>
          ))}
        </section>

        <section className="flex flex-wrap justify-center gap-3 text-sm">
          <Link
            href={withLocale(`/bancos/${bank.slug}`, locale)}
            className="inline-flex items-center gap-1.5 font-bold text-primary underline-offset-4 hover:underline"
          >
            {copy.profileCta(bank.name)}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={
              locale === "en"
                ? "/en/herramientas/which-bank-will-accept-me"
                : "/herramientas/que-banco-me-acepta"
            }
            className="inline-flex items-center gap-1.5 font-bold text-primary underline-offset-4 hover:underline"
          >
            {copy.assistantCta}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={withLocale("/bancos", locale)}
            className="inline-flex items-center gap-1.5 font-bold text-primary underline-offset-4 hover:underline"
          >
            {copy.comparisonCta}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={withLocale("/bic", locale)}
            className="inline-flex items-center gap-1.5 font-bold text-primary underline-offset-4 hover:underline"
          >
            {copy.allBicCta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        {related.length > 0 ? (
          <section>
            <h2 className="text-2xl font-black tracking-tight">
              {copy.relatedTitle}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((b) => (
                <Link
                  key={b.slug}
                  href={withLocale(`/bic/${b.slug}`, locale)}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-soft transition-colors hover:border-primary/40"
                >
                  <span className="font-bold tracking-tight">{b.name}</span>
                  <span className="font-mono text-sm text-muted-foreground">
                    {getBankBic(b.slug)?.bic}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </section>
  );
}
