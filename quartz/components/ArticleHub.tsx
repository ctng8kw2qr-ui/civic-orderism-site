import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import style from "./styles/sectionOverview.scss";
import { articleCatalog } from "../util/sectionScope";
import {
  collectIntroTexts,
  collectUniqueLinks,
} from "../util/originalPage";
import {
  navItems,
  navLabelMap,
  normalizeSlug,
} from "../util/sectionPages";

/**
 * Short editorial hub for /articles. The complete, filterable index lives at
 * /articles/all. Unique non-article destinations are surfaced below.
 */
const ArticleHub: QuartzComponent = ({
  allFiles,
  tree,
}: QuartzComponentProps) => {
  const { articles } = articleCatalog(allFiles);
  const covered = new Set<string>(["articles", "articles/all"]);
  for (const article of articles) covered.add(normalizeSlug(article.slug));
  const introTexts = collectIntroTexts(
    tree,
    "按栏目浏览文章，或进入全部文章按栏目、年份和发布时间筛选检索。",
  );
  const labels = navLabelMap();
  const relatedLinks = collectUniqueLinks(tree, "articles", covered).map(
    (link) => ({
      ...link,
      label: labels[normalizeSlug(link.target)] ?? link.label,
    }),
  );
  const sections = navItems.slice(0, 4).map((item) => ({
    label: item.label,
    count: articles.filter(
      (article) => article.primary_section === item.label,
    ).length,
  }));
  return (
    <div
      class="section-overview article-hub"
      id="main-content"
      role="main"
      tabIndex={-1}
    >
      <header class="section-overview__head">
        <p class="section-overview__eyebrow">文章总览</p>
        <h1 class="section-overview__title">文章</h1>
        <p class="section-overview__lead">
          按栏目浏览文章，或进入全部文章按栏目、年份和发布时间筛选检索。
        </p>
        <p class="section-overview__meta">
          {articles.length} 篇文章 · {sections.length} 个栏目
        </p>
        <p class="article-hub__enter">
          <a href="/articles/all">进入全部文章 →</a>
        </p>
      </header>

      {introTexts.length > 0 ? (
        <div class="section-note">
          <p class="section-note__label">文章说明</p>
          {introTexts.map((text) => (
            <p>{text}</p>
          ))}
        </div>
      ) : null}

      <section
        class="section-overview__block"
        aria-labelledby="article-hub-sections"
      >
        <div class="section-overview__block-head">
          <h2 id="article-hub-sections">按栏目浏览</h2>
          <span>{sections.length} 个入口</span>
        </div>
        <div class="section-overview__grid section-overview__grid--compact">
          {sections.map((section) => (
            <a
              class="section-overview__card"
              href={`/articles/all?section=${encodeURIComponent(section.label)}`}
              key={section.label}
            >
              <h4 class="section-overview__card-title">{section.label}</h4>
              <span class="section-overview__card-footer">
                <span class="section-overview__card-meta">
                  {section.count} 篇
                </span>
                <span class="section-overview__card-arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {relatedLinks.length > 0 ? (
        <section class="section-related" aria-labelledby="article-hub-related">
          <div class="section-related__head">
            <h2 id="article-hub-related">相关入口</h2>
            <span>{relatedLinks.length} 个链接</span>
          </div>
          <ul class="section-related__list">
            {relatedLinks.map((link) => (
              <li>
                <a href={link.href}>
                  <span>{link.label}</span>
                  <span class="section-related__arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
};

ArticleHub.css = style;
export default (() => ArticleHub) satisfies QuartzComponentConstructor;
