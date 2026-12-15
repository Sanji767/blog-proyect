import type { Metadata } from "next";

import IbanEmbedWidget from "@/components/iban/IbanEmbedWidget";

// Embed route for third-party iframes: standalone (AppChrome renders no
// header/footer/cookie banner here, analytics never loads), fully
// static, noindex — the indexable landing is /en/herramientas/iban-widget.
export const metadata: Metadata = {
  title: "IBAN checker",
  description:
    "Free embeddable widget to validate an IBAN: country, length and mod-97 check digits, with no cookies and no tracking.",
  robots: { index: false, follow: true },
  alternates: {
    canonical: "/en/herramientas/iban-widget",
    languages: {
      es: "/embed/iban",
      en: "/en/embed/iban",
    },
  },
};

export default function EmbedIbanPageEn() {
  return (
    <div style={{ background: "#ffffff", padding: 12 }}>
      <IbanEmbedWidget locale="en" />
    </div>
  );
}
