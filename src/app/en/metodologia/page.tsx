import type { Metadata } from "next";

import { MethodologyPage } from "@/components/trust/TrustPages";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const TITLE = "Methodology: how we verify every figure";
const DESCRIPTION =
  "How FinanzasEU verifies fees, requirements and interest rates: official bank sources, ECB and Banco de España, Sunday and monthly audits, what “unconfirmed” means, and a public corrections log.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/en/metodologia",
    languages: { es: "/metodologia", en: "/en/metodologia" },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/en/metodologia`,
    type: "website",
    locale: "en_GB",
    siteName: SITE_NAME,
  },
};

export default function MethodologyRoutePage() {
  return <MethodologyPage locale="en" />;
}
