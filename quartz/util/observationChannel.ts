import { flattenNavGroups, navItems, normalizeSlug } from "./sectionPages";

const channel = navItems.find((item) => normalizeSlug(item.href) === "china")!;
const links = flattenNavGroups(channel);
function channelLink(slug: string) {
  const link = links.find((item) => normalizeSlug(item.href) === slug);
  if (!link) throw new Error(`Missing observation channel link: ${slug}`);
  return link;
}

export const observationTitle = channel.label;
export const observationRoot = { label: "全部文章", href: channel.href };
export const observationCategories = [
  channelLink("china/ccp-politics"),
  channelLink("china/china-economy"),
  channelLink("china/bureaucracy"),
];
export const observationSeries = channelLink("china/analysis");
export const observationTabs = [observationRoot, ...observationCategories];

const pages = new Set(["china/latest", ...observationTabs.map((link) => normalizeSlug(link.href))]);
export const isObservationChannel = (slug: string) => pages.has(normalizeSlug(slug));
