import type { Metadata } from "next";

import IbanClient from "./IbanClient";
import IbanCountryLinks from "@/components/iban/IbanCountryLinks";
import IbanGuideContent, { IBAN_FAQ } from "@/components/iban/IbanGuideContent";
import { DEFAULT_OG_IMAGE_URL, SITE_LOGO_URL, SITE_NAME, SITE_URL, toJsonLd } from "@/lib/seo";

const TITLE = "Validador IBAN gratis: comprueba país, banco y SEPA";
const DESCRIPTION =
  "Comprueba si un IBAN es válido y por qué: país, longitud, dígitos de control, SEPA y banco emisor. 100% en tu navegador, sin enviar el IBAN a ningún servidor. Modo masivo incluido.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/iban",
    languages: {
      es: "/iban",
      en: "/en/iban",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/iban`,
    type: "website",
    locale: "es_ES",
    siteName: SITE_NAME,
    images: [{ url: DEFAULT_OG_IMAGE_URL }],
  },
};

export default function IbanPage() {
  const pageUrl = `${SITE_URL}/iban`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Validador IBAN", item: pageUrl },
    ],
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#app`,
    name: "Validador IBAN",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    url: pageUrl,
    description: DESCRIPTION,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: SITE_LOGO_URL },
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: IBAN_FAQ.es.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <section className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(appJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(faqJsonLd) }}
      />

      <IbanClient />
      <IbanCountryLinks locale="es" />
      <IbanGuideContent locale="es" />
    </section>
  );
}
