import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import style from "./styles/sectionOverview.scss";
import contentMap from "../../data/phase2-content-map.json";
import { navItems } from "../util/sectionPages";

type ArticleRecord = { primary_section?: string };

const articles = contentMap.articles as ArticleRecord[];
const sections = navItems.slice(0, 4).map((item) => ({
  label: item.label,
  count: articles.filter(
    (article) => article.primary_section === item.label,
  ).length,
}));

/**
 * Short editorial hub for /articles. The complete, filterable index lives at
 * /articles/all; the original long index stays available in the disclosure.
 */
const ArticleHub: QuartzComponent = (_props: QuartzComponentProps) => {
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

      <details class="section-original">
        <summary>
          <span class="section-original__title">原始文章索引与完整列表</span>
          <span class="section-original__meta">
            {articles.length} 项 · 默认收起
          </span>
        </summary>
        <div class="section-original__body" data-original-content-mount />
      </details>
    </div>
  );
};

ArticleHub.css = style;
export default (() => ArticleHub) satisfies QuartzComponentConstructor;
