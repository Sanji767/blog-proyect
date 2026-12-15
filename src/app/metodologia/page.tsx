import type { Metadata } from "next";

import { MethodologyPage } from "@/components/trust/TrustPages";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const TITLE = "Metodología: cómo verificamos cada dato";
const DESCRIPTION =
  "Cómo verifica FinanzasEU comisiones, requisitos y tipos de interés: fuentes oficiales de cada banco, BCE y Banco de España, auditoría dominical y mensual, qué significa «sin confirmar» y registro público de correcciones.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/metodologia",
    languages: { es: "/metodologia", en: "/en/metodologia" },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/metodologia`,
    type: "website",
    locale: "es_ES",
    siteName: SITE_NAME,
  },
};

export default function MetodologiaPage() {
  return <MethodologyPage locale="es" />;
}
