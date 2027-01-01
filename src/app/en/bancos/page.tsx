// src/app/en/bancos/page.tsx
import type { Metadata } from "next";

import BankComparisonPage from "@/components/bancos/BankComparisonPage";
import { PUBLISHED_BANK_COUNT } from "@/lib/banks";

export const metadata: Metadata = {
  title: "European banks comparison 2026",
  description:
    `Compare ${PUBLISHED_BANK_COUNT} European banks like Revolut, N26, Wise or bunq. Filter by confirmed €0 fee, Spanish IBAN, Spanish support and multi-currency, with verified data and a checked date.`,
  alternates: {
    canonical: "https://finanzaseu.com/en/bancos",
    languages: {
      es: "https://finanzaseu.com/bancos",
      en: "https://finanzaseu.com/en/bancos",
    },
  },
  openGraph: {
    title: "European banks comparison 2026",
    description:
      "Find the bank that fits your profile: traveler, freelancer, business or expat.",
    url: "https://finanzaseu.com/en/bancos",
    type: "website",
    siteName: "FinanzasEU",
    locale: "en_US",
  },
};

export default function BancosPageEn() {
  return <BankComparisonPage locale="en" />;
}
