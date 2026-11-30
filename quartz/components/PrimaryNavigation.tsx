import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import style from "./styles/v6Navigation.scss";
// @ts-ignore
import script from "./scripts/v6Navigation.inline";
// @ts-ignore — reuse Quartz system-theme initialization without adding a control.
import themeScript from "./scripts/darkmode.inline";
import { observationCategories, observationSeries, observationRoot } from "../util/observationChannel";
import navigation from "../../data/navigation.config.json";
import migrationMap from "../../content-migration-map.json";
import contentMap from "../../data/phase2-content-map.json";

/**
 * V6 — Institutional Editorial · Primary Navigation
 *
 * 一级栏目保留正式内容 URL，二级栏目只作为「查看入口」出现：
 *   - 桌面端：悬停 / 键盘聚焦展开的轻量下拉，仅展示二级栏目；
 *   - 移动端：手风琴列表，点击一级栏目行右侧按钮展开二级栏目。
 * 不在前台展示后台英文分类标识或文件路径；不改变任何既有 URL。
 */

type NavChildLink = { label: string; href: string };
type NavChildGroup = { group: string; links: NavChildLink[] };
type NavChild = NavChildLink | NavChildGroup;

type NavItem = {
  label: string;
  href: string;
  match: string[];
  children?: NavChild[];
};

const navItems = navigation.primary as NavItem[];
const articleSectionNav = navigation.articleSectionNav as Record<
  string,
  string
>;
const migrationBySlug = new Map(
  (migrationMap as Array<{ slug: string; section?: string }>).map((entry) => [
    entry.slug,
    entry,
  ]),
);
const contentBySlug = new Map(
  (
    contentMap.articles as Array<{ slug: string; primary_section?: string }>
  ).map((entry) => [entry.slug, entry]),
);

const normalizeHref = (href: string) =>
  href.replace(/^\//, "").replace(/\/$/, "").replace(/\/index$/, "");

function childGroups(item: NavItem): NavChildGroup[] {
  if (!item.children) return [];
  const groups: NavChildGroup[] = [];
  const loose: NavChildLink[] = [];
  for (const child of item.children) {
    if ("links" in child) {
      if (child.links.length > 0) groups.push(child);
    } else {
      loose.push(child);
    }
  }
  if (loose.length > 0) groups.unshift({ group: "", links: loose });
  return groups;
}

const PrimaryNavigation: QuartzComponent = ({
  fileData,
}: QuartzComponentProps) => {
  const slug = (fileData.slug ?? "").replace(/\/index$/, "");

  const isActive = (href: string): boolean => {
    // The archive spans every research section, so no single top-level
    // destination should look selected there.
    if (slug === "articles" || slug === "articles/all") return false;

    const item = navItems.find((entry) => entry.href === href);
    if (!item) return false;

    // Exact child links are more reliable than broad `match` prefixes for
    // deciding which primary section a listed page belongs to.
    const owner = navItems.find((candidate) =>
      childGroups(candidate).some((group) =>
        group.links.some((link) => normalizeHref(link.href) === slug),
      ),
    );
    if (owner) return owner.href === href;

    const primary = contentBySlug.get(slug)?.primary_section;
    const primaryHref: Record<string, string> = {
      政治路线: "/civic-orderism/",
      政治经济观察: "/china/",
      理论与制度: "/theory/",
      未来中国: "/future-china/",
    };
    if (primary && primaryHref[primary]) return primaryHref[primary] === href;

    // 非文章页面 / 旧数据回退。
    const section = migrationBySlug.get(slug)?.section;
    if (section && articleSectionNav[section])
      return articleSectionNav[section] === href;

    return item.match.some(
      (entry) => slug === entry || slug.startsWith(`${entry}/`),
    );
  };

  const isChildCurrent = (href: string) => normalizeHref(href) === slug;

  return (
    <nav class="v6-nav" aria-label="主导航">
      <a class="v6-nav__skip" href="#main-content" data-router-ignore>
        跳到正文
      </a>
      <div class="v6-nav__inner">
        <a
          class="v6-nav__brand"
          href="/"
          data-router-ignore
          aria-label="公民秩序主义 CIVIC ORDERISM 首页"
        >
          {/* Existing approved geometric Icon Mark; no new brand asset. */}
          <img
            class="v6-nav__mark"
            src="/static/assets/v6/brand/icon-mark.svg"
            width="32"
            height="32"
            alt=""
          />
          <span class="v6-nav__brand-copy">
            <span class="v6-nav__brand-zh">公民秩序主义</span>
            {/* Formal institutional English identifier. Always uppercase —
              it matches the V6 uppercase micro-label / tracking language.
              Prose uses of "Civic Orderism" in content are left untouched. */}
            <span class="v6-nav__brand-en" lang="en" translate={false}>
              CIVIC ORDERISM
            </span>
          </span>
        </a>

        <button
          class="v6-nav__toggle"
          type="button"
          aria-label="打开菜单"
          aria-expanded="false"
          aria-controls="v6-nav-links"
        >
          菜单
        </button>

        <div class="v6-nav__links" id="v6-nav-links">
          {navItems.map((item, index) => {
            const active = isActive(item.href);
            const groups = item.href === observationRoot.href
              ? [{ group: "", links: [...observationCategories, observationSeries] }]
              : childGroups(item);
            const linkCount = groups.reduce(
              (count, group) => count + group.links.length,
              0,
            );
            const useColumns = groups.length > 1 || linkCount > 6;
            const subId = `v6-nav-sub-${index}`;
            return (
              <div
                class={`v6-nav__item${active ? " is-active" : ""}${groups.length > 0 ? " has-children" : ""}`}
              >
                <div class="v6-nav__row">
                  <a
                    class="v6-nav__link"
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </a>
                  {groups.length > 0 ? (
                    <button
                      class="v6-nav__group-toggle"
                      type="button"
                      aria-expanded="false"
                      aria-controls={subId}
                      aria-label={`展开${item.label}栏目`}
                      aria-haspopup="true"
                    >
                      <span class="v6-nav__group-toggle-icon" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                {groups.length > 0 ? (
                  <div
                    class={`v6-nav__dropdown${useColumns ? " v6-nav__dropdown--columns" : ""}`}
                    id={subId}
                  >
                    <div
                      class={`v6-nav__dropdown-inner${useColumns ? " v6-nav__dropdown-inner--columns" : ""}`}
                    >
                      {groups.map((group) => (
                        <div
                          class={
                            group.group
                              ? "v6-nav__dropdown-group"
                              : "v6-nav__dropdown-group v6-nav__dropdown-group--plain"
                          }
                          role={group.group ? "group" : undefined}
                          aria-label={group.group || undefined}
                        >
                          {group.group ? (
                            <p class="v6-nav__dropdown-label">{group.group}</p>
                          ) : null}
                          <ul class="v6-nav__dropdown-list">
                            {group.links.map((link) => (
                              <li>
                                <a
                                  class="v6-nav__sublink"
                                  href={link.href}
                                  aria-current={
                                    isChildCurrent(link.href)
                                      ? "page"
                                      : undefined
                                  }
                                >
                                  {link.label}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
          <button
            class="v6-nav__search"
            type="button"
            data-inst4-search
            aria-label="打开搜索"
          >
            搜索
          </button>
        </div>
      </div>
    </nav>
  );
};

PrimaryNavigation.css = style;
PrimaryNavigation.afterDOMLoaded = script;
PrimaryNavigation.beforeDOMLoaded = themeScript;

export default (() => PrimaryNavigation) satisfies QuartzComponentConstructor;
