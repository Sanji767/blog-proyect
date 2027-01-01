// src/lib/savingsRates.ts
// Savings-rate ranking (single source of truth, used by the /comparativa
// hub and the homepage rates block). Rates are the STANDARD (non-promo) EUR
// rates exactly as stated in src/lib/banks.ts. No scores are invented:
// banks that state no rate in banks.ts cannot appear here. Freedom24 and
// Plum were removed 2027-01-01: their standard/free-plan EUR rates could
// not be verified on official pages (Plum only publishes "up to 2.64%"
// with no plan breakdown). `productType`
// distinguishes bank savings accounts from broker / money-market cash,
// because the protection regime differs — keep it honest.
import type { Locale } from "@/lib/i18n";

/** ISO date the rates below were last checked against official sources. */
export const SAVINGS_RATES_AS_OF = "2027-01-01";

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
    rateNote: { es: "Trading 212 EU GmbH, hasta 100.000 € por cuenta; 2,75% en Trading 212 Markets Ltd", en: "Trading 212 EU GmbH, up to €100,000 per account; 2.75% at Trading 212 Markets Ltd" },
    productType: { es: "Efectivo en bróker", en: "Cash at broker" },
  },
  {
    slug: "trade-republic",
    rate: "2.75%",
    rateNote: { es: "2,75% TIN estándar; promo nuevos clientes 4,07% TAE (4% TIN) hasta 20.000 €, hasta 1 mar 2027", en: "2.75% nominal standard; new-client promo 4.07% AER (4% nominal) up to €20,000 until 1 Mar 2027" },
    productType: { es: "Efectivo en bróker-banco", en: "Cash at broker-bank" },
  },
  {
    slug: "revolut",
    rate: "2.75%",
    rateNote: { es: "Plan Estándar en España, 2,75% TAE hasta 100.000 €; Ultra 3% TAE", en: "Standard plan in Spain, 2.75% AER up to €100,000; Ultra 3% AER" },
    productType: { es: "Cuenta de ahorro bancaria", en: "Bank savings account" },
  },
  {
    slug: "wise",
    rate: "~2.32%",
    rateNote: { es: "Wise Interest en EUR tras comisión del 0,26% (dato oficial 10 nov 2026), variable, capital en riesgo", en: "Wise Interest in EUR after the 0.26% fee (official figure 10 Nov 2026), variable, capital at risk" },
    productType: { es: "Fondo monetario (EMI)", en: "Money-market fund (EMI)" },
  },
  {
    slug: "klarna",
    rate: "2.22%",
    rateNote: { es: "Cuenta Flex, 2,22% TAE (2,20% TIN), variable", en: "Flex account, 2.22% AER (2.20% nominal), variable" },
    productType: { es: "Cuenta de ahorro bancaria", en: "Bank savings account" },
  },
  {
    slug: "n26",
    rate: "0.50%",
    rateNote: { es: "Plan Estándar; 1,30% con Metal", en: "Standard plan; 1.30% with Metal" },
    productType: { es: "Cuenta de ahorro bancaria", en: "Bank savings account" },
  },
];
