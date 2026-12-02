// src/components/sections/home/HomeUkFeatured.tsx
// EN homepage UK-first featured guides: the three UK money guides that match
// where EN traffic actually comes from (UK = 40% of Search Console
// impressions). Titles/descriptions/images come from the articles'
// frontmatter via getPostBySlug — never hardcoded copies.
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import Container from "@/components/layout/Container";
import { getPostBySlug } from "@/lib/blog";
import { formatIsoYmdToEnDate } from "@/lib/seo";

const UK_FEATURED_SLUGS = [
  "best-cash-isa-uk-december-2026-bank-rate-4-percent",
  "best-bank-accounts-16-year-olds-uk-2026",
  "best-no-fx-travel-cards-uk-2026-starling-monzo-chase",
] as const;

export default async function HomeUkFeatured() {
  const posts = (
    await Promise.all(UK_FEATURED_SLUGS.map((slug) => getPostBySlug(slug, "en")))
  ).filter((post) => post !== null);

  if (posts.length === 0) return null;

  return (
    <section className="border-t border-border bg-muted/30 py-16 md:py-24">
      <Container>
        <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
              UK money guides
            </p>
            <h2 className="text-balance text-3xl font-black tracking-tight md:text-5xl">
              For readers in the{" "}
              <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
                UK
              </span>
            </h2>
            <p className="max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">
              Cash ISAs, first bank accounts at 16, and travel cards with no
              foreign transaction fees — checked against official UK sources.
            </p>
          </div>

          <Link
            href="/en/blog"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-input px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted md:self-auto"
          >
            All guides
            <ArrowRight className="h-4 w-4" />
          </Link>
        </header>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {posts.map((post) => {
            const dateLabel = formatIsoYmdToEnDate(post.date);
            return (
              <article
                key={post.slug}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-shadow hover:shadow-card"
              >
                {typeof post.image === "string" ? (
                  <Link
                    href={`/en/blog/${post.slug}`}
                    className="relative block aspect-[16/9] overflow-hidden"
                  >
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      sizes="(min-width: 768px) 33vw, 100vw"
                    />
                  </Link>
                ) : null}

                <div className="flex flex-1 flex-col p-6">
                  {dateLabel ? (
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      {dateLabel}
                    </p>
                  ) : null}
                  <h3 className="mt-2 text-balance font-display text-xl font-bold leading-snug tracking-tight">
                    <Link
                      href={`/en/blog/${post.slug}`}
                      className="text-foreground hover:underline hover:underline-offset-4"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  {post.description ? (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {post.description}
                    </p>
                  ) : null}
                  <p className="mt-auto pt-5">
                    <Link
                      href={`/en/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary-text hover:underline hover:underline-offset-4"
                    >
                      Read the guide
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
