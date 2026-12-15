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
  const title = bicBankTitle(bank, "en");
  const description = bicBankDescription(bank, "en");
  return {
    title,
    description,
    alternates: {
      canonical: `/en/bic/${slug}`,
      languages: { es: `/bic/${slug}`, en: `/en/bic/${slug}` },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/en/bic/${slug}`,
      type: "website",
      locale: "en_GB",
      siteName: SITE_NAME,
      images: [{ url: DEFAULT_OG_IMAGE_URL }],
    },
  };
}

export default async function BicBankEnRoutePage({
  params,
}: {
  params: Promise<{ bank: string }>;
}) {
  const { bank: slug } = await params;
  const bank = publishedBanks.find((b) => b.slug === slug);
  if (!bank) notFound();
  return <BicBankPage bank={bank} locale="en" />;
}
