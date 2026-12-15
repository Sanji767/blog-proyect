import type { Metadata } from "next";
import { notFound } from "next/navigation";

import BicBankPage, {
  bicBankDescription,
  bicBankTitle,
} from "@/components/bic/BicBankPage";
import { publishedBanks } from "@/lib/banks";
import { DEFAULT_OG_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedBanks.map((bank) => ({ bank: bank.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bank: string }>;
}): Promise<Metadata> {
  const { bank: slug } = await params;
  const bank = publishedBanks.find((b) => b.slug === slug);
  if (!bank) return {};
  const title = bicBankTitle(bank, "es");
  const description = bicBankDescription(bank, "es");
  return {
    title,
    description,
    alternates: {
      canonical: `/bic/${slug}`,
      languages: { es: `/bic/${slug}`, en: `/en/bic/${slug}` },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/bic/${slug}`,
      type: "website",
      locale: "es_ES",
      siteName: SITE_NAME,
      images: [{ url: DEFAULT_OG_IMAGE_URL }],
    },
  };
}

export default async function BicBankRoutePage({
  params,
}: {
  params: Promise<{ bank: string }>;
}) {
  const { bank: slug } = await params;
  const bank = publishedBanks.find((b) => b.slug === slug);
  if (!bank) notFound();
  return <BicBankPage bank={bank} locale="es" />;
}
