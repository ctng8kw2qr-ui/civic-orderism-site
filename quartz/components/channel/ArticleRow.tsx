export type IndexEntry = {
  slug: string;
  date: string;
  title: string;
  summary: string;
  sectionLabel: string;
  featured: boolean;
};
function formatEntryDate(s: string) {
  return s.slice(0, 10).replaceAll("-", "/");
}
export function ArticleRow({ entry }: { entry: IndexEntry }) {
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
