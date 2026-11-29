// V6 — Institutional Editorial · Primary Navigation behaviour
//
// 三组行为：移动端抽屉开合、移动端二级栏目手风琴、搜索触发。
// 不做装饰性动效。桌面端完全不写 data-open（由 CSS 媒体查询控制），
// 以免出现「桌面误判为折叠」的状态。桌面端的二级下拉由 :hover /
// :focus-within 完成，不需要脚本。

function setupV6Navigation() {
  centerActiveSectionTab();
  collapseOriginalSectionContent();

  const mobileQuery = window.matchMedia("(max-width: 900px)");

  for (const nav of document.querySelectorAll<HTMLElement>(".v6-nav")) {
    const toggle = nav.querySelector<HTMLButtonElement>(".v6-nav__toggle");
    const links = nav.querySelector<HTMLElement>(".v6-nav__links");
    if (!toggle || !links || toggle.dataset.bound === "true") continue;
    toggle.dataset.bound = "true";

    const subItems = () =>
      Array.from(nav.querySelectorAll<HTMLElement>(".v6-nav__item"));
    const subToggleFor = (item: HTMLElement) =>
      item.querySelector<HTMLButtonElement>(".v6-nav__group-toggle");
    const labelFor = (item: HTMLElement) =>
      item.querySelector<HTMLElement>(".v6-nav__link")?.textContent?.trim() ??
      "子栏目";

    const setItemOpen = (item: HTMLElement, open: boolean) => {
      item.classList.toggle("is-open", open);
      const subToggle = subToggleFor(item);
      subToggle?.setAttribute("aria-expanded", String(open));
      subToggle?.setAttribute(
        "aria-label",
        `${open ? "收起" : "展开"}${labelFor(item)}栏目`,
      );
    };

    const closeAllItems = () => {
      for (const item of subItems()) setItemOpen(item, false);
    };

    const setOpen = (open: boolean) => {
      nav.dataset.open = String(open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
      toggle.textContent = open ? "关闭" : "菜单";
      document.body.classList.toggle(
        "v6-nav-open",
        open && mobileQuery.matches,
      );

      if (!open) {
        closeAllItems();
        return;
      }

      // On phones, open the current section immediately so the visitor can
      // see where they are without hunting for the correct chevron.
      if (mobileQuery.matches) {
        const active = nav.querySelector<HTMLElement>(
          ".v6-nav__item.is-active.has-children",
        );
        closeAllItems();
        if (active) setItemOpen(active, true);
      }
    };

    const close = () => setOpen(false);

    const onToggle = () => setOpen(nav.dataset.open !== "true");

    const onOutsidePointer = (event: PointerEvent) => {
      if (nav.dataset.open === "true" && !nav.contains(event.target as Node)) {
        close();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || nav.dataset.open !== "true") return;
      event.preventDefault();
      close();
      requestAnimationFrame(() => toggle.focus());
    };

    // 手风琴：同一时间只展开一个一级栏目。
    const onGroupToggle = (event: Event) => {
      const subToggle = (event.target as HTMLElement).closest<HTMLElement>(
        ".v6-nav__group-toggle",
      );
      if (!subToggle) return;
      event.preventDefault();
      const item = subToggle.closest<HTMLElement>(".v6-nav__item");
      if (!item) return;
      const willOpen = !item.classList.contains("is-open");
      for (const other of subItems()) {
        if (other !== item) setItemOpen(other, false);
      }
      setItemOpen(item, willOpen);
    };

    // 点击任一条目后立即收起，避免 SPA 跳转后菜单残留。
    const onLinkClick = (event: Event) => {
      const target = event.target as HTMLElement;
      if (target.closest("a[href]")) close();
    };

    // 视口回到桌面宽度时清掉展开状态，防止旋转屏幕后抽屉卡住。
    const onViewportChange = () => {
      if (!mobileQuery.matches) close();
    };

    toggle.addEventListener("click", onToggle);
    document.addEventListener("pointerdown", onOutsidePointer);
    document.addEventListener("keydown", onKeyDown);
    links.addEventListener("click", onLinkClick);
    links.addEventListener("click", onGroupToggle);
    mobileQuery.addEventListener("change", onViewportChange);

    // 初始状态：移动端收起，桌面端不设置 data-open。
    if (mobileQuery.matches) setOpen(false);
    else delete nav.dataset.open;

    window.addCleanup(() => {
      document.body.classList.remove("v6-nav-open");
      toggle.removeEventListener("click", onToggle);
      document.removeEventListener("pointerdown", onOutsidePointer);
      document.removeEventListener("keydown", onKeyDown);
      links.removeEventListener("click", onLinkClick);
      links.removeEventListener("click", onGroupToggle);
      mobileQuery.removeEventListener("change", onViewportChange);
    });
  }

  // 搜索触发：复用 Quartz 共享搜索浮层。
  for (const trigger of document.querySelectorAll<HTMLElement>(
    "[data-inst4-search]",
  )) {
    if (trigger.dataset.bound === "true") continue;
    trigger.dataset.bound = "true";
    const openSearch = () => {
      const container = document.querySelector<HTMLElement>(
        ".search .search-container",
      );
      const bar = document.querySelector<HTMLInputElement>(
        ".search .search-bar",
      );
      container?.classList.add("active");
      bar?.focus();
      for (const nav of document.querySelectorAll<HTMLElement>(".v6-nav")) {
        nav.dataset.open = "false";
        const navToggle = nav.querySelector<HTMLButtonElement>(
          ".v6-nav__toggle",
        );
        navToggle?.setAttribute("aria-expanded", "false");
        if (navToggle) navToggle.textContent = "菜单";
        nav
          .querySelectorAll<HTMLElement>(".v6-nav__item.is-open")
          .forEach((item) => item.classList.remove("is-open"));
        document.body.classList.remove("v6-nav-open");
      }
    };
    trigger.addEventListener("click", openSearch);
    window.addCleanup(() => trigger.removeEventListener("click", openSearch));
  }
}


/**
 * Section indexes replace the long original copy with a short, generated
 * overview. Move the original body into the collapsed disclosure so every
 * original link and paragraph remains reachable without lengthening the
 * default page.
 */
function collapseOriginalSectionContent() {
  const mount = document.querySelector<HTMLElement>(
    "[data-original-content-mount]",
  );
  const article = document.querySelector<HTMLElement>(
    "[data-original-content='true']",
  );
  if (!mount || !article || mount.dataset.filled === "true") return;

  while (article.firstChild) mount.appendChild(article.firstChild);
  mount.dataset.filled = "true";
  article.hidden = true;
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
