import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import style from "./styles/articleArchive.scss";
// @ts-ignore - inline browser script
import script from "./scripts/articleArchive.inline";
import { formatEntryDate } from "../util/articleIndex";
import {
  navItems,
  normalizeSlug,
} from "../util/sectionPages";
import { articleCatalog } from "../util/sectionScope";
import {
  collectIntroTexts,
  collectUniqueLinks,
} from "../util/originalPage";

const ArticleArchive: QuartzComponent = ({
  allFiles,
  tree,
}: QuartzComponentProps) => {
  const catalog = articleCatalog(allFiles);
  const articles = catalog.articles
    .filter((entry) => entry.slug && entry.title)
    .map((entry) => ({
      ...entry,
      date: String(entry.date ?? ""),
      summary: String(entry.summary ?? ""),
      section: entry.primary_section || "其他",
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  const covered = new Set<string>(["articles", "articles/all"]);
  for (const article of articles) covered.add(normalizeSlug(article.slug));
  const introTexts = collectIntroTexts(
    tree,
    "按栏目、年份和发布时间检索全部文章；标题与摘要保持统一的阅读层级。",
  );
  const relatedLinks = collectUniqueLinks(tree, "articles/all", covered);

  const sectionOrder = navItems.map((item) => item.label);
  const sectionOptions = [
    ...new Set(articles.map((article) => article.section)),
  ].sort((a, b) => {
    const ai = sectionOrder.indexOf(a);
    const bi = sectionOrder.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b, "zh-CN");
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });

  const yearOptions = [
    ...new Set(
      articles
        .map((article) => article.date.slice(0, 4))
        .filter((year) => /^\d{4}$/.test(year)),
    ),
  ].sort((a, b) => b.localeCompare(a));

  return (
    <div
      class="article-archive"
      id="main-content"
      role="main"
      tabIndex={-1}
      data-article-archive
      data-page-size="20"
    >
      <header class="article-archive__head">
        <p class="article-archive__eyebrow">文章索引</p>
        <h1 class="article-archive__title">全部文章</h1>
        <p class="article-archive__lead">
          按栏目、年份和发布时间检索全部文章；标题与摘要保持统一的阅读层级。
        </p>
        <p class="article-archive__meta">
          {articles.length} 篇 · {sectionOptions.length} 个栏目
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

      <div class="article-archive__toolbar">
        <button
          class="article-archive__search"
          type="button"
          data-inst4-search
          aria-label="搜索全部文章"
        >
          搜索文章
        </button>
        <label class="article-archive__control">
          <span>栏目</span>
          <select data-archive-section aria-label="按栏目筛选">
            <option value="all">全部栏目</option>
            {sectionOptions.map((section) => (
              <option value={section} key={section}>
                {section}
              </option>
            ))}
          </select>
        </label>
        <label class="article-archive__control">
          <span>年份</span>
          <select data-archive-year aria-label="按年份筛选">
            <option value="all">全部年份</option>
            {yearOptions.map((year) => (
              <option value={year} key={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
        <label class="article-archive__control article-archive__control--sort">
          <span>排序</span>
          <select data-archive-sort aria-label="文章排序">
            <option value="newest">最新优先</option>
            <option value="oldest">最早优先</option>
          </select>
        </label>
      </div>

      <div class="article-archive__scope" data-archive-scope hidden>
        <span>
          当前范围：<strong data-archive-scope-label />
        </span>
        <button type="button" data-archive-scope-clear>
          清除范围
        </button>
      </div>

      <div class="article-archive__status" data-archive-status aria-live="polite">
        第 1 页 · {articles.length} 篇
      </div>

      <ul class="article-archive__list" data-archive-list>
        {articles.map((article) => {
          const year = article.date.slice(0, 4);
          const featured = article.featured === true || article.recommended === true;
          return (
            <li
              class="article-archive__item"
              data-article-row
              data-section={article.section}
              data-year={year}
              data-date={article.date}
              data-scopes={(catalog.articleScopes[article.slug] ?? []).join(" ")}
            >
              <a class="article-row" href={`/${article.slug}`}>
                <span class="article-row__date">
                  <time datetime={article.date}>
                    {formatEntryDate(article.date)}
                  </time>
                  <span class="article-row__section">{article.section}</span>
                </span>
                <span class="article-row__body">
                  <h2 class="article-row__title">
                    {article.title}
                    {featured ? (
                      <span class="article-row__badge">重点</span>
                    ) : null}
                  </h2>
                  {article.summary ? (
                    <p class="article-row__summary">{article.summary}</p>
                  ) : null}
                </span>
                <span class="article-row__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <p class="article-archive__empty" data-archive-empty hidden>
        暂无匹配文章。
      </p>

      <nav
        class="article-archive__pager"
        data-archive-pager
        aria-label="文章分页"
      />

      {relatedLinks.length > 0 ? (
        <section class="section-related" aria-labelledby="archive-related">
          <div class="section-related__head">
            <h2 id="archive-related">相关入口</h2>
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

ArticleArchive.css = style;
ArticleArchive.afterDOMLoaded = script;
export default (() => ArticleArchive) satisfies QuartzComponentConstructor;
