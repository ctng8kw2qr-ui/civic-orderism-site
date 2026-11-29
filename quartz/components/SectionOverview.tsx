import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import style from "./styles/sectionOverview.scss";
import {
  countForHref,
  entriesForSection,
  formatEntryDate,
  sortEntries,
  toEntry,
  type IndexEntry,
} from "../util/articleIndex";
import { articleCatalog } from "../util/sectionScope";
import {
  navContextForSlug,
  normalizeSlug,
  type NavChildLink,
  type NavChildGroup,
} from "../util/sectionPages";

function ArticleRow({ entry }: { entry: IndexEntry }) {
  return (
    <li>
      <a class="article-row" href={`/${entry.slug}`}>
        <span class="article-row__date">
          <time datetime={entry.date}>{formatEntryDate(entry.date)}</time>
          {entry.sectionLabel ? (
            <span class="article-row__section">{entry.sectionLabel}</span>
          ) : null}
        </span>
        <span class="article-row__body">
          <h3 class="article-row__title">
            {entry.title}
            {entry.featured ? (
              <span class="article-row__badge">重点</span>
            ) : null}
          </h3>
          {entry.summary ? (
            <p class="article-row__summary">{entry.summary}</p>
          ) : null}
        </span>
        <span class="article-row__arrow" aria-hidden="true">
          →
        </span>
      </a>
    </li>
  );
}

const SectionOverview: QuartzComponent = ({
  fileData,
  allFiles,
  tree,
}: QuartzComponentProps) => {
  const slug = normalizeSlug(fileData.slug ?? "");
  const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>;
  const context = navContextForSlug(slug);
  const bySlug = new Map(
    allFiles.map((file) => [normalizeSlug(file.slug ?? ""), file]),
  );

  const nestedChildLinks: NavChildLink[] = allFiles
    .filter((file) => {
      const child = normalizeSlug(file.slug ?? "");
      const directDepth = slug.split("/").length + 1;
      return (
        child.startsWith(`${slug}/`) &&
        child.endsWith("/index") &&
        child.split("/").length === directDepth
      );
    })
    .map((file) => ({
      label: String(
        (file.frontmatter as Record<string, unknown> | undefined)?.title ??
          normalizeSlug(file.slug ?? ""),
      ),
      href: `/${normalizeSlug(file.slug ?? "")}`,
    }))
    .filter((link) => normalizeSlug(link.href) !== slug);

  const baseGroups: NavChildGroup[] = context?.isRoot
    ? (context.groups ?? [])
    : nestedChildLinks.length > 0
      ? [{ group: "下级栏目", links: nestedChildLinks }]
      : [];

  const childGroups: NavChildGroup[] = baseGroups
    .map((group) => ({
      group: group.group,
      links: group.links.filter(
        (link) => normalizeSlug(link.href) !== slug,
      ),
    }))
    .filter((group) => group.links.length > 0);

  const childCount = childGroups.reduce(
    (count, group) => count + group.links.length,
    0,
  );
  const { sectionScopes } = articleCatalog(allFiles);
  const scopedSlugs = sectionScopes[slug] ?? [];
  const scopedEntries = sortEntries(
    scopedSlugs
      .map((scopedSlug) => bySlug.get(scopedSlug))
      .filter((file): file is NonNullable<typeof file> => Boolean(file))
      .map(toEntry),
  );
  const entries = scopedEntries.length > 0
    ? scopedEntries
    : entriesForSection(fileData, allFiles, tree);
  const isLeafSection = childGroups.length === 0;
  const recent = entries.slice(0, isLeafSection ? 20 : 6);
  const totalCount = entries.length;
  const hasScope = scopedSlugs.length > 0;
  const archiveHref = context?.isRoot
    ? `/articles/all?section=${encodeURIComponent(context.item.label)}`
    : hasScope
      ? `/articles/all?scope=${encodeURIComponent(slug)}&label=${encodeURIComponent(
          context?.currentLink?.label ?? String(fm.title ?? ""),
        )}`
      : "/articles/all";

  const sectionLabel = context?.item.label ?? "栏目";
  const title = context?.isRoot
    ? context.item.label
    : (context?.currentLink?.label ??
      String(fm.title ?? context?.item.label ?? "栏目"));
  const description = String(fm.description ?? fm.summary ?? "");
  const sourceUpdated = String(fm.updated ?? fm.date ?? "");
  const entryLatest = [...entries]
    .map((entry) => entry.date)
    .filter(Boolean)
    .sort()
    .slice(-1)[0];
  const updated = [sourceUpdated, entryLatest]
    .filter(Boolean)
    .sort()
    .slice(-1)[0] ?? "";
  const metaParts: string[] = [];
  const countNoun = hasScope ? "篇文章" : "个条目";
  if (childCount > 0) metaParts.push(`${childCount} 个子栏目`);
  if (totalCount > 0) metaParts.push(`${totalCount} ${countNoun}`);
  if (updated) metaParts.push(`最近更新 ${formatEntryDate(updated)}`);

  const childMeta = (link: NavChildLink) => {
    const childSlug = normalizeSlug(link.href);
    const childFile = bySlug.get(childSlug);
    const childFm = (childFile?.frontmatter ?? {}) as Record<string, unknown>;
    const isTag = link.href.startsWith("/tags/");
    const description = isTag
      ? "按主题汇集的相关文章"
      : String(childFm.description ?? childFm.summary ?? "查看栏目");
    const count = isTag
      ? countForHref(link.href, allFiles)
      : (sectionScopes[childSlug]?.length ?? 0);
    return { description, count };
  };

  return (
    <div
      class="section-overview"
      id="main-content"
      role="main"
      tabIndex={-1}
    >
      <header class="section-overview__head">
        <p class="section-overview__eyebrow">
          {!context?.isRoot && context?.groupLabel
            ? `${sectionLabel} · ${context.groupLabel}`
            : "栏目索引"}
        </p>
        <h1 class="section-overview__title">{title}</h1>
        {description ? (
          <p class="section-overview__lead">{description}</p>
        ) : null}
        {metaParts.length > 0 ? (
          <p class="section-overview__meta">{metaParts.join(" · ")}</p>
        ) : null}
      </header>

      {childGroups.length > 0 ? (
        <section
          class="section-overview__block"
          aria-labelledby="section-children"
        >
          <div class="section-overview__block-head">
            <h2 id="section-children">子栏目</h2>
            <span>{childCount} 个入口</span>
          </div>
          {childGroups.map((group) => (
            <div class="section-overview__group" key={group.group || "all"}>
              {group.group ? (
                <h3 class="section-overview__group-label">{group.group}</h3>
              ) : null}
              <div
                class={`section-overview__grid${
                  group.links.length <= 2
                    ? " section-overview__grid--compact"
                    : ""
                }`}
              >
                {group.links.map((link) => {
                  const meta = childMeta(link);
                  return (
                    <a
                      class="section-overview__card"
                      href={link.href}
                      key={link.href}
                    >
                      <h4 class="section-overview__card-title">
                        {link.label}
                      </h4>
                      <span class="section-overview__card-desc">
                        {meta.description}
                      </span>
                      <span class="section-overview__card-footer">
                        {meta.count > 1 ? (
                          <span class="section-overview__card-meta">
                            {meta.count} 篇
                          </span>
                        ) : null}
                        <span
                          class="section-overview__card-arrow"
                          aria-hidden="true"
                        >
                          →
                        </span>
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {recent.length > 0 ? (
        <section
          class="section-overview__block section-overview__recent"
          aria-labelledby="section-recent"
        >
          <div class="section-overview__block-head">
            <h2 id="section-recent">
              {hasScope ? (isLeafSection ? "文章" : "近期文章") : "条目"}
            </h2>
            <div class="section-overview__block-actions">
              <span>
                {!hasScope
                  ? `共 ${totalCount} 个条目`
                  : isLeafSection
                    ? totalCount > recent.length
                      ? `显示 ${recent.length} / ${totalCount} 篇`
                      : `共 ${totalCount} 篇`
                    : `近期 ${recent.length} 篇`}
              </span>
              <a class="section-overview__more" href={archiveHref}>
                全部文章
              </a>
            </div>
          </div>
          <ul class="section-overview__articles">
            {recent.map((entry) => (
              <ArticleRow entry={entry} key={entry.slug} />
            ))}
          </ul>
        </section>
      ) : null}

      <details class="section-original">
        <summary>
          <span class="section-original__title">栏目说明与完整条目</span>
          <span class="section-original__meta">
            原有内容 · 默认收起
          </span>
        </summary>
        <div class="section-original__body" data-original-content-mount />
      </details>
    </div>
  );
};

SectionOverview.css = style;
export default (() => SectionOverview) satisfies QuartzComponentConstructor;
