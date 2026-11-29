import { resolveHrefSlug } from "./articleIndex";
import { normalizeSlug } from "./sectionPages";

type HastLike = {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastLike[];
};

export type OriginalLink = {
  href: string;
  label: string;
  target: string;
};

const textOf = (node: HastLike): string => {
  if (node.type === "text") return String((node as { value?: unknown }).value ?? "");
  return (node.children ?? []).map(textOf).join("");
};

const classList = (node: HastLike): string[] => {
  const value = node.properties?.className;
  return Array.isArray(value)
    ? value.map(String)
    : typeof value === "string"
      ? value.split(/\s+/)
      : [];
};

const normalizeText = (value: string) =>
  value.replace(/\s+/g, "").replace(/[，。；：、,.!?！？：；]/g, "").trim();

/**
 * Collect links from the original page tree so unique destinations can be
 * surfaced in the normal page layout after the legacy disclosure is removed.
 */
export function collectOriginalLinks(
  tree: unknown,
  baseSlug: string,
): OriginalLink[] {
  const links = new Map<string, OriginalLink>();
  const visit = (node: HastLike) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "element" && node.tagName === "a") {
      const raw = node.properties?.href;
      if (typeof raw === "string") {
        if (
          !raw.startsWith("#") &&
          !raw.startsWith("http://") &&
          !raw.startsWith("https://") &&
          !raw.startsWith("mailto:") &&
          !raw.startsWith("javascript:") &&
          !raw.startsWith("data:")
        ) {
          const target = resolveHrefSlug(baseSlug, raw);
          if (target) {
            const label =
              textOf(node).replace(/\s+/g, " ").trim() || target;
            if (!links.has(target)) links.set(target, { href: raw, label, target });
          }
        }
      }
    }
    for (const child of node.children ?? []) visit(child);
  };
  visit(tree as HastLike);
  return [...links.values()];
}

export function collectUniqueLinks(
  tree: unknown,
  baseSlug: string,
  covered: Set<string>,
): OriginalLink[] {
  const current = normalizeSlug(baseSlug);
  return collectOriginalLinks(tree, baseSlug).filter((link) => {
    const target = normalizeSlug(link.target);
    return (
      target !== current &&
      target !== "index" &&
      !covered.has(target)
    );
  });
}

/**
 * Extract the original editorial lead and/or intro when it adds information
 * beyond the new short page description. The result is shown as normal prose,
 * never as a collapsed compatibility block.
 */
export function collectIntroTexts(
  tree: unknown,
  description: string,
): string[] {
  const intro: string[] = [];
  const lead: string[] = [];
  const visit = (node: HastLike) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "element" && node.tagName === "p") {
      const classes = classList(node);
      if (classes.includes("inst4-route__intro")) intro.push(textOf(node));
      if (classes.includes("inst4l-lead")) lead.push(textOf(node));
    }
    for (const child of node.children ?? []) visit(child);
  };
  visit(tree as HastLike);

  const descNorm = normalizeText(description);
  const result: string[] = [];
  const add = (value: string) => {
    const text = value.replace(/\s+/g, " ").trim();
    if (!text || text.length < 12) return;
    const normalized = normalizeText(text);
    if (descNorm && (descNorm.includes(normalized) || normalized.includes(descNorm))) {
      return;
    }
    if (
      result.some((existing) => {
        const other = normalizeText(existing);
        return other.includes(normalized) || normalized.includes(other);
      })
    ) {
      return;
    }
    result.push(text.length > 600 ? `${text.slice(0, 600)}…` : text);
  };

  intro.forEach(add);
  lead.forEach(add);
  return result.slice(0, 2);
}
