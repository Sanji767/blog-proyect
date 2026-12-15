import type { Metadata } from "next";

import { CorrectionsPage } from "@/components/trust/TrustPages";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const TITLE = "Corrections: public log";
const DESCRIPTION =
  "FinanzasEU public corrections log: every error found, with its date and explanation. Trust is built by showing corrections, not hiding them.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/en/correcciones",
    languages: { es: "/correcciones", en: "/en/correcciones" },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/en/correcciones`,
    type: "website",
    locale: "en_GB",
    siteName: SITE_NAME,
  },
};

export default function CorrectionsRoutePage() {
  return <CorrectionsPage locale="en" />;
}
