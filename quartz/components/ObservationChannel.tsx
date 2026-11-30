import type { QuartzComponentConstructor, QuartzComponentProps } from "./types";
import {
  articlesForCategory,
  PAGE_SIZE,
  sortArticles,
} from "./channel/channelState";
import { ChannelView } from "./channel/ChannelView";
import { articleCatalog } from "../util/sectionScope";
import { normalizeSlug } from "../util/sectionPages";
import {
  observationTabs,
  observationTitle,
  observationSeries,
} from "../util/observationChannel";
import style from "./styles/observationChannel.scss";
// @ts-ignore Quartz bundles inline browser modules as strings.
import script from "./scripts/observationChannel.inline";

function ObservationChannel({ fileData, allFiles }: QuartzComponentProps) {
  const articles = articleCatalog(allFiles)
    .articles.filter((entry) => entry.primary_section === observationTitle)
    .map((entry) => ({
      slug: entry.slug,
      title: entry.title,
      href: `/${entry.slug}`,
      date: entry.date ?? "",
      summary: entry.summary ?? "",
      category: entry.category ?? "",
      subcategory: entry.subcategory,
      tags: entry.tags ?? [],
    }));
  const tabs = observationTabs.map((tab, index) => ({
    ...tab,
    slug: normalizeSlug(tab.href),
    count:
      index === 0
        ? articles.length
        : articles.filter((a) => a.category === tab.label).length,
  }));
  const data = {
    title: observationTitle,
    tabs,
    series: observationSeries,
    articles,
  };
  const slug = normalizeSlug(fileData.slug ?? "");
  const activeTab = tabs.find((tab) => tab.slug === slug) ?? tabs[0];
  const category = activeTab.slug;
  const previousHeading = slug === "china/latest" ? "最新观察" : activeTab.label;
  const laterArticles = sortArticles(
    articlesForCategory(articles, activeTab, tabs[0].slug),
  ).slice(PAGE_SIZE);
  return (
    <>
      <div id={previousHeading} data-observation-channel={JSON.stringify(data)}>
        <ChannelView
          data={data}
          state={{ category, tag: "", page: 1 }}
          navigate={() => {}}
        />
      </div>
      <noscript>
        {laterArticles.length > 0 && (
          <nav aria-label="后续文章">
            <ul>
              {laterArticles.map((article) => (
                <li key={article.href}>
                  <a href={article.href}>{article.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {slug === tabs[0].slug && <a href="/china/latest/">最新观察</a>}
      </noscript>
    </>
  );
}

ObservationChannel.css = style;
ObservationChannel.afterDOMLoaded = script;
export default (() => ObservationChannel) satisfies QuartzComponentConstructor;
