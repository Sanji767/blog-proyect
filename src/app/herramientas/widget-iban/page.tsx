import type { Metadata } from "next";

import IbanWidgetLanding from "@/components/iban/IbanWidgetLanding";
import { WIDGET_FAQ } from "@/components/iban/ibanWidgetContent";
import { SITE_LOGO_URL, SITE_NAME, SITE_URL, toJsonLd } from "@/lib/seo";

const TITLE = "Widget comprobador de IBAN gratis para tu web";
const DESCRIPTION =
  "Incrusta gratis un comprobador de IBAN en tu web o blog: valida país, longitud y mod-97 de 51 países con resultado SEPA. Sin cookies, sin rastreo y sin registro.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/herramientas/widget-iban",
    languages: {
      es: "/herramientas/widget-iban",
      en: "/en/herramientas/iban-widget",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/herramientas/widget-iban`,
    type: "website",
    locale: "es_ES",
    siteName: SITE_NAME,
  },
};

export default function WidgetIbanPage() {
  const pageUrl = `${SITE_URL}/herramientas/widget-iban`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Herramientas",
        item: `${SITE_URL}/herramientas`,
      },
      { "@type": "ListItem", position: 3, name: "Widget IBAN", item: pageUrl },
    ],
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#app`,
    name: "Comprobador de IBAN integrable de FinanzasEU",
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
    mainEntity: WIDGET_FAQ.es.map((item) => ({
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
      <IbanWidgetLanding locale="es" />
    </section>
  );
}
