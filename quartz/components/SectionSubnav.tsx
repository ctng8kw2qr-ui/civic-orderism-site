import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types";
import style from "./styles/sectionSubnav.scss";
import navigation from "../../data/navigation.config.json";

/**
 * Section sub-navigation
 * ======================
 * 栏目首页与二级分类页共用的一条轻量导航：
 *   面包屑（首页 / 一级栏目 / 当前二级栏目）
 *   + 二级栏目横向入口（当前栏目高亮）。
 *
 * 只使用既有 URL；不新增页面，也不把三级结构带进导航。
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

const normalize = (value: string) =>
  value.replace(/^\//, "").replace(/\/$/, "").replace(/\/index$/, "");

const allLinks = (item: NavItem): NavChildLink[] =>
  (item.children ?? []).flatMap((child) =>
    "links" in child ? child.links : [child],
  );

const SectionSubnav: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = normalize((fileData.slug ?? "") as string);
  if (!slug) return null;

  const item = navItems.find((entry) =>
    entry.match.some(
      (prefix) => slug === prefix || slug.startsWith(`${prefix}/`),
    ),
  );
  if (!item) return null;

  const links = allLinks(item);
  if (links.length < 2) return null;

  const current = links.find((link) => normalize(link.href) === slug);
  const parentHref = normalize(item.href);
  const isParentCurrent = slug === parentHref;

  return (
    <div class="section-subnav" aria-label={`${item.label}栏目导航`}>
      <div class="section-subnav__inner">
        <nav class="section-subnav__crumbs" aria-label="面包屑">
          <a href="/">首页</a>
          <span class="section-subnav__sep" aria-hidden="true">
            /
          </span>
          <a
            href={item.href}
            aria-current={isParentCurrent ? "page" : undefined}
          >
            {item.label}
          </a>
          {current && !isParentCurrent ? (
            <>
              <span class="section-subnav__sep" aria-hidden="true">
                /
              </span>
              <span class="section-subnav__current">{current.label}</span>
            </>
          ) : null}
        </nav>
        <nav class="section-subnav__tabs" aria-label={`${item.label}二级栏目`}>
          <ul>
            {links.map((link) => {
              const active = normalize(link.href) === slug;
              return (
                <li>
                  <a
                    class="section-subnav__tab"
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
};

SectionSubnav.css = style;
export default (() => SectionSubnav) satisfies QuartzComponentConstructor;
