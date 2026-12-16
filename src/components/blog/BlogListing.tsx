// src/components/blog/BlogListing.tsx
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";

import type { BlogPostPreview } from "@/lib/blog/types";
import LocalizedLink from "@/components/i18n/LocalizedLink";
import { useLocale } from "@/components/i18n/LocaleProvider";

// Canonical category slugs per locale, in the logical display order for the
// filter tab bar. Frontmatter uses the consolidated slugs, but a few
// legacy/Sanity posts carry older or cross-language variants; they are folded
// into the canonical bucket for filtering so no article is ever hidden and
// the tabs stay tidy.
const CATEGORY_ORDER: Record<"es" | "en", string[]> = {
  es: [
    "cuentas",
    "bancos",
    "ahorro",
    "tarjetas",
    "inversion",
    "acciones",
    "vivienda",
    "fiscalidad",
    "finanzas",
  ],
  en: [
    "accounts",
    "banking",
    "savings",
    "cards",
    "investing",
    "stocks",
    "housing",
    "taxes",
    "finance",
  ],
};

const CATEGORY_LABELS: Record<string, Record<"es" | "en", string>> = {
  finanzas: { es: "Finanzas", en: "Finance" },
  finance: { es: "Finanzas", en: "Finance" },
  bancos: { es: "Bancos", en: "Banking" },
  banking: { es: "Bancos", en: "Banking" },
  cuentas: { es: "Cuentas", en: "Accounts" },
  accounts: { es: "Cuentas", en: "Accounts" },
  tarjetas: { es: "Tarjetas", en: "Cards" },
  cards: { es: "Tarjetas", en: "Cards" },
  ahorro: { es: "Ahorro", en: "Savings" },
  savings: { es: "Ahorro", en: "Savings" },
  inversion: { es: "Inversión", en: "Investing" },
  investing: { es: "Inversión", en: "Investing" },
  acciones: { es: "Acciones", en: "Stocks" },
  stocks: { es: "Acciones", en: "Stocks" },
  fiscalidad: { es: "Fiscalidad", en: "Taxes" },
  taxes: { es: "Fiscalidad", en: "Taxes" },
  vivienda: { es: "Vivienda", en: "Housing" },
  housing: { es: "Vivienda", en: "Housing" },
};

// Legacy or cross-language category slugs folded into the canonical one.
const CATEGORY_ALIASES: Record<string, string> = {
  "cuentas-bancarias": "cuentas",
  inversiones: "inversion",
  "educacion-financiera": "finanzas",
  "estrategia-financiera-referencia-a-categoria": "finanzas",
};

const ES_TO_EN: Record<string, string> = {
  finanzas: "finance",
  bancos: "banking",
  cuentas: "accounts",
  tarjetas: "cards",
  ahorro: "savings",
  inversion: "investing",
  acciones: "stocks",
  fiscalidad: "taxes",
  vivienda: "housing",
};

const EN_TO_ES: Record<string, string> = {
  finance: "finanzas",
  banking: "bancos",
  accounts: "cuentas",
  cards: "tarjetas",
  savings: "ahorro",
  investing: "inversion",
  stocks: "acciones",
  taxes: "fiscalidad",
  housing: "vivienda",
};

function canonicalCategory(raw: string | undefined, locale: "es" | "en"): string {
  const slug = (raw ?? "general").trim().toLowerCase() || "general";
  const aliased = CATEGORY_ALIASES[slug] ?? slug;
  if (locale === "en") return ES_TO_EN[aliased] ?? aliased;
  return EN_TO_ES[aliased] ?? aliased;
}

function categoryLabel(slug: string, locale: "es" | "en"): string {
  const known = CATEGORY_LABELS[slug]?.[locale];
  if (known) return known;
  const normalized = slug.replace(/-/g, " ");
  return normalized
    ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
    : slug;
}

function formatDate(value: string, locale: "es" | "en"): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(locale === "en" ? "en-US" : "es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function coverSrc(post: BlogPostPreview): string | undefined {
  if (typeof post.coverImage === "string" && post.coverImage) return post.coverImage;
  if (typeof post.image === "string" && post.image) return post.image;
  return undefined;
}

// Formal newspaper-style section tab: Space Grotesk label, deep-green active
// state (the `primary` token is #163300 on light surfaces and flips to a
// legible light green on dark ones), muted inactive state. The active
// underline is an absolutely-positioned span inside the button so it is
// never clipped by the horizontally scrolling tab row.
function tabClass(isActive: boolean): string {
  return `relative shrink-0 whitespace-nowrap pb-3 font-display text-[13px] uppercase tracking-[0.12em] transition-colors ${
    isActive
      ? "font-semibold text-primary"
      : "font-medium text-muted-foreground hover:text-foreground"
  }`;
}

function TabUnderline() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
    />
  );
}

function TabCount({ count }: { count: number }) {
  return (
    <span className="ml-1.5 text-[11px] font-medium tracking-normal text-muted-foreground">
      {count}
    </span>
  );
}

function CoverFallback({ large = false }: { large?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center bg-secondary"
    >
      <span
        className={`font-display font-bold text-white ${
          large ? "text-7xl" : "text-5xl"
        }`}
      >
        F€
      </span>
    </div>
  );
}

function PostCard({
  post,
  locale,
  priority = false,
}: {
  post: BlogPostPreview;
  locale: "es" | "en";
  priority?: boolean;
}) {
  const cover = coverSrc(post);
  const cat = canonicalCategory(post.category, locale);
  const description =
    (post.description ?? "").trim() || (post.excerpt ?? "").trim() || "";

  return (
    <article className="group h-full overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-shadow hover:shadow-card">
      <LocalizedLink href={`/blog/${post.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          {cover ? (
            <Image
              src={cover}
              alt={post.title}
              fill
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
              priority={priority}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <CoverFallback />
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-text">
              {categoryLabel(cat, locale)}
            </span>
            <time
              dateTime={post.date}
              className="text-xs font-medium text-muted-foreground"
            >
              {formatDate(post.date, locale)}
            </time>
            {post.readingTime ? (
              <span className="text-xs text-muted-foreground">
                {post.readingTime}
              </span>
            ) : null}
          </div>
          <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug tracking-tight text-card-foreground transition-colors group-hover:text-primary-text">
            {post.title}
          </h3>
          {description ? (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </LocalizedLink>
    </article>
  );
}

function FeaturedCard({
  post,
  locale,
  eyebrow,
}: {
  post: BlogPostPreview;
  locale: "es" | "en";
  eyebrow?: string;
}) {
  const cover = coverSrc(post);
  const cat = canonicalCategory(post.category, locale);
  const description =
    (post.description ?? "").trim() || (post.excerpt ?? "").trim() || "";
  const eyebrowText =
    eyebrow ?? (locale === "en" ? "Latest article" : "Último artículo");

  return (
    <article className="group overflow-hidden rounded-xl bg-secondary shadow-soft">
      <LocalizedLink
        href={`/blog/${post.slug}`}
        className="grid md:grid-cols-2"
      >
        <div className="relative aspect-[16/9] overflow-hidden md:aspect-auto md:min-h-[320px]">
          {cover ? (
            <Image
              src={cover}
              alt={post.title}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              priority
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <CoverFallback large />
          )}
        </div>
        <div className="flex flex-col justify-center p-6 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-light">
            {eyebrowText}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-light">
              {categoryLabel(cat, locale)}
            </span>
            <time
              dateTime={post.date}
              className="text-xs font-medium text-secondary-foreground/75"
            >
              {formatDate(post.date, locale)}
            </time>
            {post.readingTime ? (
              <span className="text-xs text-secondary-foreground/75">
                {post.readingTime}
              </span>
            ) : null}
          </div>
          <h2 className="mt-3 text-balance text-2xl font-black leading-tight tracking-tight text-white md:text-3xl">
            {post.title}
          </h2>
          {description ? (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-secondary-foreground/80 md:text-base">
              {description}
            </p>
          ) : null}
        </div>
      </LocalizedLink>
    </article>
  );
}

export default function BlogListing({ posts }: { posts: BlogPostPreview[] }) {
  const { locale } = useLocale();
  const [active, setActive] = useState<string>("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      const cat = canonicalCategory(post.category, locale);
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    const ordered = CATEGORY_ORDER[locale].filter((slug) => counts.has(slug));
    const extras = [...counts.keys()]
      .filter((slug) => !ordered.includes(slug))
      .sort((a, b) => a.localeCompare(b));
    return [...ordered, ...extras].map((slug) => ({
      slug,
      label: categoryLabel(slug, locale),
      count: counts.get(slug) ?? 0,
    }));
  }, [posts, locale]);

  const filtered = useMemo(() => {
    const base =
      active === "all"
        ? [...posts]
        : posts.filter(
            (post) => canonicalCategory(post.category, locale) === active,
          );
    return base.sort((a, b) => {
      const diff = new Date(b.date).getTime() - new Date(a.date).getTime();
      return sort === "newest" ? diff : -diff;
    });
  }, [posts, active, locale, sort]);

  const [featured, ...rest] = filtered;

  const allLabel = locale === "en" ? "All" : "Todos";
  const emptyLabel =
    locale === "en"
      ? "No articles in this category yet."
      : "Todavía no hay artículos en esta categoría.";
  const featuredEyebrow =
    sort === "oldest"
      ? locale === "en"
        ? "Oldest article"
        : "Artículo más antiguo"
      : undefined;

  return (
    <section className="mt-12">
      <div className="relative flex items-end justify-between gap-4 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border after:content-['']">
        <div
          className="flex min-w-0 gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label={locale === "en" ? "Filter by category" : "Filtrar por categoría"}
        >
          <button
            type="button"
            onClick={() => setActive("all")}
            aria-pressed={active === "all"}
            className={tabClass(active === "all")}
          >
            {allLabel}
            <TabCount count={posts.length} />
            {active === "all" ? <TabUnderline /> : null}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActive(cat.slug)}
              aria-pressed={active === cat.slug}
              className={tabClass(active === cat.slug)}
            >
              {cat.label}
              <TabCount count={cat.count} />
              {active === cat.slug ? <TabUnderline /> : null}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center pb-3 pl-2">
          <select
            value={sort}
            onChange={(event) =>
              setSort(event.target.value as "newest" | "oldest")
            }
            aria-label={locale === "en" ? "Sort articles" : "Ordenar artículos"}
            className="cursor-pointer appearance-none bg-transparent pr-5 font-display text-[13px] font-medium uppercase tracking-[0.12em] text-primary transition-colors hover:text-primary-accent focus:outline-none"
          >
            <option value="newest">
              {locale === "en" ? "Newest" : "Más recientes"}
            </option>
            <option value="oldest">
              {locale === "en" ? "Oldest" : "Más antiguos"}
            </option>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none -ml-4 h-3.5 w-3.5 shrink-0 text-muted-foreground"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-base text-muted-foreground">{emptyLabel}</p>
      ) : (
        <>
          {featured ? (
            <div className="mt-8">
              <FeaturedCard
                post={featured}
                locale={locale}
                eyebrow={featuredEyebrow}
              />
            </div>
          ) : null}
          {rest.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post, idx) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  locale={locale}
                  priority={idx < 3}
                />
              ))}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
