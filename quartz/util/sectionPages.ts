import navigation from "../../data/navigation.config.json";

export type NavChildLink = { label: string; href: string };
export type NavChildGroup = { group: string; links: NavChildLink[] };
export type NavChild = NavChildLink | NavChildGroup;
export type NavItem = {
  label: string;
  href: string;
  match: string[];
  children?: NavChild[];
};

export const ARTICLE_ARCHIVE_SLUG = "articles/all";
export const ARTICLE_HUB_SLUG = "articles";

export const navItems = navigation.primary as NavItem[];

/** Landing pages that receive the reusable section index layout. */
/**
 * Section pages whose original body carries unique institutional content that
 * the generated index does not reproduce. These keep their real page body in
 * normal flow; all other section pages use the compact SectionOverview.
 */
export const fullContentSectionSlugs = new Set([
  "civic-orderism",
  "civic-orderism/economic-redemption",
  "civic-orderism/research",
  "china/analysis",
  "china/latest",
  "china/ccp-politics",
  "theory",
  "institution",
  "institution-design",
  "institutional-architecture",
]);

export const sectionPageSlugs = new Set([
  "civic-orderism",
  "civic-orderism/economic-redemption",
  "civic-orderism/research",
  "china",
  "china/analysis",
  "china/latest",
  "china/ccp-politics",
  "china/china-economy",
  "china/bureaucracy",
  "china-stage",
  "china-future",
  "theory",
  "institution",
  "institution-design",
  "institutional-architecture",
  "concepts",
  "topics",
  "future-china",
]);

export const normalizeSlug = (value: string) =>
  value
    .replace(/^\//, "")
    .replace(/\/$/, "")
    .replace(/\/index$/, "");

export const isSectionPageSlug = (slug: string) =>
  sectionPageSlugs.has(normalizeSlug(slug));

export const isArticleArchiveSlug = (slug: string) =>
  normalizeSlug(slug) === ARTICLE_ARCHIVE_SLUG;

export const isArticleHubSlug = (slug: string) =>
  normalizeSlug(slug) === ARTICLE_HUB_SLUG;

export const isSectionLayoutSlug = (slug: string) =>
  isSectionPageSlug(slug) ||
  isArticleArchiveSlug(slug) ||
  isArticleHubSlug(slug);

export function findNavItem(slug: string): NavItem | undefined {
  const normalized = normalizeSlug(slug);
  return navItems.find((item) =>
    item.match.some(
      (prefix) =>
        normalized === prefix || normalized.startsWith(`${prefix}/`),
    ),
  );
}

/** Keep grouped entries grouped; loose links become one unlabelled group. */
export function navChildGroups(item: NavItem): NavChildGroup[] {
  if (!item.children) return [];
  const groups: NavChildGroup[] = [];
  const loose: NavChildLink[] = [];
  for (const child of item.children) {
    if ("links" in child) {
      if (child.links.length > 0) groups.push(child);
    } else {
      loose.push(child);
    }
  }
  if (loose.length > 0) groups.unshift({ group: "", links: loose });
  return groups;
}

export function flattenNavGroups(item: NavItem): NavChildLink[] {
  return navChildGroups(item).flatMap((group) => group.links);
}

export type NavContext = {
  item: NavItem;
  groups: NavChildGroup[];
  currentLink?: NavChildLink;
  currentGroup?: NavChildGroup;
  groupLabel: string;
  siblings: NavChildLink[];
  isRoot: boolean;
};

/**
 * Resolve the current page within the primary navigation. The returned
 * siblings are only the links at the same level, never a flattened list of
 * every descendant section.
 */
export function navContextForSlug(slug: string): NavContext | undefined {
  const normalized = normalizeSlug(slug);
  // A link that appears verbatim in a group is authoritative for its
  // parent section, even when the section `match` list is broad.
  const childOwner = navItems.find((candidate) =>
    flattenNavGroups(candidate).some(
      (link) => normalizeSlug(link.href) === normalized,
    ),
  );
  const item = childOwner ?? findNavItem(normalized);
  if (!item) return undefined;

  const groups = navChildGroups(item);
  const allLinks = groups.flatMap((group) => group.links);
  const currentLink = allLinks.find(
    (link) => normalizeSlug(link.href) === normalized,
  );
  const currentGroup = groups.find((group) =>
    group.links.some((link) => normalizeSlug(link.href) === normalized),
  );
  const isRoot = normalized === normalizeSlug(item.href);

  return {
    item,
    groups,
    currentLink,
    currentGroup,
    groupLabel: currentGroup?.group ?? "",
    siblings: currentGroup?.links ?? allLinks,
    isRoot,
  };
}

/** Labels for breadcrumbs and structural pages. */
export function navLabelMap(): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const item of navItems) {
    labels[normalizeSlug(item.href)] = item.label;
  }
  for (const item of navItems) {
    for (const group of navChildGroups(item)) {
      for (const link of group.links) {
        const key = normalizeSlug(link.href);
        // A section's own "all" link often points back to the root. The
        // primary section label should win over that self-link label.
        if (!(key in labels)) labels[key] = link.label;
      }
    }
  }
  return labels;
}
