import { ArticleRow } from "./ArticleRow";
import { SectionNav } from "./SectionNav";
import { ChannelHeader } from "./ChannelHeader";
import { TagFilter } from "./TagFilter";
import { Pagination } from "./Pagination";
import type { ChannelData, ChannelState } from "./channelTypes";
import {
  activeTabFor,
  articleTags,
  articlesForCategory,
  clampPage,
  filterArticles,
  pageCount,
  pageSlice,
  sortArticles,
} from "./channelState";

export function ChannelView({
  data,
  state,
  navigate,
}: {
  data: ChannelData;
  state: ChannelState;
  navigate: (next: ChannelState) => void;
}) {
  const { title, tabs, articles, series: seriesLink } = data;
  const allSlug = tabs[0].slug;
  const activeTab = activeTabFor(state, tabs);
  const categoryArticles = articlesForCategory(articles, activeTab, allSlug);
  const tags = articleTags(categoryArticles, state.tag);
  const filtered = filterArticles(categoryArticles, state.tag);
  const sorted = sortArticles(filtered);
  const totalPages = pageCount(sorted.length);
  const currentPage = clampPage(state.page, sorted.length);
  const visible = pageSlice(sorted, currentPage);

  const context = {
    item: { label: title },
    groupLabel: "浏览",
    siblings: tabs,
  };

  return (
    <main class="channel" id="main-content" tabIndex={-1}>
      <ChannelHeader title={title} series={seriesLink} />
      <SectionNav context={context} slug={activeTab.slug} />
      <section
        class="channel-results"
        id="section-recent"
        aria-labelledby="channel-results-title"
      >
        <div class="channel-results__head">
          <h2 id="channel-results-title">{activeTab.label}</h2>
          <span class="channel-results__count">{filtered.length} 篇</span>
        </div>
        <TagFilter
          tags={tags}
          selected={state.tag}
          onSelect={(tag) =>
            navigate({
              ...state,
              tag: state.tag === tag ? "" : tag,
              page: 1,
            })
          }
          onClear={() => navigate({ ...state, tag: "", page: 1 })}
        />
        {visible.length > 0 ? (
          <ul class="channel-articles">
            {visible.map((article) => (
              <ArticleRow
                key={article.slug ?? article.href}
                entry={{
                  slug: article.slug ?? article.href.replace(/^\/+/, ""),
                  date: article.date,
                  title: article.title,
                  summary: article.summary,
                  sectionLabel: article.category,
                  featured: false,
                }}
              />
            ))}
          </ul>
        ) : (
          <p class="channel-empty" role="status">
            暂无匹配文章。可清除筛选后查看当前分类的全部文章。
          </p>
        )}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          total={filtered.length}
          onPage={(page) =>
            navigate({ ...state, page: clampPage(page, sorted.length) })
          }
        />
      </section>
    </main>
  );
}
