// src/lib/savingsRates.ts
// Savings-rate ranking (single source of truth, used by the /comparativa
// hub and the homepage rates block). Rates are the STANDARD (non-promo) EUR
// rates exactly as stated in src/lib/banks.ts. No scores are invented:
// banks that state no rate in banks.ts cannot appear here. `productType`
// distinguishes bank savings accounts from broker / money-market cash,
// because the protection regime differs — keep it honest.
import type { Locale } from "@/lib/i18n";

/** ISO date the rates below were last checked against official sources. */
export const SAVINGS_RATES_AS_OF = "2026-12-06";

export type RankedBank = {
  slug: string;
  rate: string;
  rateNote: Record<Locale, string>;
  productType: Record<Locale, string>;
};

export const SAVINGS_RANKING: RankedBank[] = [
  {
    slug: "trading-212",
    rate: "2.80%",
    rateNote: { es: "Trading 212 EU GmbH, hasta 100.000 € por cuenta; 2,50% en Trading 212 Markets Ltd", en: "Trading 212 EU GmbH, up to €100,000 per account; 2.50% at Trading 212 Markets Ltd" },
    productType: { es: "Efectivo en bróker", en: "Cash at broker" },
  },
  {
    slug: "trade-republic",
    rate: "2.50%",
    rateNote: { es: "Promo: 4% nuevos clientes hasta 20.000 €, hasta 1 mar 2027", en: "Promo: 4% for new clients up to €20,000 until 1 Mar 2027" },
    productType: { es: "Efectivo en bróker-banco", en: "Cash at broker-bank" },
  },
  {
    slug: "freedom24",
    rate: "2.42%",
    rateNote: { es: "Cuenta D, variable según euríbor", en: "D Account, variable with EURIBOR" },
    productType: { es: "Efectivo en bróker", en: "Cash at broker" },
  },
  {
    slug: "wise",
    rate: "~2.30%",
    rateNote: { es: "Wise Interest, variable, capital en riesgo", en: "Wise Interest, variable, capital at risk" },
    productType: { es: "Fondo monetario (EMI)", en: "Money-market fund (EMI)" },
  },
  {
    slug: "klarna",
    rate: "2.22%",
    rateNote: { es: "Cuenta Flex, variable", en: "Flex account, variable" },
    productType: { es: "Cuenta de ahorro bancaria", en: "Bank savings account" },
  },
  {
    slug: "revolut",
    rate: "1.15%",
    rateNote: { es: "Plan Estándar en España; planes superiores pagan más", en: "Standard plan in Spain; higher plans pay more" },
    productType: { es: "Cuenta de ahorro bancaria", en: "Bank savings account" },
  },
  {
    slug: "plum",
    rate: "1.12%",
    rateNote: { es: "Hasta 1,12% en el plan gratuito, variable", en: "Up to 1.12% on the free plan, variable" },
    productType: { es: "Fondo monetario (EMI)", en: "Money-market fund (EMI)" },
  },
  {
    slug: "n26",
    rate: "0.50%",
    rateNote: { es: "Plan Estándar; 1,30% con Metal", en: "Standard plan; 1.30% with Metal" },
    productType: { es: "Cuenta de ahorro bancaria", en: "Bank savings account" },
  },
];
