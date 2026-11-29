import type { QuartzPluginData } from "../plugins/vfile";
import { isArticleSlug } from "./articlePage";
import {
  ARTICLE_ARCHIVE_SLUG,
  normalizeSlug,
  sectionPageSlugs,
} from "./sectionPages";

export type IndexEntry = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  sectionLabel: string;
  featured: boolean;
};

const frontmatterOf = (file: QuartzPluginData) =>
  (file.frontmatter ?? {}) as Record<string, unknown>;

const isContentEntry = (file: QuartzPluginData) => {
  const slug = normalizeSlug(file.slug ?? "");
  if (!slug || slug === "index" || slug.endsWith("/index")) return false;
  // Section landing pages and the archive are navigation surfaces, not
  // articles, so they must not appear in recent-article lists.
  if (sectionPageSlugs.has(slug) || slug === ARTICLE_ARCHIVE_SLUG) return false;
  const fm = frontmatterOf(file);
  return fm.status !== "draft" && fm.listed !== false;
};

const dateOf = (file: QuartzPluginData) => {
  const fm = frontmatterOf(file);
  return String(fm.date ?? fm.updated ?? "");
};

export function formatEntryDate(value: string): string {
  if (!value) return "";
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[1]}/${match[2]}/${match[3]}`;
  return value;
}

export function toEntry(file: QuartzPluginData): IndexEntry {
  const fm = frontmatterOf(file);
  const slug = normalizeSlug(file.slug ?? "");
  return {
    slug,
    title: String(fm.title ?? slug),
    date: dateOf(file),
    summary: String(fm.description ?? fm.summary ?? ""),
    sectionLabel: String(fm.section ?? fm.category ?? fm.contentType ?? ""),
    featured: fm.featured === true || fm.recommended === true,
  };
}

export function sortEntries(entries: IndexEntry[]): IndexEntry[] {
  return [...entries].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date);
    if (byDate !== 0) return byDate;
    return a.title.localeCompare(b.title, "zh-CN");
  });
}

export function descendantsForSlug(
  slug: string,
  allFiles: QuartzPluginData[],
): QuartzPluginData[] {
  const prefix = normalizeSlug(slug);
  if (!prefix) return [];
  return allFiles.filter((file) => {
    const child = normalizeSlug(file.slug ?? "");
    return (
      child.startsWith(`${prefix}/`) && child !== prefix && isContentEntry(file)
    );
  });
}

/**
 * Resolve an href relative to the page that contains it. Content pages use
 * relative links to articles, so a simple normalize is
 * not enough for the curated section fallback.
 */
export function resolveHrefSlug(baseSlug: string, href: string): string {
  const path = href.split("#")[0].split("?")[0];
  if (!path) return "";
  if (path.startsWith("/")) return normalizeSlug(path);

  const base = normalizeSlug(baseSlug).split("/");
  base.pop();
  for (const segment of path.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") base.pop();
    else base.push(segment);
  }
  return normalizeSlug(base.join("/"));
}

/** Article links embedded in a curated section page. */
export function linkedSlugsForPage(file: QuartzPluginData): string[] {
  const text = typeof file.text === "string" ? file.text : "";
  const baseSlug = normalizeSlug(file.slug ?? "");
  const slugs = new Set<string>();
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
    const slug = resolveHrefSlug(baseSlug, raw);
    if (slug && slug !== "index") slugs.add(slug);
  }
  return [...slugs];
}

export function linkedEntriesForPage(
  file: QuartzPluginData,
  allFiles: QuartzPluginData[],
): IndexEntry[] {
  const bySlug = new Map(
    allFiles.map((candidate) => [
      normalizeSlug(candidate.slug ?? ""),
      candidate,
    ]),
  );
  const entries: IndexEntry[] = [];
  for (const slug of linkedSlugsForPage(file)) {
    const target = bySlug.get(slug);
    if (!target || !isContentEntry(target)) continue;
    entries.push(toEntry(target));
  }
  return sortEntries(entries);
}


type HastLike = {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastLike[];
};

/** Collect hrefs from the rendered page tree, including folder pages. */
export function linkedSlugsFromTree(
  tree: unknown,
  baseSlug: string,
): string[] {
  const slugs = new Set<string>();
  const visit = (node: HastLike) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "element" && node.tagName === "a") {
      const href = node.properties?.href;
      if (typeof href === "string") {
        const slug = resolveHrefSlug(baseSlug, href);
        if (slug && slug !== "index") slugs.add(slug);
      }
    }
    for (const child of node.children ?? []) visit(child);
  };
  visit(tree as HastLike);
  return [...slugs];
}

export function linkedEntriesFromTree(
  tree: unknown,
  allFiles: QuartzPluginData[],
  baseSlug: string,
): IndexEntry[] {
  const bySlug = new Map(
    allFiles.map((candidate) => [
      normalizeSlug(candidate.slug ?? ""),
      candidate,
    ]),
  );
  const entries: IndexEntry[] = [];
  for (const slug of linkedSlugsFromTree(tree, baseSlug)) {
    const target = bySlug.get(slug);
    if (!target || !isContentEntry(target)) continue;
    entries.push(toEntry(target));
  }
  return sortEntries(entries);
}

/**
 * Entries shown under a section page. Direct descendants are preferred for
 * true section trees; curated pages that only link articles fall back to the
 * links embedded in the page copy.
 */
export function entriesForSection(
  file: QuartzPluginData,
  allFiles: QuartzPluginData[],
  tree?: unknown,
): IndexEntry[] {
  const slug = normalizeSlug(file.slug ?? "");
  const descendants = descendantsForSlug(slug, allFiles);
  const articleDescendants = descendants.filter((child) =>
    isArticleSlug(child.slug ?? ""),
  );
  const direct = (articleDescendants.length > 0
    ? articleDescendants
    : descendants
  ).map(toEntry);

  if (direct.length >= 3) return sortEntries(direct);

  const linked = [
    ...linkedEntriesForPage(file, allFiles),
    ...(tree ? linkedEntriesFromTree(tree, allFiles, slug) : []),
  ];
  const merged = new Map<string, IndexEntry>();
  for (const entry of [...direct, ...linked]) {
    if (entry.slug === slug) continue;
    merged.set(entry.slug, entry);
  }
  return sortEntries([...merged.values()]);
}

export function countForHref(
  href: string,
  allFiles: QuartzPluginData[],
): number {
  if (href.startsWith("/tags/")) {
    const tag = decodeURIComponent(href.slice("/tags/".length));
    return allFiles.filter((file) => {
      if (!isContentEntry(file)) return false;
      const tags = frontmatterOf(file).tags;
      return Array.isArray(tags) && tags.map(String).includes(tag);
    }).length;
  }

  const target = normalizeSlug(href);
  const file = allFiles.find(
    (candidate) => normalizeSlug(candidate.slug ?? "") === target,
  );
  if (file) {
    const descendants = descendantsForSlug(target, allFiles);
    if (descendants.length > 0) return descendants.length;
    const linked = linkedEntriesForPage(file, allFiles);
    if (linked.length > 0) return linked.length;
    if (isArticleSlug(target)) return 1;
  }
  if (isArticleSlug(target)) return 1;
  return 0;
}

export function sectionLabelForEntry(
  entry: IndexEntry,
  fallback = "",
): string {
  return entry.sectionLabel || fallback;
}
