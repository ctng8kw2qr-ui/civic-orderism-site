const PAGE_SIZE_FALLBACK = 20;

type ArchiveState = {
  page: number;
  section: string;
  year: string;
  sort: "newest" | "oldest";
  scope: string | null;
};

function setupArticleArchive(root: HTMLElement) {
  if (root.dataset.bound === "true") return;

  const list = root.querySelector<HTMLElement>("[data-archive-list]");
  const sectionSelect = root.querySelector<HTMLSelectElement>(
    "[data-archive-section]",
  );
  const yearSelect = root.querySelector<HTMLSelectElement>("[data-archive-year]");
  const sortSelect = root.querySelector<HTMLSelectElement>("[data-archive-sort]");
  const status = root.querySelector<HTMLElement>("[data-archive-status]");
  const pager = root.querySelector<HTMLElement>("[data-archive-pager]");
  const empty = root.querySelector<HTMLElement>("[data-archive-empty]");
  const scopeChip = root.querySelector<HTMLElement>("[data-archive-scope]");
  const scopeLabel = root.querySelector<HTMLElement>(
    "[data-archive-scope-label]",
  );
  const scopeClear = root.querySelector<HTMLButtonElement>(
    "[data-archive-scope-clear]",
  );
  if (
    !list ||
    !sectionSelect ||
    !yearSelect ||
    !sortSelect ||
    !status ||
    !pager ||
    !empty
  ) {
    return;
  }

  root.dataset.bound = "true";
  const pageSize =
    Number(root.dataset.pageSize) > 0
      ? Number(root.dataset.pageSize)
      : PAGE_SIZE_FALLBACK;
  const rows = Array.from(
    list.querySelectorAll<HTMLElement>("[data-article-row]"),
  );
  const params = new URLSearchParams(window.location.search);
  const requestedSection = params.get("section");
  const requestedScope = params.get("scope");
  const requestedLabel = params.get("label");
  const knownScopes = new Set(
    rows.flatMap((row) =>
      (row.dataset.scopes ?? "").split(/\s+/).filter(Boolean),
    ),
  );
  const initialScope =
    requestedScope && knownScopes.has(requestedScope)
      ? requestedScope
      : null;
  const initialSection =
    requestedSection &&
    Array.from(sectionSelect.options).some(
      (option) => option.value === requestedSection,
    )
      ? requestedSection
      : "all";
  if (initialSection !== "all") sectionSelect.value = initialSection;

  const state: ArchiveState = {
    page: 1,
    section: initialSection,
    year: "all",
    sort: "newest",
    scope: initialScope,
  };

  if (initialScope && scopeChip && scopeLabel) {
    scopeChip.hidden = false;
    scopeLabel.textContent = requestedLabel || initialScope;
  }

  const clearScope = () => {
    state.scope = null;
    if (scopeChip) scopeChip.hidden = true;
    const url = new URL(window.location.href);
    url.searchParams.delete("scope");
    url.searchParams.delete("label");
    window.history.replaceState({}, "", url);
  };

  const matches = (row: HTMLElement) => {
    if (state.section !== "all" && row.dataset.section !== state.section) {
      return false;
    }
    if (state.year !== "all" && row.dataset.year !== state.year) {
      return false;
    }
    if (
      state.scope &&
      !(row.dataset.scopes ?? "").split(/\s+/).includes(state.scope)
    ) {
      return false;
    }
    return true;
  };

  const sortedRows = () => {
    const direction = state.sort === "oldest" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const dateA = a.dataset.date ?? "";
      const dateB = b.dataset.date ?? "";
      return direction * dateA.localeCompare(dateB);
    });
  };

  const makePageButton = (
    label: string,
    page: number,
    ariaLabel: string,
    current = false,
  ) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "article-archive__page";
    button.textContent = label;
    button.dataset.page = String(page);
    button.setAttribute("aria-label", ariaLabel);
    if (current) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => {
      state.page = page;
      apply(true);
    });
    return button;
  };

  const renderPager = (totalPages: number) => {
    pager.replaceChildren();
    pager.hidden = totalPages <= 1;
    if (totalPages <= 1) return;

    const previous = document.createElement("button");
    previous.type = "button";
    previous.className = "article-archive__page article-archive__page--step";
    previous.textContent = "上一页";
    previous.disabled = state.page <= 1;
    previous.addEventListener("click", () => {
      state.page = Math.max(1, state.page - 1);
      apply(true);
    });
    pager.appendChild(previous);

    const pages: (number | "…")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (state.page > 3) pages.push("…");
      const start = Math.max(2, state.page - 1);
      const end = Math.min(totalPages - 1, state.page + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (state.page < totalPages - 2) pages.push("…");
      pages.push(totalPages);
    }

    for (const page of pages) {
      if (page === "…") {
        const separator = document.createElement("span");
        separator.className = "article-archive__ellipsis";
        separator.textContent = "…";
        pager.appendChild(separator);
        continue;
      }
      pager.appendChild(
        makePageButton(
          String(page),
          page,
          `第 ${page} 页`,
          page === state.page,
        ),
      );
    }

    const next = document.createElement("button");
    next.type = "button";
    next.className = "article-archive__page article-archive__page--step";
    next.textContent = "下一页";
    next.disabled = state.page >= totalPages;
    next.addEventListener("click", () => {
      state.page = Math.min(totalPages, state.page + 1);
      apply(true);
    });
    pager.appendChild(next);
  };

  const apply = (focusPager = false) => {
    const ordered = sortedRows();
    for (const row of ordered) list.appendChild(row);

    const filtered = ordered.filter(matches);
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    state.page = Math.min(Math.max(1, state.page), totalPages);
    const start = (state.page - 1) * pageSize;
    const end = start + pageSize;

    for (const row of rows) row.hidden = true;
    for (const row of filtered.slice(start, end)) row.hidden = false;

    status.textContent =
      filtered.length > 0
        ? `第 ${state.page} / ${totalPages} 页 · ${filtered.length} 篇`
        : "暂无匹配文章";
    empty.hidden = filtered.length > 0;
    renderPager(totalPages);

    if (focusPager) {
      requestAnimationFrame(() => {
        pager
          .querySelector<HTMLElement>(`[data-page="${state.page}"]`)
          ?.focus();
      });
    }
  };

  const onSectionChange = () => {
    state.section = sectionSelect.value;
    state.page = 1;
    if (state.scope) clearScope();
    apply();
  };
  const onYearChange = () => {
    state.year = yearSelect.value;
    state.page = 1;
    apply();
  };
  const onSortChange = () => {
    state.sort = sortSelect.value === "oldest" ? "oldest" : "newest";
    state.page = 1;
    apply();
  };

  const onScopeClear = () => {
    state.page = 1;
    clearScope();
    apply();
  };

  sectionSelect.addEventListener("change", onSectionChange);
  yearSelect.addEventListener("change", onYearChange);
  sortSelect.addEventListener("change", onSortChange);
  scopeClear?.addEventListener("click", onScopeClear);
  apply();

  window.addCleanup(() => {
    sectionSelect.removeEventListener("change", onSectionChange);
    yearSelect.removeEventListener("change", onYearChange);
    sortSelect.removeEventListener("change", onSortChange);
    scopeClear?.removeEventListener("click", onScopeClear);
  });
}

function setupArticleArchives() {
  for (const root of document.querySelectorAll<HTMLElement>(
    "[data-article-archive]",
  )) {
    setupArticleArchive(root);
  }
}

document.addEventListener("nav", setupArticleArchives);
