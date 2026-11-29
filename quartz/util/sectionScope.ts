import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import contentMap from "../../data/phase2-content-map.json";
import { resolveHrefSlug } from "./articleIndex";
import {
  navContextForSlug,
  normalizeSlug,
  sectionPageSlugs,
} from "./sectionPages";

type ArticleRecord = {
  slug: string;
  primary_section?: string;
  category?: string;
  section?: string;
  tags?: string[];
};

const articles = contentMap.articles as ArticleRecord[];
const articleSlugs = new Set(
  articles.map((article) => normalizeSlug(article.slug)),
);

function sourceForSection(slug: string): string | undefined {
  const flat = resolve(process.cwd(), "content", `${slug}.md`);
  if (existsSync(flat)) return flat;
  const nested = resolve(process.cwd(), "content", slug, "index.md");
  if (existsSync(nested)) return nested;
  return undefined;
}

function linkedArticleSlugs(slug: string): string[] {
  const source = sourceForSection(slug);
  if (!source) return [];

  const text = readFileSync(source, "utf8");
  const found = new Set<string>();
  const matcher = /href="([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = matcher.exec(text))) {
    const raw = match[1];
    if (
      raw.startsWith("#") ||
      raw.startsWith("http://") ||
      raw.startsWith("https://") ||
      raw.startsWith("mailto:")
    ) {
      continue;
    }
    const target = resolveHrefSlug(slug, raw);
    if (articleSlugs.has(target)) found.add(target);
  }
  return [...found];
}

function fallbackByLabel(slug: string): string[] {
  const label = navContextForSlug(slug)?.currentLink?.label;
  if (!label) return [];
  return articles
    .filter(
      (article) =>
        article.category === label ||
        article.section === label ||
        (Array.isArray(article.tags) && article.tags.includes(label)),
    )
    .map((article) => normalizeSlug(article.slug));
}

/**
 * The single statistical basis shared by section cards and the archive:
 * - primary section roots use the article index's `primary_section`;
 * - child/leaf sections use the article links on their own curated page;
 * - a label fallback is used only when a page has no article links.
 */
export const sectionScopeSlugs: Record<string, string[]> = Object.fromEntries(
  [...sectionPageSlugs].map((slug) => {
    const context = navContextForSlug(slug);
    let scoped: string[] = [];

    if (context?.isRoot) {
      scoped = articles
        .filter((article) => article.primary_section === context.item.label)
        .map((article) => normalizeSlug(article.slug));
    } else {
      scoped = linkedArticleSlugs(slug);
      if (scoped.length === 0) scoped = fallbackByLabel(slug);
    }

    return [slug, [...new Set(scoped)]];
  }),
);

const scopeSets = new Map(
  Object.entries(sectionScopeSlugs).map(([slug, slugs]) => [
    slug,
    new Set(slugs),
  ]),
);

export const articleScopeMap: Record<string, string[]> = (() => {
  const map: Record<string, string[]> = {};
  for (const [sectionSlug, slugs] of Object.entries(sectionScopeSlugs)) {
    for (const articleSlug of slugs) {
      (map[articleSlug] ??= []).push(sectionSlug);
    }
  }
  return map;
})();

export function scopeSlugsForSection(slug: string): string[] {
  return sectionScopeSlugs[normalizeSlug(slug)] ?? [];
}

export function scopesForArticle(slug: string): string[] {
  return articleScopeMap[normalizeSlug(slug)] ?? [];
}

export function scopeCountForSection(slug: string): number {
  return scopeSets.get(normalizeSlug(slug))?.size ?? 0;
}
