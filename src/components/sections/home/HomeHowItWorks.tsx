// src/components/sections/home/HomeHowItWorks.tsx

import Container from "@/components/layout/Container";
import type { Locale } from "@/lib/i18n";

const COPY = {
  es: {
    kicker: "Cómo funciona",
    titlePrefix: "Tres pasos.",
    titleHighlight: "Cero ruido.",
    desc: "FinanzasEU no es un banco ni una asesoría cara. Es una guía para descartar lo que no te sirve y quedarte con lo que sí.",
    steps: [
      {
        step: "1",
        title: "Elige tu perfil",
        desc: "Remoto, viajero, nómina, autónomo… cada caso tiene requisitos distintos (IBAN, países admitidos, límites).",
      },
      {
        step: "2",
        title: "Compara con criterios claros",
        desc: "Comisiones, IBAN, requisitos y letra pequeña: fichas claras con pros y contras, sin letra pequeña.",
      },
      {
        step: "3",
        title: "Decide y pasa a la acción",
        desc: "Lee el análisis completo y abre la cuenta en la web oficial, en minutos.",
      },
    ],
  },
  en: {
    kicker: "How it works",
    titlePrefix: "Three steps.",
    titleHighlight: "Zero noise.",
    desc: "FinanzasEU isn’t a bank and isn’t pricey advice. It’s an editorial guide to discard what doesn’t fit and keep what does.",
    steps: [
      {
        step: "1",
        title: "Pick your profile",
        desc: "Remote, travel, salary, self-employed… each case has different requirements (IBAN, eligibility, limits).",
      },
      {
        step: "2",
        title: "Compare with clear criteria",
        desc: "Fees, IBAN, requirements and fine print: clear bank profiles with pros and cons, no fine print.",
      },
      {
        step: "3",
        title: "Decide and take action",
        desc: "Read the full analysis and open the account on the official website, in minutes.",
      },
    ],
  },
} as const;

export default function HomeHowItWorks({ locale = "es" }: { locale?: Locale }) {
  const copy = COPY[locale];
  const steps = copy.steps;
  return (
    <section className="border-t border-border bg-background py-16 md:py-24">
      <Container>
        <header className="mx-auto mb-10 max-w-3xl space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
            {copy.kicker}
          </p>

          <h2 className="text-balance text-3xl font-black tracking-tight md:text-5xl">
            {copy.titlePrefix}{" "}
            <span className="text-primary-text">{copy.titleHighlight}</span>
          </h2>

          <p className="text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">
            {copy.desc}
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((s, idx) => (
            <article
              key={s.step}
              className="group relative overflow-hidden rounded-2xl bg-secondary p-7 text-secondary-foreground shadow-soft transition-shadow"
            >
              <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-primary/12 blur-3xl" />

              <div className="relative inline-flex h-12 w-12 items-center justify-center bg-accent text-accent-foreground">
                <span className="text-lg font-black">{s.step}</span>
              </div>

              <h3 className="relative mt-5 text-xl font-black text-accent">
                {s.title}
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-secondary-foreground/80">
                {s.desc}
              </p>

              {idx < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-7 hidden text-2xl font-black text-secondary-foreground/10 md:block"
                >
                  →
                </span>
              ) : null}
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
