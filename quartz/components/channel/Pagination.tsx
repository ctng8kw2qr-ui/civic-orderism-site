export function Pagination({
  page,
  totalPages,
  total,
  onPage,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  const first = page <= 1;
  const last = page >= totalPages;

  return (
    <footer class="channel-pager">
      <p class="channel-pager__status" aria-live="polite">
        第 {page} / {totalPages} 页 · {total} 篇
      </p>
      <nav class="channel-pager__nav" aria-label="文章分页">
        <button
          class="channel-page"
          type="button"
          disabled={first}
          onClick={() => onPage(page - 1)}
        >
          上一页
        </button>
        {pages.map((number) => (
          <button
            class="channel-page channel-page--number"
            type="button"
            key={number}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPage(number)}
          >
            {number}
          </button>
        ))}
        <button
          class="channel-page"
          type="button"
          disabled={last}
          onClick={() => onPage(page + 1)}
        >
          下一页
        </button>
      </nav>
    </footer>
  );
}
