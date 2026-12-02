// src/app/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import Container from "@/components/layout/Container";
import CtaSection from "@/components/sections/comunes/CtaSection";
import Benefits from "@/components/sections/home/Benefits";
import CurrencyComparison from "@/components/sections/home/CurrencyComparison";
import Features from "@/components/sections/home/Features";
import Hero from "@/components/sections/home/Hero";
import HomeBanksPreview from "@/components/sections/home/HomeBanksPreview";
import HomeSavingsRates from "@/components/sections/home/HomeSavingsRates";
import HomeFaqPreview from "@/components/sections/home/HomeFaqPreview";
import HomeHowItWorks from "@/components/sections/home/HomeHowItWorks";
import HomeVlogsPreview from "@/components/sections/home/HomeVlogsPreview";
import RankingMethodology from "@/components/sections/home/RankingMethodology";
import TrustStrip from "@/components/sections/home/TrustStrip";
import UseCases from "@/components/sections/home/UseCases";
import SavingsCalculator from "@/components/tools/SavingsCalculator";
import BankQuiz from "@/components/tools/BankQuiz";
import NewsletterForm from "@/components/leads/NewsletterForm";
import { Button } from "@/components/ui/button";
import Reveal from "@/components/ui/Reveal";
import { banks } from "@/lib/banks";
import { getLocalPostCount } from "@/lib/blog";
import { TOOLS } from "@/lib/tools";
import { formatIsoYmdToEsDate } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Comparativa de bancos en Europa (2026) + validador IBAN",
  description:
    "Compara bancos con criterios claros (IBAN, comisiones y requisitos) y enlaces oficiales. Incluye validador de IBAN SEPA para comprobar datos antes de enviar dinero.",
  alternates: {
    canonical: "/",
    languages: {
      es: "/",
      en: "/en",
    },
  },
  openGraph: {
    title: "Comparativa de bancos en Europa (2026) + validador IBAN",
    description:
      "Comisiones, IBAN, requisitos y enlaces oficiales para elegir banco con criterio. Incluye validador IBAN SEPA.",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "Comparativa de bancos en Europa (2026) + validador IBAN",
    description:
      "Compara bancos con criterios claros y usa el validador IBAN SEPA para verificar datos.",
  },
};

export default function HomePage() {
  const latestBankUpdate = banks
    .map((b) => b._lastUpdated)
    .filter(Boolean)
    .sort()
    .at(-1);

  const lastUpdatedLabel = formatIsoYmdToEsDate(latestBankUpdate);

  // Real trust-bar numbers, counted from the repo/data (never invented):
  // banks in the dataset, free tools, and guides/articles rounded down
  // to the decade (shown with a "+" suffix).
  const trustStats = {
    banks: banks.length,
    tools: TOOLS.length,
    articlesBase:
      Math.floor(
        (getLocalPostCount("es") + getLocalPostCount("en")) / 10,
      ) * 10,
  };

  return (
    <>
      {/* 1. Impacto inicial */}
      <Hero
        trustLine={{
          banksCount: trustStats.banks,
          updatedLabel: lastUpdatedLabel,
          methodologyHref: "/sobre#metodologia",
        }}
      />

      {/* 2. Autoridad inmediata */}
      <TrustStrip stats={trustStats} />

      {/* 2.1 Datos en vivo: mejores tasas de ahorro */}
      <Reveal>
        <HomeSavingsRates />
      </Reveal>

      {/* 3. Características y segmentación */}
      <Reveal>
        <Features />
      </Reveal>
      <Reveal>
        <UseCases />
      </Reveal>

      {/* 3.1 Metodología y transparencia */}
      <Reveal>
        <RankingMethodology lastUpdatedLabel={lastUpdatedLabel} />
      </Reveal>

      {/* 4. Herramienta: Validador IBAN */}
      <Reveal>
      <section className="border-t border-border bg-muted/30 py-16 md:py-24">
        <Container>
          <div className="relative overflow-hidden rounded-2xl bg-secondary p-8 text-secondary-foreground md:p-12">
            <div className="pointer-events-none absolute -top-28 -right-28 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

            <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/10 bg-secondary-foreground/5 px-4 py-2 text-xs font-black uppercase tracking-wide text-primary-light">
                  <ShieldCheck className="h-4 w-4" />
                  Herramienta gratuita
                </div>

                <h2 className="text-balance text-3xl font-black tracking-tight md:text-4xl">
                  Valida un IBAN en{" "}
                  <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
                    segundos
                  </span>{" "}
                  (país, SEPA y entidad)
                </h2>

                <p className="max-w-2xl text-sm text-secondary-foreground/80 md:text-base">
                  Pega cualquier IBAN y te decimos si tiene la longitud correcta,
                  si pertenece a SEPA y, cuando aplica, el banco asociado. Ideal
                  para nóminas, transferencias internacionales y comprobar datos
                  antes de enviar dinero.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button asChild size="lg" className="w-full gap-2 sm:w-auto">
                    <Link href="/iban">
                      Abrir IBAN Scanner
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>

                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="w-full border-secondary-foreground/20 text-secondary-foreground hover:border-secondary-foreground/35 hover:bg-secondary-foreground/5 sm:w-auto"
                  >
                    <Link href="/bancos">Ver comparador de bancos</Link>
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border border-secondary-foreground/10 bg-secondary-foreground/5 p-6 backdrop-blur">
                <p className="text-xs font-black uppercase tracking-wide text-secondary-foreground/70">
                  Ejemplo rápido
                </p>
                <p className="mt-3 font-mono text-sm md:text-base">
                  ES91 2100 0418 4502 0005 1332
                </p>
                <div className="mt-5 grid gap-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-secondary-foreground/70">País</span>
                    <span className="font-semibold">España</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-secondary-foreground/70">SEPA</span>
                    <span className="font-semibold text-accent">Sí</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-secondary-foreground/70">Longitud</span>
                    <span className="font-semibold">24</span>
                  </div>
                </div>
                <p className="mt-5 text-xs text-secondary-foreground/70">
                  Esta herramienta no mueve dinero: solo valida y explica el
                  formato del IBAN.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>
      </Reveal>

      {/* 5. Selección de bancos */}
      <Reveal>
        <HomeBanksPreview />
      </Reveal>

      {/* 5.1 Calculadora Interactiva de Rendimiento de Ahorros */}
      <Reveal>
      <section className="py-12 border-t border-border">
        <Container>
          <SavingsCalculator />
        </Container>
      </section>
      </Reveal>

      {/* 5.2 Recomendador Inteligente / IBAN Matchmaker Quiz */}
      <Reveal>
      <section className="py-12 border-t border-border bg-muted/20">
        <Container>
          <BankQuiz />
        </Container>
      </section>
      </Reveal>

      {/* 6. Valor */}
      <Reveal>
        <Benefits />
      </Reveal>
      <Reveal>
        <CurrencyComparison />
      </Reveal>

      {/* 7. Contenido + FAQ */}
      <Reveal>
        <HomeHowItWorks />
      </Reveal>
      <Reveal>
        <HomeVlogsPreview />
      </Reveal>
      <Reveal>
        <HomeFaqPreview />
      </Reveal>

      {/* 7.5 Newsletter (A16) */}
      <Reveal>
        <section className="border-t border-border py-16 md:py-20">
          <Container>
            <NewsletterForm variant="section" source="home:es" />
          </Container>
        </section>
      </Reveal>

      {/* 8. Conversión */}
      <Reveal>
        <CtaSection />
      </Reveal>
    </>
  );
}
