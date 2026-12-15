import type { Metadata } from "next";
import { notFound } from "next/navigation";

import IbanCountryPage, {
  ibanCountryDescription,
  ibanCountryTitle,
} from "@/components/iban/IbanCountryPage";
import { IBAN_COUNTRIES, getIbanCountry } from "@/lib/ibanCountries";
import { DEFAULT_OG_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return IBAN_COUNTRIES.map((country) => ({
    pais: country.code.toLowerCase(),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pais: string }>;
}): Promise<Metadata> {
  const { pais } = await params;
  const country = getIbanCountry(pais);
  if (!country) return {};
  const slug = country.code.toLowerCase();
  const title = ibanCountryTitle(country, "es");
  const description = ibanCountryDescription(country, "es");
  return {
    title,
    description,
    alternates: {
      canonical: `/iban/${slug}`,
      languages: {
        es: `/iban/${slug}`,
        en: `/en/iban/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/iban/${slug}`,
      type: "website",
      locale: "es_ES",
      siteName: SITE_NAME,
      images: [{ url: DEFAULT_OG_IMAGE_URL }],
    },
  };
}

export default async function IbanPaisPage({
  params,
}: {
  params: Promise<{ pais: string }>;
}) {
  const { pais } = await params;
  const country = getIbanCountry(pais);
  if (!country) notFound();
  return <IbanCountryPage country={country} locale="es" />;
}
