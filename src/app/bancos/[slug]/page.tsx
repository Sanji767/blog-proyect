import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type React from "react";

import { banks, ibanDisplayLabel, type Bank } from "@/lib/banks";
import { CURATED_COMPARISON_SLUGS } from "@/lib/curatedComparisons";
import Container from "@/components/layout/Container";
import BankHeroPanel from "@/components/bancos/BankHeroPanel";
import FreshnessNote from "@/components/trust/FreshnessNote";
import { BANK_ACCEPTANCE } from "@/lib/bankAcceptance";
import { formatIsoYmdToEsDate, toJsonLd } from "@/lib/seo";

import {
  Globe2,
  ShieldCheck,
  CreditCard,
  ArrowRight,
  Info,
  CheckCircle2,
} from "lucide-react";

// Review articles (ES) per bank — ficha → article link (F-08). Only banks
// with a dedicated review article are listed; bunq has no ES review yet.
const REVIEW_ARTICLES_ES: Record<string, { href: string; title: string }> = {
  revolut: {
    href: "/blog/opiniones-revolut-2026",
    title: "Opiniones Revolut 2026: ¿Seguro? Cuenta Remunerada y Planes",
  },
  wise: {
    href: "/blog/wise-opiniones",
    title: "Wise Opiniones 2026: Comisiones, IBAN y Si Merece la Pena",
  },
  n26: {
    href: "/blog/n26-opiniones-2026",
    title: "N26 opiniones 2026: cuenta gratis, IBAN español y la verdad del 1,7 %",
  },
  "trade-republic": {
    href: "/blog/trade-republic-opiniones-2026",
    title: "Trade Republic opiniones 2026: 4,07% TAE, bróker a 1 € y letra pequeña",
  },
};

/* =========================================
   Tipos extra para el contenido dinámico
========================================= */

type Review = {
  author: string;
  text: string;
  rating: number;
  source?: string;
};

type FAQItem = {
  question: string;
  answer: string;
};

type HistoryItem = {
  year: number;
  event: string;
};

type ExpertOpinion = {
  summary?: string;
  recommendedFor?: string[];
  notFor?: string[];
};

type BankContent = Bank & {
  faq?: FAQItem[];
  reviews?: Review[];
  history?: HistoryItem[];
  openingSteps?: string[];
  expertOpinion?: ExpertOpinion;
};

/* -----------------------------------------
   1) Rutas estáticas: /bancos/revolut, etc.
------------------------------------------ */
export function generateStaticParams() {
  return banks.map((bank) => ({
    slug: bank.slug,
  }));
}

/* -----------------------------------------
   2) Metadata dinámica por banco (SEO)
------------------------------------------ */
export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const bank = banks.find((b) => b.slug === params.slug);

  if (!bank) {
    return {
      title: "Banco no encontrado",
      description:
        "No hemos encontrado el banco que estabas buscando.",
    };
  }

  const { seo, name, tagline } = bank;
  const isDraft = bank._status === "draft";

  return {
    title:
      seo?.metaTitle ??
      `${name} – Opiniones, comisiones y cómo abrir tu cuenta`,
    description: seo?.metaDescription ?? tagline,
    robots: isDraft ? { index: false, follow: true } : undefined,
    alternates: seo?.canonicalUrl
      ? { canonical: seo.canonicalUrl }
      : undefined,
    openGraph: {
      title:
        seo?.metaTitle ??
        `${name} – Opiniones, comisiones y cómo abrir tu cuenta`,
      description: seo?.metaDescription ?? tagline,
      images: seo?.openGraphImage
        ? [{ url: seo.openGraphImage }]
        : undefined,
    },
  };
}

/* -----------------------------------------
   3) Página principal
------------------------------------------ */
export default async function BancoPage(
  props: {
    params: Promise<{ slug: string }>;
  }
) {
  const params = await props.params;
  const bank = banks.find((b) => b.slug === params.slug);

  if (!bank) return notFound();

  const {
    name,
    tagline,
    description,
    logo,
    heroImage,
    country,
    ibanCountry,
    currencies,
    keyPros,
    keyCons,
    idealFor,
    requirements,
    affiliateUrl,
    website,
    tags,
    faq = [],
    fees,
    cardType,
    support,
    rating,
    compliance,
    appStoreUrl,
    googlePlayUrl,
    acceptedCountries,
    expertOpinion,
    openingSteps,
    history = [],
    reviews = [],
    _lastUpdated: lastUpdated,
    _status: status,
  } = bank as BankContent;

  const monthlyFee = fees.monthly;
  const atmWithdrawals = `${fees.atmEU} · Intl: ${fees.atmInternational}`;
  const languages = support?.languages ?? [];
  const channels = support?.channels ?? [];

  const primaryCtaUrl = affiliateUrl ?? website;
  const hasAffiliate = Boolean(affiliateUrl);

  const relatedBanks = getRelatedBanks(bank as BankContent);

  const reviewArticle = REVIEW_ARTICLES_ES[bank.slug];
  const duelSlugs = CURATED_COMPARISON_SLUGS.filter(
    (slug) => slug.startsWith(`${bank.slug}-vs-`) || slug.endsWith(`-vs-${bank.slug}`),
  );
  const duelLinks = duelSlugs
    .map((slug) => {
      const [a, b] = slug.split("-vs-");
      const other = a === bank.slug ? b : a;
      const otherBank = banks.find((x) => x.slug === other);
      return otherBank ? { slug, name: otherBank.name } : null;
    })
    .filter((x): x is { slug: string; name: string } => x !== null);

  const logoSrc = logo; // string | StaticImageData
  const heroSrc = heroImage || null;

  const lastUpdatedLabel = formatIsoYmdToEsDate(lastUpdated);

  const isFree =
    /gratis/i.test(monthlyFee) || /0\s*€/.test(monthlyFee);

  const defaultOpeningSteps: string[] = [
    "Entra a la web oficial.",
    "Regístrate con tu email y número de teléfono.",
    "Verifica tu identidad subiendo tu documento.",
    "Confirma tu dirección y datos personales.",
    "Activa tu tarjeta y empieza a usar la cuenta.",
  ];

  const stepsToShow: string[] =
    openingSteps && openingSteps.length > 0
      ? openingSteps
      : defaultOpeningSteps;

  const siteUrl = "https://finanzaseu.com"; // ⚠️ Ajusta a tu dominio real

  const financialProductJsonLd = {
    "@context": "https://schema.org",
    "@type": "FinancialProduct",
    name: name,
    description: tagline,
    brand: {
      "@type": "Brand",
      name: name,
    },
    offers: {
      "@type": "Offer",
      price: isFree ? "0.00" : "0",
      priceCurrency: "EUR",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Bancos",
        item: `${siteUrl}/bancos`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name,
        item: `${siteUrl}/bancos/${params.slug}`,
      },
    ],
  };

  return (
    <section className="py-10 md:py-14">
      <Container className="space-y-10">
        {/* Schema.org Microdatos */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: toJsonLd(breadcrumbJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: toJsonLd(financialProductJsonLd),
          }}
        />

        {status === "draft" ? (
          <section className="rounded-2xl bg-secondary p-6 text-secondary-foreground">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-primary-text">
              En revisión
            </p>
            <p className="mt-3 text-sm leading-relaxed text-secondary-foreground/80">
              Esta ficha está en progreso: estamos verificando comisiones,
              requisitos y detalles regulatorios. Para decisiones importantes,
              confirma siempre las condiciones en la web oficial del banco.
            </p>
          </section>
        ) : null}

        {/* BREADCRUMB */}
        <nav
          aria-label="Ruta de navegación"
          className="text-xs text-muted-foreground"
        >
          <div className="mb-2 flex flex-wrap items-center gap-1">
            <Link
              href="/bancos"
              className="hover:text-primary hover:underline"
            >
              Bancos
            </Link>
            <span>/</span>
            <span className="text-foreground">{name}</span>
          </div>
        </nav>

        {/* HERO PRINCIPAL */}
        <header className="grid items-start gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)]">
          {/* Columna izquierda */}
          <div className="space-y-6">
            {/* Etiquetas superiores */}
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary-text dark:bg-primary/20 dark:text-primary-light">
              <span>Banco analizado por FinanzasEU</span>
              {hasAffiliate && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">
                  Enlace recomendado (sin coste extra)
                </span>
              )}
            </div>

            {/* Logo + nombre + país */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative h-10 w-10 md:h-12 md:w-12">
                <Image
                  src={logoSrc}
                  alt={name}
                  fill
                  className="object-contain"
                  sizes="48px"
                />
              </div>
              <div>
                <h1 className="text-3xl font-bold md:text-4xl">
                  {name}
                </h1>
                <p className="text-xs text-muted-foreground">
                  {country}
                  {ibanDisplayLabel(bank) ? ` · IBAN ${ibanDisplayLabel(bank)}` : ""}
                </p>
              </div>
            </div>

            {/* Frase corta + descripción */}
            <p className="text-base text-muted-foreground md:text-lg">
              {tagline}
            </p>
            <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
              {description}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
                >
                  {formatTag(tag)}
                </span>
              ))}
            </div>

            {/* CTA principal */}
            <div className="flex flex-wrap gap-3 pt-4">
              <a
                href={primaryCtaUrl}
                data-analytics="affiliate"
                data-affiliate-partner={params.slug}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition hover:brightness-105"
              >
                Abrir cuenta en {name}
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={website}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2 text-sm font-medium hover:bg-background/60"
              >
                Ver web oficial
              </a>
            </div>

            {(lastUpdatedLabel || appStoreUrl || googlePlayUrl) ? (
              <div className="mt-4 rounded-2xl border border-border bg-muted/20 p-4 text-xs text-muted-foreground">
                {lastUpdatedLabel ? (
                  <p>
                    Actualizado:{" "}
                    <strong className="font-semibold text-foreground">
                      {lastUpdatedLabel}
                    </strong>
                  </p>
                ) : null}
                <p className={lastUpdatedLabel ? "mt-1" : ""}>
                  Fuentes oficiales:{" "}
                  <a
                    href={website}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="underline underline-offset-2"
                  >
                    Web oficial
                  </a>
                  {appStoreUrl ? (
                    <>
                      {" "}
                      ·{" "}
                      <a
                        href={appStoreUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="underline underline-offset-2"
                      >
                        App Store
                      </a>
                    </>
                  ) : null}
                  {googlePlayUrl ? (
                    <>
                      {" "}
                      ·{" "}
                      <a
                        href={googlePlayUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="underline underline-offset-2"
                      >
                        Google Play
                      </a>
                    </>
                  ) : null}
                </p>
              </div>
            ) : null}

            {/* Stats rápidos */}
            <div className="mt-4 grid gap-2 rounded-2xl border border-border bg-background p-3 text-xs md:grid-cols-4">
              <StatPill
                label="Cuota mensual"
                value={monthlyFee}
                highlight={isFree ? "success" : undefined}
              />
              <StatPill label="Tarjeta" value={cardType} />
              <StatPill label="Cajeros" value={atmWithdrawals} />
              <StatPill
                label="Divisas"
                value={
                  currencies.length > 3
                    ? `${currencies.slice(0, 3).join(" · ")} +${
                        currencies.length - 3
                      }`
                    : currencies.join(" · ")
                }
              />
            </div>
          </div>

          {/* Columna derecha: tarjeta resumen */}
          <aside className="rounded-xl border border-border bg-hero-background/70 p-5 shadow-md">
            {heroSrc ? (
              <div className="relative mb-4 h-40 w-full overflow-hidden rounded-2xl">
                <Image
                  src={heroSrc}
                  alt={`Vista previa de ${name}`}
                  fill
                  className="object-cover"
                  sizes="(min-width: 768px) 320px, 100vw"
                />
              </div>
            ) : (
              <BankHeroPanel
                name={name}
                logo={logoSrc}
                subtitle={`${country}${
                  ibanDisplayLabel(bank) ? ` · IBAN ${ibanDisplayLabel(bank)}` : ""
                }`}
              />
            )}

            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
              Resumen rápido
            </h2>
            <FreshnessNote
              locale="es"
              label="Requisitos de apertura"
              dateIso={BANK_ACCEPTANCE[bank.slug]?.checkedAt}
              className="mb-4"
            />
            <dl className="grid grid-cols-1 gap-3 text-sm">
              <InfoRow label="Cuota mensual" value={monthlyFee} />
              <InfoRow label="Tipo de tarjeta" value={cardType} />
              <InfoRow label="Cajeros" value={atmWithdrawals} />
              <InfoRow
                label="País / IBAN"
                value={`${country}${
                  ibanDisplayLabel(bank, 99) ? ` · IBAN ${ibanDisplayLabel(bank, 99)}` : ""
                }`}
              />
              <InfoRow
                label="Idiomas"
                value={
                  languages.length
                    ? languages.join(" · ")
                    : "No disponible"
                }
              />
              {rating?.trustpilot && (
                <InfoRow
                  label="Trustpilot"
                  value={`${rating.trustpilot.toFixed(1)} / 5${
                    rating.totalReviews
                      ? ` · ${rating.totalReviews.toLocaleString("es-ES")} opiniones`
                      : ""
                  }`}
                />
              )}
            </dl>

            {rating?.trustpilotUrl && (
              <p className="mt-2 text-[11px] text-muted-foreground">
                Fuente:{" "}
                <a
                  href={rating.trustpilotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  Trustpilot
                </a>
                {rating.ratingAsOf
                  ? `, a fecha de ${new Date(
                      `${rating.ratingAsOf}T12:00:00`
                    ).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}`
                  : ""}
                .
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Globe2 className="h-3 w-3" />
                Apertura 100% online
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                Protección (según entidad)
              </span>
            </div>
          </aside>
        </header>

        {/* BLOQUE PROS / CONTRAS / IDEAL PARA */}
        <section className="grid items-start gap-8 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)]">
          {/* Izquierda: Pros / Contras */}
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
              <h2 className="mb-3 text-xl font-semibold">
                Lo mejor de {name}
              </h2>
              <ul className="space-y-2 text-sm md:text-base">
                {keyPros.map((item: string) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {keyCons.length > 0 && (
              <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
                <h2 className="mb-3 text-xl font-semibold">
                  Puntos a tener en cuenta
                </h2>
                <ul className="space-y-2 text-sm md:text-base">
                  {keyCons.map((item: string) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-1 text-destructive">●</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Ideal para */}
            <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold">
                ¿Para quién es ideal?
              </h2>
              <p className="text-sm md:text-base">{idealFor}</p>
            </div>
          </div>

          {/* Derecha: características, requisitos, países, seguridad */}
          <aside className="space-y-5">
            {/* Características principales */}
            <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold">
                Características principales
              </h2>
              <dl className="grid grid-cols-1 gap-3 text-sm">
                <InfoRow
                  label="Divisas disponibles"
                  value={currencies.join(" · ")}
                />
                <InfoRow
                  label="Idiomas de la app/soporte"
                  value={
                    languages.length
                      ? languages.join(" · ")
                      : "No disponible"
                  }
                />
                <InfoRow
                  label="Canales de soporte"
                  value={
                    channels.length
                      ? channels.join(" · ")
                      : "No disponible"
                  }
                />
                <InfoRow
                  label="Tipo de tarjeta"
                  value={cardType}
                  icon={<CreditCard className="h-3 w-3" />}
                />
              </dl>
            </div>

            {/* Requisitos */}
            <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold">
                Requisitos para abrir la cuenta
              </h2>
              <ul className="space-y-2 text-sm">
                {requirements.map((req: string) => (
                  <li key={req} className="flex gap-2">
                    <span className="mt-1 text-primary">●</span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Países aceptados + Seguridad */}
            <div className="space-y-4 rounded-xl border border-border bg-background p-5 shadow-sm">
              {acceptedCountries?.length > 0 && (
                <div>
                  <h2 className="mb-2 text-lg font-semibold">
                    Países desde los que puedes abrir la cuenta
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {acceptedCountries.length > 8
                      ? `${acceptedCountries
                          .slice(0, 8)
                          .join(", ")} y ${
                          acceptedCountries.length - 8
                        } más`
                      : acceptedCountries.join(", ")}
                  </p>
                </div>
              )}

              {compliance && (
                <div className="border-t border-border pt-3">
                  <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Seguridad y regulación
                  </h2>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>
                      <strong>Licencia:</strong> {compliance.license}
                    </li>
                    <li>
                      <strong>Depósitos:</strong>{" "}
                      {compliance.depositGuarantee}
                    </li>
                    <li>
                      <strong>Regulado por:</strong>{" "}
                      {compliance.regulatedBy.join(" · ")}
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </section>

        {/* Opinión experta */}
        <section className="rounded-xl border border-border bg-background p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">
            Opinión de nuestro experto sobre {name}
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            {expertOpinion?.summary ??
              `En nuestra opinión, ${name} es una buena opción si buscas una cuenta moderna, 100% online y con buenas condiciones para tu día a día. Destaca especialmente para perfiles que necesitan gestionar su dinero desde varios países o divisas.`}
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-muted/40 p-4">
              <h3 className="mb-2 text-sm font-semibold">
                Lo recomendamos especialmente si…
              </h3>
              <ul className="space-y-1 text-sm">
                {(expertOpinion?.recommendedFor ?? [
                  "Buscas una cuenta online sin demasiadas comisiones.",
                  "Quieres gestionar tu dinero desde el móvil.",
                  "Te interesa una tarjeta fácil de usar para viajar.",
                ]).map((item: string) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 text-primary">●</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-muted/10 p-4">
              <h3 className="mb-2 text-sm font-semibold">
                Puede no ser para ti si…
              </h3>
              <ul className="space-y-1 text-sm">
                {(expertOpinion?.notFor ?? [
                  "Buscas una cuenta tradicional con oficina física.",
                  "Necesitas servicios muy avanzados de inversión o empresa.",
                ]).map((item: string) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 text-destructive">●</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Guía paso a paso */}
        <section className="rounded-xl border border-border bg-background p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">
            Cómo abrir una cuenta en {name} paso a paso
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            El proceso suele tardar solo unos minutos y se hace 100% online.
          </p>
          <ol className="space-y-3 text-sm">
            {stepsToShow.map((step: string, index: number) => (
              <li
                key={step}
                className="flex gap-3 rounded-2xl bg-muted/40 p-3"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Tabla de tarifas detallada */}
        <section className="rounded-xl border border-border bg-background p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">
            Tarifas y comisiones de {name}
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Resumen de las principales comisiones. Consulta siempre la web
            oficial para ver las condiciones actualizadas.
          </p>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-4">Concepto</th>
                  <th className="py-2">Detalle</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-muted/40">
                  <td className="py-2 pr-4 align-top">Cuota mensual</td>
                  <td className="py-2">{fees.monthly}</td>
                </tr>
                <tr className="border-b border-muted/40">
                  <td className="py-2 pr-4 align-top">
                    Retiros en cajeros (zona euro)
                  </td>
                  <td className="py-2">{fees.atmEU}</td>
                </tr>
                <tr className="border-b border-muted/40">
                  <td className="py-2 pr-4 align-top">
                    Retiros en cajeros internacionales
                  </td>
                  <td className="py-2">{fees.atmInternational}</td>
                </tr>
                {fees.fxRate && (
                  <tr className="border-b border-muted/40">
                    <td className="py-2 pr-4 align-top">
                      Cambio de divisa
                    </td>
                    <td className="py-2">{fees.fxRate}</td>
                  </tr>
                )}

                {fees.transfer && (
                  <tr className="border-b border-muted/40">
                    <td className="py-2 pr-4 align-top">
                      Transferencias
                    </td>
                    <td className="py-2">{fees.transfer}</td>
                  </tr>
                )}
                {fees.cardReplacement && (
                  <tr>
                    <td className="py-2 pr-4 align-top">
                      Reemplazo de tarjeta
                    </td>
                    <td className="py-2">{fees.cardReplacement}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Reseñas de usuarios */}
        {reviews && reviews.length > 0 && (
          <section className="rounded-xl border border-border bg-background p-6 shadow-sm">
            <h2 className="mb-3 text-xl font-semibold">
              Opiniones de usuarios sobre {name}
            </h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Estas opiniones son un resumen de valoraciones reales de
              clientes. Pueden no representar la experiencia de todos los
              usuarios.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {reviews.slice(0, 3).map((review: Review) => (
                <article
                  key={review.author + review.text.slice(0, 10)}
                  className="flex flex-col rounded-2xl border border-border bg-muted/20 p-4 text-sm"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-semibold">{review.author}</span>
                    <span className="text-xs text-muted-foreground">
                      {"★".repeat(review.rating).padEnd(5, "☆")}
                    </span>
                  </div>
                  <p className="mb-2 text-muted-foreground">
                    {review.text}
                  </p>
                  {review.source && (
                    <span className="mt-auto text-xs text-muted-foreground">
                      Fuente: {review.source}
                    </span>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Historia y evolución del banco */}
        {history && history.length > 0 && (
          <section className="rounded-xl border border-border bg-background p-6 shadow-sm">
            <h2 className="mb-3 text-xl font-semibold">
              Evolución de {name} en los últimos años
            </h2>
            <div className="space-y-3 text-sm">
              {[...history]
                .sort(
                  (a: HistoryItem, b: HistoryItem) => a.year - b.year,
                )
                .map((item: HistoryItem) => (
                  <div key={item.year} className="flex gap-3">
                    <div className="mt-1 w-16 text-xs font-semibold text-primary">
                      {item.year}
                    </div>
                    <p>{item.event}</p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* FAQ específica del banco */}
        {faq && faq.length > 0 && (
          <section className="border-t border-border pt-8">
            <h2 className="mb-4 text-xl font-semibold">
              Preguntas frecuentes sobre {name}
            </h2>
            <div className="space-y-3">
              {faq.map((item: FAQItem) => (
                <details
                  key={item.question}
                  className="group rounded-2xl border border-border bg-background p-4 text-sm"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">
                    <span>{item.question}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Info className="h-3 w-3" />
                      <span className="group-open:hidden">
                        Ver respuesta
                      </span>
                      <span className="hidden group-open:inline">
                        Ocultar
                      </span>
                    </span>
                  </summary>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Bancos relacionados */}
        {relatedBanks.length > 0 && (
          <section className="border-t border-border pt-8">
            <h2 className="mb-3 text-xl font-semibold">
              Bancos similares que te pueden interesar
            </h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Estos bancos se parecen a {name} por tipo de cuenta o por
              cómo funcionan. Revísalos si quieres comparar antes de
              decidir.
            </p>
            <div className="grid gap-6 md:grid-cols-3">
              {relatedBanks.map((related: BankContent) => {
                const relatedLogo = related.logo;

                return (
                  <article
                    key={related.slug}
                    className="flex flex-col rounded-2xl border border-border bg-background p-4 shadow-sm"
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <div className="relative h-8 w-8">
                        <Image
                          src={relatedLogo}
                          alt={related.name}
                          fill
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold">
                          {related.name}
                        </h3>
                        <p className="text-[11px] text-muted-foreground">
                          {related.country}
                          {ibanDisplayLabel(related)
                            ? ` · IBAN ${ibanDisplayLabel(related)}`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <p className="mb-3 line-clamp-3 text-xs text-muted-foreground">
                      {related.tagline}
                    </p>
                    <Link
                      href={`/bancos/${related.slug}`}
                      className="mt-auto inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-[11px] font-semibold text-primary-foreground hover:brightness-105"
                    >
                      Ver detalles →
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Análisis completo y duelos */}
        {(reviewArticle || duelLinks.length > 0) && (
          <section className="border-t border-border pt-8">
            <h2 className="mb-3 text-xl font-semibold">
              Análisis completo y comparativas de {name}
            </h2>
            {reviewArticle ? (
              <p className="mb-4 text-sm text-muted-foreground">
                Esta ficha resume los datos clave. El análisis a fondo, con
                planes, límites y veredicto, está en{" "}
                <Link
                  href={reviewArticle.href}
                  className="font-semibold text-primary hover:underline"
                >
                  {reviewArticle.title}
                </Link>
                .
              </p>
            ) : null}
            {duelLinks.length > 0 ? (
              <>
                <p className="mb-2 text-sm font-medium">
                  {name} cara a cara:
                </p>
                <ul className="flex flex-wrap gap-2">
                  {duelLinks.map((duel) => (
                    <li key={duel.slug}>
                      <Link
                        href={`/comparar/${duel.slug}`}
                        className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium hover:border-primary hover:text-primary"
                      >
                        {name} vs {duel.name} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>
        )}

        {/* CTA final */}
        <section className="border-t border-border pt-8">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-hero-background/80 p-6 shadow-md md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <h2 className="mb-2 text-xl font-bold md:text-2xl">
                ¿Listo para abrir tu cuenta en {name}?
              </h2>
              <p className="max-w-xl text-sm text-muted-foreground md:text-base">
                El alta suele tardar solo unos minutos y puedes hacerlo
                100% online. Ten tu documento de identidad a mano y
                sigue los pasos que verás en la app o en la web oficial.
              </p>
            </div>
            <a
              href={primaryCtaUrl}
              data-analytics={hasAffiliate ? "affiliate" : undefined}
              data-affiliate-partner={hasAffiliate ? params.slug : undefined}
              target="_blank"
              rel={hasAffiliate ? "noopener noreferrer sponsored" : "noopener noreferrer"}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-md transition hover:brightness-105"
            >
              Empezar ahora
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <p className="mt-3 max-w-xl text-[11px] text-muted-foreground">
            Los enlaces de esta página son enlaces directos a la web
            oficial de cada entidad: FinanzasEU no recibe ninguna
            comisión por ellos. Si en el futuro algún enlace generase
            ingresos, lo indicaremos claramente en esta misma página.
          </p>
        </section>
      </Container>
    </section>
  );
}

/* -----------------------------------------
   Componentes de apoyo
------------------------------------------ */

function InfoRow({
  label,
  value,
  icon,
}: {
  label: string;
  value?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="flex items-center gap-1 text-[11px] uppercase tracking-wide text-muted-foreground">
        {icon && <span>{icon}</span>}
        <span>{label}</span>
      </dt>
      <dd className="text-sm">{value ?? "No disponible"}</dd>
    </div>
  );
}

function StatPill({
  label,
  value,
  highlight,
}: {
  label: string;
  value?: string;
  highlight?: "success";
}) {
  const valueClasses =
    highlight === "success"
      ? "text-primary font-semibold"
      : "text-foreground";

  return (
    <div className="rounded-xl bg-background px-3 py-2 shadow-sm">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={`text-sm ${valueClasses}`}>
        {value ?? "No disponible"}
      </p>
    </div>
  );
}

function formatTag(tag: string): string {
  const map: Record<string, string> = {
    "sin-comisiones": "Sin comisiones",
    "tarjeta-fisica": "Tarjeta física",
    "tarjeta-virtual": "Tarjeta virtual",
    multidivisa: "Cuenta multidivisa",
    crypto: "Cripto",
    "para-freelancers": "Para freelancers",
    "para-empresa": "Para empresa",
    "no-residentes": "Acepta no residentes",
    espanol: "App/soporte en español",
    "iban-es": "IBAN ES",
    "iban-nl": "IBAN NL",
    "iban-de": "IBAN DE",
    "seguro-depositos": "Depósitos protegidos",
    "soporte-24-7": "Soporte 24/7",
  };
  return map[tag] ?? tag;
}

/**
 * Devuelve bancos relacionados según categoría y tags en común.
 */
function getRelatedBanks(current: BankContent): BankContent[] {
  return banks
    .filter((b) => b._status !== "draft")
    .filter((b) => b.slug !== current.slug)
    .map((b) => {
      const sameCategoryScore = b.category === current.category ? 2 : 0;
      const commonTags = b.tags.filter((tag) =>
        current.tags.includes(tag),
      ).length;
      return {
        bank: b as BankContent,
        score: sameCategoryScore + commonTags,
      };
    })
    .filter(
      (item: { bank: BankContent; score: number }) => item.score > 0,
    )
    .sort(
      (
        a: { bank: BankContent; score: number },
        b: { bank: BankContent; score: number },
      ) => b.score - a.score,
    )
    .slice(0, 3)
    .map((item: { bank: BankContent; score: number }) => item.bank);
}
