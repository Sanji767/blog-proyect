import type { Metadata } from "next";

import IbanClient from "@/app/iban/IbanClient";
import IbanCountryLinks from "@/components/iban/IbanCountryLinks";
import IbanGuideContent, { IBAN_FAQ } from "@/components/iban/IbanGuideContent";
import { DEFAULT_OG_IMAGE_URL, SITE_LOGO_URL, SITE_NAME, SITE_URL, toJsonLd } from "@/lib/seo";

const TITLE = "Free IBAN validator: check country, bank and SEPA";
const DESCRIPTION =
  "Check whether an IBAN is valid and why: country, length, check digits, SEPA and issuing bank. 100% in your browser, the IBAN is never sent to a server. Bulk mode included.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/en/iban",
    languages: {
      es: "/iban",
      en: "/en/iban",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/en/iban`,
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    images: [{ url: DEFAULT_OG_IMAGE_URL }],
  },
};

export default function IbanPageEn() {
  const pageUrl = `${SITE_URL}/en/iban`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/en` },
      { "@type": "ListItem", position: 2, name: "IBAN validator", item: pageUrl },
    ],
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#app`,
    name: "IBAN validator",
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
    mainEntity: IBAN_FAQ.en.map((item) => ({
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
      <IbanCountryLinks locale="en" />
      <IbanGuideContent locale="en" />
    </section>
  );
}
