import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import style from "./styles/sectionSubnav.scss";
import {
  navContextForSlug,
  normalizeSlug,
} from "../util/sectionPages";

/**
 * Same-level section navigation.
 *
 * A primary section root does not need a horizontal strip: its child index
 * is rendered by SectionOverview below the breadcrumb. Child pages get only
 * the siblings inside their own group, never every descendant level.
 */
const SectionSubnav: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = normalizeSlug(fileData.slug ?? "");
  const context = navContextForSlug(slug);
  if (!context?.currentLink || (context.isRoot && slug !== "civic-orderism")) return null;

  const siblings = context.siblings;
  if (siblings.length < 2) return null;

  const label = context.groupLabel || "同级栏目";
  return (
    <div class="section-subnav">
      <div class="section-subnav__inner">
        <nav
          class="section-subnav__tabs"
          aria-label={`${context.item.label} · ${label}`}
        >
          <span class="section-subnav__label">{label}</span>
          <ul>
            {siblings.map((link) => {
              const active = normalizeSlug(link.href) === slug;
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
