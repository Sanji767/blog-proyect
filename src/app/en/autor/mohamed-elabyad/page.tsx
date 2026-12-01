import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Container from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import {
  AUTHOR_BIO_EN,
  AUTHOR_JOB_TITLE_EN,
  AUTHOR_NAME,
  AUTHOR_PATH_EN,
  AUTHOR_PATH_ES,
  AUTHOR_SAME_AS,
} from "@/lib/author";
import { getAllPostPreviews } from "@/lib/blog";
import { SITE_LOGO_URL, SITE_NAME, SITE_URL, toJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Mohamed Elabyad — Author and Editor of FinanzasEU",
  description:
    "Mohamed Elabyad, founder and editor of FinanzasEU: guides and comparisons of European banks with data verified against official sources.",
  alternates: {
    canonical: AUTHOR_PATH_EN,
    languages: {
      es: AUTHOR_PATH_ES,
      en: AUTHOR_PATH_EN,
    },
  },
  openGraph: {
    title: "Mohamed Elabyad — Author and Editor of FinanzasEU",
    description:
      "Mohamed Elabyad, founder and editor of FinanzasEU: guides and comparisons of European banks with data verified against official sources.",
    url: `${SITE_URL}${AUTHOR_PATH_EN}`,
    type: "profile",
    locale: "en_US",
    siteName: SITE_NAME,
  },
};

export default async function AuthorPage() {
  const pageUrl = `${SITE_URL}${AUTHOR_PATH_EN}`;
  const latest = (await getAllPostPreviews("en")).slice(0, 6);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/en` },
      { "@type": "ListItem", position: 2, name: AUTHOR_NAME, item: pageUrl },
    ],
  };

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${pageUrl}#profile`,
    url: pageUrl,
    inLanguage: "en-US",
    mainEntity: {
      "@type": "Person",
      "@id": `${pageUrl}#person`,
      name: AUTHOR_NAME,
      url: pageUrl,
      jobTitle: AUTHOR_JOB_TITLE_EN,
      description: AUTHOR_BIO_EN,
      sameAs: AUTHOR_SAME_AS,
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
        logo: SITE_LOGO_URL,
      },
    },
  };

  return (
    <section className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(profileJsonLd) }}
      />

      <Container className="max-w-5xl space-y-12">
        <header className="space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
            Author
          </p>
          <h1 className="text-balance text-4xl font-black tracking-tight md:text-6xl">
            Mohamed{" "}
            <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
              Elabyad
            </span>
          </h1>
          <p className="text-sm font-semibold text-muted-foreground">
            {AUTHOR_JOB_TITLE_EN}
          </p>
          <p className="mx-auto max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {AUTHOR_BIO_EN}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild variant="outline">
              <a
                href="https://www.linkedin.com/in/mohamed-elabyad"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </Button>
            <Button asChild variant="outline">
              <a
                href="https://www.pinterest.com/finanzaseu/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Pinterest
              </a>
            </Button>
            <Button asChild variant="outline">
              <a
                href="https://flipboard.com/@finanzaseu"
                target="_blank"
                rel="noopener noreferrer"
              >
                Flipboard
              </a>
            </Button>
          </div>
        </header>

        <section className="space-y-6">
          <h2 className="text-2xl font-black tracking-tight">
            Latest articles
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {latest.map((post) => (
              <Link
                key={post.slug}
                href={`/en/blog/${post.slug}`}
                className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition-colors hover:border-primary/40"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {new Date(post.date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <h3 className="mt-2 text-lg font-black tracking-tight group-hover:text-primary">
                  {post.title}
                </h3>
                {post.description ? (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {post.description}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
          <div className="text-center">
            <Button asChild size="lg" className="gap-2">
              <Link href="/en/blog">
                View all articles
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </Container>
    </section>
  );
}
