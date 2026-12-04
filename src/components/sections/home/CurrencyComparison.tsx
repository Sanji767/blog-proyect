"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRightLeft, Info } from "lucide-react";
import React, { useMemo, useState } from "react";

import Container from "@/components/layout/Container";
import { useLocale } from "@/components/i18n/LocaleProvider";

type ComparisonItem = {
  name: string;
  feePercent: number;
  /** The exact condition behind the percentage, as stated in the bank's
   *  FinanzasEU profile (src/lib/banks.ts) — never an invented average. */
  condition: string;
  icon?: React.ReactNode;
};

// FX fees exactly as stated in each provider's profile in src/lib/banks.ts
// (verified 2026-11-20): Revolut Standard = interbank rate, free up to
// €1,000/month Mon–Fri, +1% at weekends; Trading 212 = 0.15%; bunq = real
// Mastercard rate + 0.5%. The slider is capped at €1,000 because that is
// Revolut's free monthly allowance — above it the cost depends on each
// provider's current terms, so we do not model it with an invented number.
const COMPARISON_DATA_BY_LOCALE: Record<"es" | "en", ComparisonItem[]> = {
  es: [
    {
      name: "Revolut (Standard) · lun–vie",
      feePercent: 0,
      condition: "0% hasta 1.000 €/mes",
    },
    {
      name: "Trading 212",
      feePercent: 0.15,
      condition: "0,15% en cambio de divisa",
    },
    {
      name: "bunq",
      feePercent: 0.5,
      condition: "Tipo Mastercard real + 0,5%",
    },
    {
      name: "Revolut (Standard) · fin de semana",
      feePercent: 1,
      condition: "+1% en fin de semana",
    },
  ],
  en: [
    {
      name: "Revolut (Standard) · Mon–Fri",
      feePercent: 0,
      condition: "0% up to €1,000/month",
    },
    {
      name: "Trading 212",
      feePercent: 0.15,
      condition: "0.15% FX fee",
    },
    {
      name: "bunq",
      feePercent: 0.5,
      condition: "Real Mastercard rate + 0.5%",
    },
    {
      name: "Revolut (Standard) · weekend",
      feePercent: 1,
      condition: "+1% at weekends",
    },
  ],
};

const COPY = {
  es: {
    kicker: "Calculadora de divisas",
    titlePrefix: "No dejes que las comisiones",
    titleHighlight: "se coman tu dinero",
    desc: "Mueve el selector para ver cuánto dinero llega realmente al destino cuando envías dinero al extranjero o pagas en otra divisa.",
    amountLabel: "Cantidad a enviar",
    feeSource: "Según su ficha",
    lostFeesSuffix: "en comisiones",
    best: "Mejor opción",
    note: "Comisiones según las fichas de FinanzasEU, verificadas el 20 de noviembre de 2026. Revolut Standard cambia gratis hasta 1.000 €/mes de lunes a viernes y aplica +1% en fin de semana; por encima del límite mensual, el coste depende de las condiciones vigentes de cada entidad. Verifica siempre la tarifa actual en la web oficial.",
  },
  en: {
    kicker: "FX fee calculator",
    titlePrefix: "Don’t let fees",
    titleHighlight: "eat your money",
    desc: "Move the slider to see how much money actually arrives when you send money abroad or pay in another currency.",
    amountLabel: "Amount to send",
    feeSource: "Per its profile",
    lostFeesSuffix: "in fees",
    best: "Best option",
    note: "Fees per the FinanzasEU bank profiles, verified on 20 November 2026. Revolut Standard exchanges free of charge up to €1,000/month Monday to Friday and adds 1% at weekends; above the monthly limit, the cost depends on each provider’s current terms. Always check the current fee on the official website.",
  },
} as const;

export default function CurrencyComparison() {
  const { locale } = useLocale();
  const copy = COPY[locale];
  const numberLocale = locale === "en" ? "en-US" : "es-ES";
  const data = COMPARISON_DATA_BY_LOCALE[locale];

  const [amount, setAmount] = useState(1000);

  const calculateTotal = (val: number, feeP: number) => {
    return val - val * (feeP / 100);
  };

  const bestTotal = useMemo(() => {
    const totals = data.map((item) => calculateTotal(amount, item.feePercent));
    return Math.max(...totals);
  }, [amount, data]);

  return (
    <section className="border-t border-border bg-muted/20 py-16 md:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-foreground">
              <ArrowRightLeft className="h-3.5 w-3.5" />
              {copy.kicker}
            </div>

            <h2 className="text-balance text-3xl font-black tracking-tight md:text-4xl">
              {copy.titlePrefix}{" "}
              <span className="text-primary-text">{copy.titleHighlight}</span>.
            </h2>

            <p className="max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">
              {copy.desc}
            </p>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="space-y-4">
                <div className="flex items-end justify-between gap-4">
                  <label className="text-sm font-semibold text-foreground">
                    {copy.amountLabel}
                  </label>
                  <span className="text-3xl font-black text-foreground">
                    {amount.toLocaleString(numberLocale)} €
                  </span>
                </div>

                <input
                  type="range"
                  min="100"
                  max="1000"
                  step="50"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-primary"
                />

                <div className="flex justify-between text-[10px] font-mono uppercase text-muted-foreground">
                  <span>100 €</span>
                  <span>{(500).toLocaleString(numberLocale)} €</span>
                  <span>{(1000).toLocaleString(numberLocale)} €</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {data.map((item) => {
                const total = calculateTotal(amount, item.feePercent);
                const lost = amount - total;
                const isWinner = total === bestTotal;

                return (
                  <motion.div
                    layout
                    key={item.name}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className={[
                      "relative overflow-hidden rounded-2xl border p-6",
                      "bg-secondary text-secondary-foreground border-secondary shadow-soft",
                      isWinner ? "shadow-card" : "",
                    ].join(" ")}
                  >
                    <div className="pointer-events-none absolute -top-28 -right-28 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />

                    <div className="relative flex items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-secondary-foreground/12 bg-secondary-foreground/5 text-accent">
                          {item.icon ?? item.name[0]}
                        </div>
                        <div>
                          <h3 className="text-sm font-black tracking-tight text-accent">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-[11px] text-secondary-foreground/75">
                            {copy.feeSource}: {item.condition}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="block text-lg font-black tracking-tight">
                          {total.toLocaleString(numberLocale, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                          €
                        </span>
                        <span className="text-[11px] font-medium text-destructive">
                          -{lost.toLocaleString(numberLocale)} € {copy.lostFeesSuffix}
                        </span>
                      </div>
                    </div>

                    {isWinner ? (
                      <div className="absolute -top-2 -right-2 rounded-full bg-accent px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-accent-foreground">
                        {copy.best}
                      </div>
                    ) : null}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            <div className="flex gap-3 rounded-2xl border border-border bg-card p-5 text-foreground shadow-soft">
              <Info className="h-5 w-5 shrink-0 text-primary" />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {copy.note}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
