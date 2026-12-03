function setupV6Navigation() {
  centerActiveSectionTab();

  const mobileQuery = window.matchMedia("(max-width: 900px)");

  for (const nav of document.querySelectorAll<HTMLElement>(".v6-nav")) {
    const toggle = nav.querySelector<HTMLButtonElement>(".v6-nav__toggle");
    const links = nav.querySelector<HTMLElement>(".v6-nav__links");
    const research = links?.querySelector<HTMLButtonElement>(
      ".v6-nav__group-toggle",
    );
    const item = research?.closest<HTMLElement>(".v6-nav__item");
    const panel = item?.querySelector<HTMLElement>(".v6-nav__dropdown");
    if (
      !toggle ||
      !links ||
      !research ||
      !item ||
      !panel ||
      toggle.dataset.bound
    )
      continue;
    toggle.dataset.bound = "true";
    const listeners = new AbortController();
    const { signal } = listeners;
    let pinned = false;

    const setMobileOpen = (open: boolean) => {
      nav.dataset.open = String(open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
      toggle.textContent = open ? "关闭" : "菜单";
      document.body.classList.toggle("v6-nav-open", open);
    };

    const setResearchOpen = (open: boolean) => {
      if (!open) pinned = false;
      item.classList.toggle("is-open", open);
      research.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener(
      "click",
      () => {
        setMobileOpen(nav.dataset.open !== "true");
      },
      { signal },
    );

    research.addEventListener(
      "click",
      (event) => {
        const open =
          event.detail === 0
            ? research.getAttribute("aria-expanded") !== "true"
            : !pinned;
        pinned = open;
        setResearchOpen(open);
      },
      { signal },
    );

    item.addEventListener(
      "pointerenter",
      (event) => {
        if (!mobileQuery.matches && event.pointerType === "mouse")
          setResearchOpen(true);
      },
      { signal },
    );
    item.addEventListener(
      "pointerleave",
      () => {
        if (!pinned && !panel.contains(document.activeElement))
          setResearchOpen(false);
      },
      { signal },
    );
    item.addEventListener(
      "focusout",
      (event) => {
        if (!item.contains(event.relatedTarget as Node | null))
          setResearchOpen(false);
      },
      { signal },
    );

    document.addEventListener(
      "pointerdown",
      (event) => {
        const target = event.target as Node;
        if (nav.dataset.open === "true" && !nav.contains(target))
          setMobileOpen(false);
        if (item.classList.contains("is-open") && !item.contains(target))
          setResearchOpen(false);
      },
      { signal },
    );

    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        if (nav.dataset.open === "true") {
          event.preventDefault();
          event.stopImmediatePropagation();
          setMobileOpen(false);
          toggle.focus();
        } else if (research.getAttribute("aria-expanded") === "true") {
          event.preventDefault();
          event.stopImmediatePropagation();
          const focusInPanel = panel.contains(document.activeElement);
          setResearchOpen(false);
          if (focusInPanel) research.focus();
        }
      },
      { signal, capture: true },
    );

    const closeMenus = () => {
      setMobileOpen(false);
      setResearchOpen(false);
    };
    links.addEventListener(
      "click",
      (event) => {
        if (
          (event.target as HTMLElement).closest("a[href], [data-inst4-search]")
        )
          closeMenus();
      },
      { signal },
    );
    mobileQuery.addEventListener("change", closeMenus, { signal });

    closeMenus();
    window.addCleanup(() => {
      closeMenus();
      listeners.abort();
      delete toggle.dataset.bound;
    });
  }

  // Keep the existing Quartz search overlay available to the header and archive.
  for (const trigger of document.querySelectorAll<HTMLElement>(
    "[data-inst4-search]",
  )) {
    if (trigger.dataset.bound === "true") continue;
    trigger.dataset.bound = "true";
    const openSearch = () => {
      document
        .querySelector(".search .search-container")
        ?.classList.add("active");
      document.querySelector<HTMLInputElement>(".search .search-bar")?.focus();
    };
    trigger.addEventListener("click", openSearch);
    window.addCleanup(() => {
      trigger.removeEventListener("click", openSearch);
      delete trigger.dataset.bound;
    });
  }
}

/**
 * The section strip is horizontally scrollable on narrow screens. Centre
 * the current tab on load so deep sections do not start half-clipped.
 */
function centerActiveSectionTab() {
  if (!window.matchMedia("(max-width: 1000px)").matches) return;

  const active = document.querySelector<HTMLElement>(
    ".section-subnav__tab[aria-current='page']",
  );
  const scroller = active?.closest<HTMLElement>(".section-subnav__tabs");
  if (!active || !scroller) return;

  const left =
    active.offsetLeft - (scroller.clientWidth - active.offsetWidth) / 2;
  scroller.scrollTo({ left: Math.max(0, left), behavior: "instant" });
}

document.addEventListener("nav", setupV6Navigation);
