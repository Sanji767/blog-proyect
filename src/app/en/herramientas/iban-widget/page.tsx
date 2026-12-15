import type { Metadata } from "next";

import IbanWidgetLanding from "@/components/iban/IbanWidgetLanding";
import { WIDGET_FAQ } from "@/components/iban/ibanWidgetContent";
import { SITE_LOGO_URL, SITE_NAME, SITE_URL, toJsonLd } from "@/lib/seo";

const TITLE = "Free embeddable IBAN checker widget for your website";
const DESCRIPTION =
  "Embed a free IBAN checker on your website or blog: validate country, length and mod-97 check digits for 51 countries with an instant SEPA result. No cookies, no tracking, no sign-up.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/en/herramientas/iban-widget",
    languages: {
      es: "/herramientas/widget-iban",
      en: "/en/herramientas/iban-widget",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/en/herramientas/iban-widget`,
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
  },
};

export default function IbanWidgetPageEn() {
  const pageUrl = `${SITE_URL}/en/herramientas/iban-widget`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/en` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Tools",
        item: `${SITE_URL}/en/herramientas`,
      },
      { "@type": "ListItem", position: 3, name: "IBAN widget", item: pageUrl },
    ],
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#app`,
    name: "FinanzasEU embeddable IBAN checker",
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
    mainEntity: WIDGET_FAQ.en.map((item) => ({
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
      <IbanWidgetLanding locale="en" />
    </section>
  );
}
