// src/app/en/blog/categoria/[categoria]/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import BlogExplore from "@/components/blog/BlogExplore";
import NewsPostCard from "@/components/blog/NewsPostCard";
import { getCategories, getPostsByCategory } from "@/lib/blog";
import { LEGACY_CATEGORIES } from "@/lib/blog/legacyTaxonomy";
import { withLocale } from "@/lib/i18n";
import {
  DEFAULT_OG_IMAGE_URL,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_URL,
  toJsonLd,
} from "@/lib/seo";

type Props = {
  params: Promise<{
    categoria: string;
  }>;
};

export const dynamicParams = true;
// ISR: cache blog pages for 24 hours. Was force-dynamic/revalidate=0,
// which rendered every visit and crawler hit on the server and burned
// through the Vercel free-tier Fluid CPU (75% warning 2026-12-09).
export const revalidate = 86400;

export async function generateStaticParams(): Promise<Array<{ categoria: string }>> {
  const categories = await getCategories("en");
  return categories.map((cat) => ({ categoria: cat.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const categoria = decodeURIComponent(params.categoria).toLowerCase().trim();
  const categories = await getCategories("en");
  const cat = categories.find((c) => c.slug === categoria);

  if (!cat) {
    const legacy = LEGACY_CATEGORIES.en[categoria];
    if (legacy) permanentRedirect(`/en/blog/categoria/${legacy}`);
    return {
      title: "Category not found",
      robots: { index: false, follow: true },
    };
  }

  return {
    title: cat.title,
    description: `All articles about ${cat.title.toLowerCase()}: guides, reviews and practical tips.`,
    ...(cat.count < 3 ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: `/en/blog/categoria/${encodeURIComponent(categoria)}`,
    },
  };
}

export default async function CategoryPageEn(props: Props) {
  const params = await props.params;
  const locale = "en" as const;
  const categoria = decodeURIComponent(params.categoria).toLowerCase().trim();
  const categories = await getCategories(locale);
  const cat = categories.find((c) => c.slug === categoria);

  // C4: unknown categories return 404 (previously: indexable 200 with an
  // inline "Category not found." message). Categories retired in the
  // taxonomy consolidation (F-04) redirect to their survivor.
  if (!cat) {
    const legacy = LEGACY_CATEGORIES.en[categoria];
    if (legacy) permanentRedirect(`/en/blog/categoria/${legacy}`);
    notFound();
  }

  const posts = await getPostsByCategory(categoria, locale);

  const pageUrl = `${SITE_URL}/en/blog/categoria/${encodeURIComponent(categoria)}`;
  const pageTitle = `${cat.title} | FinanzasEU Blog`;
  const pageDescription = `All articles about ${cat.title.toLowerCase()}: guides, reviews and practical tips.`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/en` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/en/blog` },
      { "@type": "ListItem", position: 3, name: cat.title, item: pageUrl },
    ],
  };

  const categoryCollectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name: pageTitle,
    description: pageDescription,
    inLanguage: "en-US",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: SITE_LOGO_URL },
    },
    primaryImageOfPage: { "@type": "ImageObject", url: DEFAULT_OG_IMAGE_URL },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}/en/blog/${post.slug}`,
        name: post.title,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(categoryCollectionJsonLd) }}
      />

      <header className="space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
          <Link
            href={withLocale("/blog", locale)}
            className="underline-offset-4 hover:underline"
          >
            Blog
          </Link>{" "}
          <span className="text-muted-foreground/70">/</span> Category
        </p>

        <h1 className="text-balance text-4xl font-black tracking-tight md:text-6xl">
          {cat.title}
        </h1>

        <p className="text-base text-muted-foreground md:text-lg">
          {posts.length} article{posts.length !== 1 ? "s" : ""}.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="mt-12 text-base text-muted-foreground">
          No articles in <strong>{cat.title}</strong> yet.
        </p>
      ) : (
        <section className="mt-12">
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post, idx) => (
              <NewsPostCard key={post.slug} post={post} index={idx} showDescription />
            ))}
          </div>
        </section>
      )}

      <BlogExplore locale="en" />
    </>
  );
}
