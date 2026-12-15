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
    country: country.code.toLowerCase(),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country: slugParam } = await params;
  const country = getIbanCountry(slugParam);
  if (!country) return {};
  const slug = country.code.toLowerCase();
  const title = ibanCountryTitle(country, "en");
  const description = ibanCountryDescription(country, "en");
  return {
    title,
    description,
    alternates: {
      canonical: `/en/iban/${slug}`,
      languages: {
        es: `/iban/${slug}`,
        en: `/en/iban/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/en/iban/${slug}`,
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      images: [{ url: DEFAULT_OG_IMAGE_URL }],
    },
  };
}

export default async function IbanCountryPageEn({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country: slugParam } = await params;
  const country = getIbanCountry(slugParam);
  if (!country) notFound();
  return <IbanCountryPage country={country} locale="en" />;
}
