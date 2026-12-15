import type { Metadata } from "next";

import BicIndexPage from "@/components/bic/BicIndexPage";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const TITLE = "Códigos BIC/SWIFT de bancos en Europa";
const DESCRIPTION =
  "Código BIC/SWIFT de Revolut, N26, Wise, Santander, BBVA, CaixaBank y los demás bancos que comparamos, verificado en la web oficial de cada entidad. Dentro de SEPA basta el IBAN.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/bic",
    languages: { es: "/bic", en: "/en/bic" },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/bic`,
    type: "website",
    locale: "es_ES",
    siteName: SITE_NAME,
  },
};

export default function BicIndexRoutePage() {
  return <BicIndexPage locale="es" />;
}
