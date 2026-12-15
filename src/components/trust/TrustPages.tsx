// src/components/trust/TrustPages.tsx
// Shared ES/EN bodies for the trust layer: /metodologia and
// /correcciones. One component per page, locale as prop, so both
// languages always say the same thing. Dates shown come from the data
// files that own them (savingsRates.ts, bankAcceptance.ts, trust.ts).

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  FileSearch,
  History,
  Scale,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import Container from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { ACCEPTANCE_CHECKED_AT } from "@/lib/bankAcceptance";
import {
  AUTHOR_BIO_EN,
  AUTHOR_BIO_ES,
  AUTHOR_NAME,
  AUTHOR_PATH_EN,
  AUTHOR_PATH_ES,
} from "@/lib/author";
import { PUBLISHED_BANK_COUNT } from "@/lib/banks";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";
import { SAVINGS_RATES_AS_OF } from "@/lib/savingsRates";
import { formatIsoYmdToLocaleDate, SITE_URL, toJsonLd } from "@/lib/seo";
import { CORRECTIONS } from "@/lib/trust";

function fmt(locale: Locale, iso: string): string {
  return (
    formatIsoYmdToLocaleDate(iso, locale === "en" ? "en-GB" : "es-ES") ?? iso
  );
}

const METHODOLOGY_COPY = {
  es: {
    eyebrow: "Metodología",
    titleA: "Cómo verificamos",
    titleB: "cada dato",
    intro:
      "FinanzasEU existe para que puedas elegir banco en Europa sin depender del marketing de cada entidad. Esta página explica, sin letra pequeña, de dónde sale cada cifra que publicamos, cada cuánto la revisamos y qué hacemos cuando nos equivocamos.",
    sections: [
      {
        icon: "search",
        title: "Fuentes oficiales, siempre",
        body: "Las comisiones, requisitos de apertura, IBAN, tipos de interés y condiciones se comprueban en la web oficial de cada banco (páginas de ayuda, condiciones y tarifas), y los tipos de referencia en el BCE, el Banco de España o el Banco de Inglaterra. Si un dato no aparece en una fuente oficial, no lo inventamos: lo marcamos como «sin confirmar» o no lo publicamos.",
      },
      {
        icon: "calendar",
        title: "Cada cuánto revisamos",
        body: "Publicamos artículos nuevos entre semana, hacemos una auditoría de contenido cada domingo (contradicciones entre artículos, ofertas caducadas, tipos desactualizados) y una auditoría completa de todos los datos del sitio el día 1 de cada mes. Las fechas de comprobación se muestran en las fichas, la comparativa y las herramientas, y salen directamente de nuestros archivos de datos.",
      },
      {
        icon: "shield",
        title: "Qué significa «sin confirmar»",
        body: "Cuando la web oficial de un banco no dice algo —por ejemplo, si exige móvil español para abrir cuenta— lo decimos tal cual en vez de adivinar. En el asistente «¿Qué banco me acepta?» esos bancos aparecen como «posibles, con algún requisito sin confirmar», nunca como confirmados.",
      },
      {
        icon: "scale",
        title: "Sin afiliados, por ahora",
        body: "Hoy ningún enlace de FinanzasEU es de afiliado: enlazamos directamente a las webs oficiales y no ganamos nada si abres una cuenta. Si eso cambia, lo indicaremos en cada página afectada y en el aviso de afiliados. Ningún banco paga por aparecer ni por su posición en nuestras comparativas.",
      },
      {
        icon: "history",
        title: "Cuando nos equivocamos, lo contamos",
        body: "Los errores se corrigen en todo el sitio el mismo día y quedan registrados en nuestra página pública de correcciones, con fecha y explicación. Preferimos que veas nuestras correcciones a que descubras nuestros errores.",
      },
    ],
    freshnessTitle: "Fechas de comprobación actuales",
    freshnessRates: "Tipos de ahorro del ranking",
    freshnessAcceptance: "Requisitos de apertura del asistente",
    freshnessBanks: "Bancos comparados",
    authorTitle: "Quién firma esto",
    faqTitle: "Preguntas frecuentes",
    faqs: [
      {
        q: "¿FinanzasEU es un banco o un comparador oficial?",
        a: "Ninguna de las dos cosas: es una guía editorial independiente. No abrimos cuentas ni guardamos tu dinero; te ayudamos a comparar y te enlazamos a la web oficial de cada banco.",
      },
      {
        q: "¿Por qué un dato aparece como «sin confirmar»?",
        a: "Porque la fuente oficial del banco no lo especifica. Antes que inventar una respuesta, preferimos decirte que no está confirmado y que lo compruebes antes de empezar el alta.",
      },
      {
        q: "¿Cada cuánto se actualizan los tipos de interés?",
        a: "El ranking de ahorro lleva su fecha de comprobación visible y se revisa en la auditoría mensual de datos; los artículos se revisan cada domingo. Los bancos pueden cambiar tipos sin avisar: confirma siempre en la web oficial antes de decidir.",
      },
      {
        q: "¿Cómo puedo avisar de un error?",
        a: "Escríbenos desde la página de contacto. Si el error es real, lo corregimos en todo el sitio y lo añadimos a la página de correcciones con su fecha.",
      },
    ],
    correctionsCta: "Ver el registro de correcciones",
    contactCta: "Contactar",
  },
  en: {
    eyebrow: "Methodology",
    titleA: "How we verify",
    titleB: "every figure",
    intro:
      "FinanzasEU exists so you can choose a bank in Europe without relying on each bank's marketing. This page explains, with no fine print, where every figure we publish comes from, how often we check it, and what we do when we get something wrong.",
    sections: [
      {
        icon: "search",
        title: "Official sources, always",
        body: "Fees, account-opening requirements, IBANs, interest rates and conditions are checked on each bank's own official website (help pages, terms and tariff documents), and reference rates at the ECB, Banco de España or Bank of England. If a fact does not appear in an official source, we do not invent it: we label it “unconfirmed” or we do not publish it.",
      },
      {
        icon: "calendar",
        title: "How often we check",
        body: "We publish new articles on weekdays, run a content audit every Sunday (contradictions between articles, expired offers, stale rates) and a full audit of every data point on the site on the 1st of each month. Checked dates are shown on bank profiles, the comparison and the tools, and come directly from our data files.",
      },
      {
        icon: "shield",
        title: "What “unconfirmed” means",
        body: "When a bank's official site does not state something — for example, whether it requires a Spanish mobile number to open an account — we say so instead of guessing. In the “Which bank will accept me?” assistant those banks appear as “possible, with an unconfirmed requirement”, never as confirmed.",
      },
      {
        icon: "scale",
        title: "No affiliate links, for now",
        body: "Today no link on FinanzasEU is an affiliate link: we link directly to official bank websites and earn nothing if you open an account. If that changes, we will label it on every affected page and in the affiliate disclosure. No bank pays to appear, or for its position in our comparisons.",
      },
      {
        icon: "history",
        title: "When we get it wrong, we say so",
        body: "Errors are corrected across the whole site the same day and recorded on our public corrections page, with the date and an explanation. We would rather you see our corrections than discover our mistakes.",
      },
    ],
    freshnessTitle: "Current checked dates",
    freshnessRates: "Savings ranking rates",
    freshnessAcceptance: "Assistant opening requirements",
    freshnessBanks: "Banks compared",
    authorTitle: "Who signs this",
    faqTitle: "Frequently asked questions",
    faqs: [
      {
        q: "Is FinanzasEU a bank or an official comparison site?",
        a: "Neither: it is an independent editorial guide. We do not open accounts or hold your money; we help you compare and link you to each bank's official website.",
      },
      {
        q: "Why does a fact show as “unconfirmed”?",
        a: "Because the bank's official source does not specify it. Rather than invent an answer, we tell you it is unconfirmed so you can check before starting an application.",
      },
      {
        q: "How often are interest rates updated?",
        a: "The savings ranking shows its checked date and is reviewed in the monthly data audit; articles are reviewed every Sunday. Banks can change rates without notice: always confirm on the official website before deciding.",
      },
      {
        q: "How can I report an error?",
        a: "Write to us via the contact page. If the error is real, we correct it across the whole site and add it to the corrections page with its date.",
      },
    ],
    correctionsCta: "See the corrections log",
    contactCta: "Contact us",
  },
} as const;

const SECTION_ICONS = {
  search: FileSearch,
  calendar: CalendarCheck2,
  shield: ShieldCheck,
  scale: Scale,
  history: History,
} as const;

export function MethodologyPage({ locale }: { locale: Locale }) {
  const copy = METHODOLOGY_COPY[locale];
  const pageUrl = `${SITE_URL}${withLocale("/metodologia", locale)}`;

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
      { "@type": "ListItem", position: 2, name: copy.eyebrow, item: pageUrl },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faqs.map((faq) => ({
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
      <Container className="max-w-5xl space-y-12">
        <header className="space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
            {copy.eyebrow}
          </p>
          <h1 className="text-balance text-4xl font-black tracking-tight md:text-6xl">
            {copy.titleA}{" "}
            <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
              {copy.titleB}
            </span>
          </h1>
          <p className="mx-auto max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {copy.intro}
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          {copy.sections.map((section) => {
            const Icon =
              SECTION_ICONS[section.icon as keyof typeof SECTION_ICONS];
            return (
              <div
                key={section.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-soft"
              >
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-black tracking-tight">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {section.body}
                </p>
              </div>
            );
          })}
        </section>

        <section className="rounded-2xl border border-border bg-card p-8 shadow-soft md:p-10">
          <h2 className="text-2xl font-black tracking-tight">
            {copy.freshnessTitle}
          </h2>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {copy.freshnessRates}
              </dt>
              <dd className="mt-1 font-bold">{fmt(locale, SAVINGS_RATES_AS_OF)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {copy.freshnessAcceptance}
              </dt>
              <dd className="mt-1 font-bold">
                {fmt(locale, ACCEPTANCE_CHECKED_AT)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {copy.freshnessBanks}
              </dt>
              <dd className="mt-1 font-bold">{PUBLISHED_BANK_COUNT}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-border bg-card p-8 shadow-soft md:p-10">
          <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted text-primary">
            <UserRound className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-black tracking-tight">
            {copy.authorTitle}: {AUTHOR_NAME}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {locale === "en" ? AUTHOR_BIO_EN : AUTHOR_BIO_ES}
          </p>
          <p className="mt-4 text-sm">
            <Link
              href={locale === "en" ? AUTHOR_PATH_EN : AUTHOR_PATH_ES}
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              {locale === "en"
                ? `More about ${AUTHOR_NAME}`
                : `Más sobre ${AUTHOR_NAME}`}
            </Link>
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black tracking-tight">{copy.faqTitle}</h2>
          {copy.faqs.map((faq) => (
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

        <section className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="gap-2">
            <Link href={withLocale("/correcciones", locale)}>
              {copy.correctionsCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="gap-2">
            <Link href={withLocale("/contacto", locale)}>{copy.contactCta}</Link>
          </Button>
        </section>
      </Container>
    </section>
  );
}

const CORRECTIONS_COPY = {
  es: {
    eyebrow: "Correcciones",
    titleA: "Registro público de",
    titleB: "correcciones",
    intro:
      "Cuando un dato de FinanzasEU resulta estar mal, lo corregimos en todo el sitio y lo anotamos aquí, con la fecha y la explicación. Sin borrar el pasado: la confianza se construye enseñando las correcciones, no escondiéndolas.",
    methodologyCta: "Cómo verificamos cada dato",
  },
  en: {
    eyebrow: "Corrections",
    titleA: "Public log of",
    titleB: "corrections",
    intro:
      "When a fact on FinanzasEU turns out to be wrong, we correct it across the whole site and record it here, with the date and the explanation. No erasing the past: trust is built by showing corrections, not hiding them.",
    methodologyCta: "How we verify every figure",
  },
} as const;

export function CorrectionsPage({ locale }: { locale: Locale }) {
  const copy = CORRECTIONS_COPY[locale];
  const pageUrl = `${SITE_URL}${withLocale("/correcciones", locale)}`;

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
      { "@type": "ListItem", position: 2, name: copy.eyebrow, item: pageUrl },
    ],
  };

  return (
    <section className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }}
      />
      <Container className="max-w-4xl space-y-12">
        <header className="space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
            {copy.eyebrow}
          </p>
          <h1 className="text-balance text-4xl font-black tracking-tight md:text-6xl">
            {copy.titleA}{" "}
            <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
              {copy.titleB}
            </span>
          </h1>
          <p className="mx-auto max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {copy.intro}
          </p>
        </header>

        <ol className="space-y-4">
          {CORRECTIONS.map((entry) => (
            <li
              key={`${entry.date}-${entry.title.en}`}
              className="rounded-2xl border border-border bg-card p-6 shadow-soft"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-text">
                {fmt(locale, entry.date)}
              </p>
              <h2 className="mt-2 text-lg font-black tracking-tight">
                {entry.title[locale]}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {entry.detail[locale]}
              </p>
            </li>
          ))}
        </ol>

        <section className="text-center">
          <Button asChild size="lg" className="gap-2">
            <Link href={withLocale("/metodologia", locale)}>
              {copy.methodologyCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </section>
      </Container>
    </section>
  );
}
