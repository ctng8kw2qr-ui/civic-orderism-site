import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import contentMap from "../../data/phase2-content-map.json";
import type { QuartzPluginData } from "../plugins/vfile";
import { resolveHrefSlug, toEntry } from "./articleIndex";
import {
  navContextForSlug,
  findNavItem,
  normalizeSlug,
  sectionPageSlugs,
} from "./sectionPages";

type ArticleRecord = {
  slug: string;
  title: string;
  date?: string;
  summary?: string;
  featured?: boolean;
  recommended?: boolean;
  primary_section?: string;
  category?: string;
  subcategory?: string;
  section?: string;
  tags?: string[];
};

function sourceForSection(slug: string): string | undefined {
  const flat = resolve(process.cwd(), "content", `${slug}.md`);
  if (existsSync(flat)) return flat;
  const nested = resolve(process.cwd(), "content", slug, "index.md");
  if (existsSync(nested)) return nested;
  return undefined;
}

function linkedArticleSlugs(slug: string, articleSlugs: Set<string>): string[] {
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

function fallbackByLabel(slug: string, articles: ArticleRecord[]): string[] {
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

function buildCatalog(allFiles: QuartzPluginData[]) {
  const articles: ArticleRecord[] = [...contentMap.articles];
  const articleSlugs = new Set(articles.map((article) => normalizeSlug(article.slug)));
  for (const file of allFiles) {
    const fm = file.frontmatter;
    if (fm?.contentType !== "文章" || fm.status !== "published" || fm.listed === false || fm.draft) continue;
    const entry = toEntry(file);
    if (!entry.slug || articleSlugs.has(entry.slug)) continue;
    articles.push({
      ...entry,
      primary_section: findNavItem(entry.slug)?.label,
      category: typeof fm.category === "string" ? fm.category : undefined,
      section: typeof fm.section === "string" ? fm.section : undefined,
      subcategory: typeof fm.subcategory === "string" ? fm.subcategory : undefined,
      tags: fm.tags,
    });
    articleSlugs.add(entry.slug);
  }

  const sectionScopes: Record<string, string[]> = {};
  const articleScopes: Record<string, string[]> = {};
  for (const slug of sectionPageSlugs) {
    const context = navContextForSlug(slug);
    let members: string[];
    if (context && (context.isRoot || slug === "china/latest")) {
      members = articles.filter((article) => article.primary_section === context.item.label)
        .map((article) => normalizeSlug(article.slug));
    } else {
      members = linkedArticleSlugs(slug, articleSlugs);
      if (members.length === 0) members = fallbackByLabel(slug, articles);
    }
    sectionScopes[slug] = [...new Set(members)];
    for (const member of sectionScopes[slug]) (articleScopes[member] ??= []).push(slug);
  }
  return { articles, sectionScopes, articleScopes };
}

const catalogs = new WeakMap<QuartzPluginData[], ReturnType<typeof buildCatalog>>();

export function articleCatalog(allFiles: QuartzPluginData[]) {
  const cached = catalogs.get(allFiles);
  if (cached) return cached;
  const catalog = buildCatalog(allFiles);
  catalogs.set(allFiles, catalog);
  return catalog;
}
