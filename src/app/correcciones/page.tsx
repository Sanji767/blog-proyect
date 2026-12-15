import type { Metadata } from "next";

import { CorrectionsPage } from "@/components/trust/TrustPages";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const TITLE = "Correcciones: registro público";
const DESCRIPTION =
  "Registro público de correcciones de FinanzasEU: cada error detectado, con su fecha y explicación. La confianza se construye enseñando las correcciones, no escondiéndolas.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/correcciones",
    languages: { es: "/correcciones", en: "/en/correcciones" },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/correcciones`,
    type: "website",
    locale: "es_ES",
    siteName: SITE_NAME,
  },
};

export default function CorreccionesPage() {
  return <CorrectionsPage locale="es" />;
}
