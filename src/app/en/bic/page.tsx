import type { Metadata } from "next";

import BicIndexPage from "@/components/bic/BicIndexPage";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const TITLE = "BIC/SWIFT codes of banks in Europe";
const DESCRIPTION =
  "BIC/SWIFT codes of Revolut, N26, Wise, Santander, BBVA, CaixaBank and every bank we compare, verified on each bank's official website. Inside SEPA, the IBAN is enough.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/en/bic",
    languages: { es: "/bic", en: "/en/bic" },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/en/bic`,
    type: "website",
    locale: "en_GB",
    siteName: SITE_NAME,
  },
};

export default function BicIndexEnRoutePage() {
  return <BicIndexPage locale="en" />;
}
