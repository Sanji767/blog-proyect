import "server-only";

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { cache } from "react";

import type { BlogPost, BlogPostPreview, Category, Tag } from "./blog/types";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";
import { sanityConfigured } from "@/sanity/env";
import { sanityFetch } from "@/sanity/lib/fetch";
import {
  allPostPreviewsQuery,
  allPostSlugsQuery,
  postBySlugQuery,
  postsByCategoryQuery,
  postsByTagQuery,
} from "@/sanity/lib/queries";
import { stripLeadingMarkdownH1 } from "@/lib/blog/markdown";

const POSTS_DIR_BY_LOCALE: Record<Locale, string> = {
  es: path.join(process.cwd(), "src/content/blog/posts"),
  en: path.join(process.cwd(), "src/content/blog/posts-en"),
};

function getPostsDir(locale: Locale): string {
  return POSTS_DIR_BY_LOCALE[locale] ?? POSTS_DIR_BY_LOCALE[DEFAULT_LOCALE];
}

type SanityPostPreview = Omit<BlogPostPreview, "image"> & {
  image?: string | null;
  coverImage?: string | null;
  category?: string | null;
  tags?: Array<string | null> | null;
  views?: number | null;
  lastReviewed?: string | null;
};

type SanityPost = SanityPostPreview & {
  content: BlogPost["content"];
};

const ACCENTED_LABELS: Record<string, string> = {
  analisis: "Análisis",
  autonomos: "Autónomos",
  inversion: "Inversión",
  degiro: "DEGIRO",
  etfs: "ETFs",
  euribor: "Euríbor",
  "hacienda-espana": "Hacienda España",
  irpf: "IRPF",
  "prestamos-personales": "Préstamos personales",
  "trade-republic": "Trade Republic",
};

function humanizeSlug(value: string): string {
  const key = value.trim().toLowerCase();
  if (ACCENTED_LABELS[key]) return ACCENTED_LABELS[key];
  const normalized = value.trim().replace(/-/g, " ");
  return normalized ? normalized.charAt(0).toUpperCase() + normalized.slice(1) : value;
}

// Canonical slugify (F-04): NFD + strip diacritics BEFORE filtering, so an
// accented letter becomes its plain form (ó -> o) instead of a hyphen or
// disappearing. All taxonomy normalization routes through this.
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Display labels for the consolidated category slugs (F-04). Frontmatter
// holds bare slugs; this map restores the proper accented / English label.
export const CATEGORY_LABELS: Record<string, Record<Locale, string>> = {
  finanzas: { es: "Finanzas", en: "Finance" },
  bancos: { es: "Bancos", en: "Banking" },
  cuentas: { es: "Cuentas", en: "Accounts" },
  tarjetas: { es: "Tarjetas", en: "Cards" },
  ahorro: { es: "Ahorro", en: "Savings" },
  inversion: { es: "Inversión", en: "Investing" },
  acciones: { es: "Acciones", en: "Stocks" },
  fiscalidad: { es: "Fiscalidad", en: "Taxes" },
  vivienda: { es: "Vivienda", en: "Housing" },
  accounts: { es: "Cuentas", en: "Accounts" },
  banking: { es: "Bancos", en: "Banking" },
  cards: { es: "Tarjetas", en: "Cards" },
  savings: { es: "Ahorro", en: "Savings" },
  investing: { es: "Inversión", en: "Investing" },
  stocks: { es: "Acciones", en: "Stocks" },
  taxes: { es: "Fiscalidad", en: "Taxes" },
  housing: { es: "Vivienda", en: "Housing" },
};

function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((t) => slugify(String(t ?? ""))).filter(Boolean);
}

function normalizeCategory(value: unknown): string {
  return slugify(String(value ?? "")) || "general";
}

function normalizePreview(post: SanityPostPreview, locale: Locale): BlogPostPreview {
  const untitled = locale === "en" ? "Untitled" : "Sin título";
  return {
    slug: String(post.slug ?? "").toLowerCase().trim(),
    title: post.title ?? untitled,
    description: post.description ?? "",
    excerpt: post.excerpt ?? post.description ?? "",
    date: post.date ?? new Date().toISOString(),
    lastReviewed: post.lastReviewed ?? undefined,
    category: normalizeCategory(post.category),
    tags: normalizeTags(post.tags),
    image: post.image ?? undefined,
    coverImage: post.coverImage ?? undefined,
    featured: Boolean(post.featured),
    readingTime: post.readingTime ?? undefined,
    author: post.author ?? undefined,
    youtubeId: post.youtubeId ?? undefined,
    views: typeof post.views === "number" ? post.views : 0,
  };
}

function normalizePost(post: SanityPost, locale: Locale): BlogPost {
  return {
    ...normalizePreview(post, locale),
    content: post.content ?? [],
  };
}

function cleanMarkdownSnippet(value: string): string {
  let text = value;

  text = text.replace(/```[\s\S]*?```/g, " ");
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");
  text = text.replace(/^\s*>\s?/gm, "");
  text = text.replace(/^\s*#{1,6}\s+/gm, "");
  text = text.replace(/^\s*[-*+]\s+/gm, "");
  text = text.replace(/^\s*\d+\.\s+/gm, "");
  text = text.replace(/[`*_~]/g, "");
  text = text.replace(/<[^>]+>/g, "");
  text = text.replace(/\s+/g, " ").trim();
  return text;
}

function deriveExcerptFromMarkdown(markdown: string): string {
  const normalized = stripLeadingMarkdownH1(markdown).replace(/\r\n/g, "\n");
  const blocks = normalized.split(/\n\s*\n/);

  for (const block of blocks) {
    const snippet = cleanMarkdownSnippet(block);
    if (!snippet) continue;

    const max = 180;
    if (snippet.length <= max) return snippet;
    return `${snippet.slice(0, max - 1).trimEnd()}…`;
  }

  return "";
}

function readLocalPosts(locale: Locale): BlogPost[] {
  const postsDir = getPostsDir(locale);
  if (!fs.existsSync(postsDir)) return [];
  const untitled = locale === "en" ? "Untitled" : "Sin título";

  const years = fs
    .readdirSync(postsDir)
    .filter((item) => {
      if (item.startsWith("_")) return false;
      const fullPath = path.join(postsDir, item);
      return fs.statSync(fullPath).isDirectory();
    })
    .sort();

  const posts: BlogPost[] = [];

  for (const year of years) {
    const yearPath = path.join(postsDir, year);
    const files = fs.readdirSync(yearPath);

    for (const file of files) {
      if (!/\.mdx?$/.test(file)) continue;

      const filePath = path.join(yearPath, file);
      const raw = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(raw);

      const fileName = path.basename(file, path.extname(file));
      const slug = String(data.slug?.trim() || fileName)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      const description = String(data.description ?? "").trim();
      const excerpt = String(data.excerpt ?? "").trim();
      const derivedExcerpt = excerpt || description || deriveExcerptFromMarkdown(content);

      posts.push({
        slug,
        title: data.title ?? untitled,
        description: description || derivedExcerpt,
        excerpt: derivedExcerpt,
        date: data.date ?? `${year}-01-01`,
        lastReviewed:
          data.lastReviewed instanceof Date
            ? data.lastReviewed.toISOString().slice(0, 10)
            : typeof data.lastReviewed === "string"
              ? data.lastReviewed
              : undefined,
        category: normalizeCategory(data.category),
        tags: normalizeTags(data.tags),
        image: typeof data.image === "string" ? data.image : undefined,
        coverImage: typeof data.coverImage === "string" ? data.coverImage : undefined,
        imageCredit: typeof data.imageCredit === "string" ? data.imageCredit : undefined,
        imageCreditUrl: typeof data.imageCreditUrl === "string" ? data.imageCreditUrl : undefined,
        featured: Boolean(data.featured),
        readingTime: data.readingTime,
        youtubeId: data.youtubeId,
        views: data.views ?? 0,
        author: data.author,
        content,
        year,
      });
    }
  }

  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

const getLocalPosts = cache((locale: Locale) => readLocalPosts(locale));

/** Number of local MDX posts for a locale (filesystem only, no network).
 * Used for honest on-page stats (e.g. the homepage trust bar). */
export function getLocalPostCount(locale: Locale = DEFAULT_LOCALE): number {
  return getLocalPosts(locale).length;
}

function toPreview(post: BlogPost): BlogPostPreview {
  const { content, ...rest } = post;
  void content;
  return rest;
}

export const getAllPostPreviews = cache(
  async (locale: Locale = DEFAULT_LOCALE): Promise<BlogPostPreview[]> => {
    const localPosts = getLocalPosts(locale).map(toPreview);
    const map = new Map<string, BlogPostPreview>();
    localPosts.forEach((p) => map.set(p.slug, p));

    if (!sanityConfigured) {
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    }

    try {
      const posts = await sanityFetch<SanityPostPreview[]>(
        allPostPreviewsQuery,
        { locale },
        { revalidate: 86400, tags: ["blog", `locale:${locale}`] },
      );

      const normalized = posts
        .map((p) => normalizePreview(p, locale))
        .filter((p) => Boolean(p.slug));

      normalized.forEach((p) => map.set(p.slug, p));

      return Array.from(map.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    } catch {
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    }
  },
);

export const getPostsByTag = cache(
  async (tag: string, locale: Locale = DEFAULT_LOCALE): Promise<BlogPostPreview[]> => {
    const tagSlug = decodeURIComponent(tag).toLowerCase().trim();
    if (!tagSlug) return [];

    if (!sanityConfigured) {
      return (await getAllPostPreviews(locale)).filter((p) => p.tags?.includes(tagSlug));
    }

    try {
      const posts = await sanityFetch<SanityPostPreview[]>(
        postsByTagQuery,
        { tag: tagSlug, locale },
        { revalidate: 86400, tags: ["blog", `locale:${locale}`, `tag:${tagSlug}`] },
      );

      const normalized = posts
        .map((p) => normalizePreview(p, locale))
        .filter((p) => Boolean(p.slug));

      const map = new Map<string, BlogPostPreview>();
      (await getAllPostPreviews(locale)).filter((p) => p.tags?.includes(tagSlug)).forEach(p => map.set(p.slug, p));
      normalized.forEach(p => map.set(p.slug, p));

      return Array.from(map.values());
    } catch {
      return (await getAllPostPreviews(locale)).filter((p) => p.tags?.includes(tagSlug));
    }
  },
);

export const getPostsByCategory = cache(
  async (category: string, locale: Locale = DEFAULT_LOCALE): Promise<BlogPostPreview[]> => {
    const categorySlug = decodeURIComponent(category).toLowerCase().trim();
    if (!categorySlug) return [];

    if (!sanityConfigured) {
      return (await getAllPostPreviews(locale)).filter((p) => p.category === categorySlug);
    }

    try {
      const posts = await sanityFetch<SanityPostPreview[]>(
        postsByCategoryQuery,
        { category: categorySlug, locale },
        { revalidate: 86400, tags: ["blog", `locale:${locale}`, `category:${categorySlug}`] },
      );

      const normalized = posts
        .map((p) => normalizePreview(p, locale))
        .filter((p) => Boolean(p.slug));

      const map = new Map<string, BlogPostPreview>();
      (await getAllPostPreviews(locale)).filter((p) => p.category === categorySlug).forEach(p => map.set(p.slug, p));
      normalized.forEach(p => map.set(p.slug, p));

      return Array.from(map.values());
    } catch {
      return (await getAllPostPreviews(locale)).filter((p) => p.category === categorySlug);
    }
  },
);

export const getPostBySlug = cache(
  async (slug: string, locale: Locale = DEFAULT_LOCALE): Promise<BlogPost | null> => {
    const slugValue = decodeURIComponent(slug).toLowerCase().trim();
    if (!slugValue) return null;

    if (sanityConfigured) {
      try {
        const post = await sanityFetch<SanityPost | null>(
          postBySlugQuery,
          { slug: slugValue, locale },
          { revalidate: 86400, tags: ["blog", `locale:${locale}`, `post:${slugValue}`] },
        );

        if (post) {
          const normalized = normalizePost(post, locale);
          if (normalized.slug) return normalized;
        }
      } catch {
        // Fallback to local
      }
    }

    const localPosts = getLocalPosts(locale);
    const found = localPosts.find((p) => p.slug === slugValue);
    return found ?? null;
  },
);

export const getAllPostSlugs = cache(
  async (locale: Locale = DEFAULT_LOCALE): Promise<string[]> => {
    const previews = await getAllPostPreviews(locale);
    return previews.map((p) => p.slug);
  },
);

export const getCategories = cache(async (locale: Locale = DEFAULT_LOCALE): Promise<Category[]> => {
  const posts = await getAllPostPreviews(locale);
  const map = new Map<string, number>();

  for (const post of posts) {
    const cat = normalizeCategory(post.category);
    map.set(cat, (map.get(cat) || 0) + 1);
  }

  return Array.from(map.entries())
    .map(([slug, count]) => ({
      slug,
      title: CATEGORY_LABELS[slug]?.[locale] ?? humanizeSlug(slug),
      count,
    }))
    .sort((a, b) => b.count - a.count);
});

export const getTags = cache(async (locale: Locale = DEFAULT_LOCALE): Promise<Tag[]> => {
  const posts = await getAllPostPreviews(locale);
  const map = new Map<string, number>();

  for (const post of posts) {
    for (const tag of post.tags ?? []) {
      const tagSlug = slugify(String(tag ?? ""));
      if (!tagSlug) continue;
      map.set(tagSlug, (map.get(tagSlug) || 0) + 1);
    }
  }

  return Array.from(map.entries())
    .map(([slug, count]) => ({
      slug,
      title: humanizeSlug(slug),
      count,
    }))
    .sort((a, b) => b.count - a.count);
});
