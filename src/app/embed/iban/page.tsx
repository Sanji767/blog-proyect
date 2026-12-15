import type { Metadata } from "next";

import IbanEmbedWidget from "@/components/iban/IbanEmbedWidget";

// Embed route for third-party iframes: standalone (AppChrome renders no
// header/footer/cookie banner here, analytics never loads), fully
// static, noindex — the indexable landing is /herramientas/widget-iban.
export const metadata: Metadata = {
  title: "Comprobador de IBAN",
  description:
    "Widget integrable y gratuito para validar un IBAN: país, longitud y dígito de control mod-97, sin cookies ni seguimiento.",
  robots: { index: false, follow: true },
  alternates: {
    canonical: "/herramientas/widget-iban",
    languages: {
      es: "/embed/iban",
      en: "/en/embed/iban",
    },
  },
};

export default function EmbedIbanPage() {
  return (
    <div style={{ background: "#ffffff", padding: 12 }}>
      <IbanEmbedWidget locale="es" />
    </div>
  );
}
