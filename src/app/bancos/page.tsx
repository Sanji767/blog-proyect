// src/app/bancos/page.tsx
import type { Metadata } from "next";

import BankComparisonPage from "@/components/bancos/BankComparisonPage";
import { PUBLISHED_BANK_COUNT } from "@/lib/banks";

export const metadata: Metadata = {
  title: "Comparador de bancos europeos 2026",
  description:
    `Compara ${PUBLISHED_BANK_COUNT} bancos europeos como Revolut, N26, Wise o bunq. Filtra por cuota 0 € confirmada, IBAN español, soporte en español y multidivisa, con datos verificados y fecha de comprobación.`,
  alternates: {
    canonical: "https://finanzaseu.com/bancos",
    languages: {
      es: "https://finanzaseu.com/bancos",
      en: "https://finanzaseu.com/en/bancos",
    },
  },
  openGraph: {
    title: "Comparador de bancos europeos 2026",
    description:
      "Encuentra el banco europeo que mejor encaja con tu perfil: viajero, freelance, empresa o expatriado.",
    url: "https://finanzaseu.com/bancos",
    type: "website",
    siteName: "FinanzasEU",
  },
};

export default function BancosPage() {
  return <BankComparisonPage locale="es" />;
}
