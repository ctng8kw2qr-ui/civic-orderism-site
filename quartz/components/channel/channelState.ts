import type {
  ChannelArticle,
  ChannelState,
  ChannelTab,
  ChannelTag,
} from "./channelTypes";

export const PAGE_SIZE = 12;

export const normalizeSlug = (value: string) =>
  value
    .split("#")[0]
    .split("?")[0]
    .replace(/^\/+|\/+$/g, "")
    .replace(/\/index$/, "");

export function tabForValue(
  value: string,
  tabs: ChannelTab[],
): ChannelTab | undefined {
  const normalized = normalizeSlug(value);
  if (!normalized) return undefined;
  return tabs.find(
    (tab) =>
      tab.slug === normalized ||
      normalizeSlug(tab.href) === normalized ||
      tab.label === value,
  );
}

function tabFromPath(tabs: ChannelTab[]): ChannelTab | undefined {
  const path = normalizeSlug(location.pathname);
  if (!path || path === "index.html") return undefined;
  return tabForValue(path, tabs);
}

function tabFromHash(tabs: ChannelTab[]): ChannelTab | undefined {
  const raw = location.hash.replace(/^#/, "").split("?")[0];
  return raw ? tabForValue(raw, tabs) : undefined;
}

function paramFromHash(name: string): string {
  const hash = location.hash.replace(/^#/, "");
  const query = hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : "";
  return new URLSearchParams(query).get(name) ?? "";
}

export function parseState(tabs: ChannelTab[]): ChannelState {
  const params = new URLSearchParams(location.search);
  const queryCategory = params.get("category") ?? "";
  const selected =
    tabForValue(queryCategory, tabs) ??
    tabFromHash(tabs) ??
    tabFromPath(tabs) ??
    tabs[0];

  const tagParam = params.get("tag") ?? paramFromHash("tag");
  let legacyTag = "";
  if (normalizeSlug(location.pathname) === "china/ccp-politics") {
    try {
      const anchor = decodeURIComponent(location.hash.slice(1));
      if (["最高权力", "组织运行", "相关研究"].includes(anchor))
        legacyTag = anchor;
    } catch {
      /* Ignore malformed external fragments. */
    }
  }
  const rawTag = tagParam || legacyTag;
  const rawPage = params.get("page") ?? paramFromHash("page");
  const parsedPage = Number.parseInt(rawPage || "1", 10);

  return {
    category: selected?.slug ?? tabs[0]?.slug ?? "",
    tag: rawTag,
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
  };
}

export function stateSearch(state: ChannelState, tabs: ChannelTab[]): string {
  const allSlug = tabs[0]?.slug ?? "";
  const params = new URLSearchParams();
  if (state.category && state.category !== allSlug) {
    params.set("category", state.category);
  }
  if (state.tag) params.set("tag", state.tag);
  if (state.page > 1) params.set("page", String(state.page));
  return params.toString();
}

export function activeTabFor(
  state: ChannelState,
  tabs: ChannelTab[],
): ChannelTab {
  return tabs.find((tab) => tab.slug === state.category) ?? tabs[0];
}

export function articlesForCategory(
  articles: ChannelArticle[],
  tab: ChannelTab,
  allSlug: string,
): ChannelArticle[] {
  if (tab.slug === allSlug) return articles;
  return articles.filter((article) => article.category === tab.label);
}

export function articleTags(
  articles: ChannelArticle[],
  selectedTag: string,
): ChannelTag[] {
  const counts = new Map<string, number>();
  for (const article of articles) {
    const tag = article.subcategory ?? article.category;
    if (!tag) continue;
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  if (selectedTag && !counts.has(selectedTag)) counts.set(selectedTag, 0);
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort(
      (a, b) => b.count - a.count || a.label.localeCompare(b.label, "zh-CN"),
    );
}

export function filterArticles(
  articles: ChannelArticle[],
  selectedTag: string,
): ChannelArticle[] {
  if (!selectedTag) return articles;
  return articles.filter(
    (article) => (article.subcategory ?? article.category) === selectedTag,
  );
}

export function sortArticles(articles: ChannelArticle[]): ChannelArticle[] {
  return [...articles].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "zh-CN"),
  );
}

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

export function clampPage(page: number, total: number): number {
  const last = pageCount(total);
  return Math.min(Math.max(1, page), last);
}

export function pageSlice<T>(items: T[], page: number): T[] {
  const current = clampPage(page, items.length);
  const start = (current - 1) * PAGE_SIZE;
  return items.slice(start, start + PAGE_SIZE);
}
