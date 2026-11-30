import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import { isObservationChannel } from "../util/observationChannel";
import style from "./styles/breadcrumbs.scss";
import {
  navContextForSlug,
  navLabelMap,
  normalizeSlug,
} from "../util/sectionPages";

type Crumb = {
  label: string;
  href?: string;
  current?: boolean;
};

/**
 * Section pages use the site navigation hierarchy rather than only the
 * physical folder path. This keeps pages that are linked under a section but
 * stored as a top-level folder/file at the correct depth, while still
 * supporting additional folder levels.
 */
const SectionBreadcrumbs: QuartzComponent = ({
  fileData,
  allFiles,
}: QuartzComponentProps) => {
  const slug = normalizeSlug(fileData.slug ?? "");
  const context = navContextForSlug(slug);
  if (!context) return null;

  const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>;
  const labels = navLabelMap();
  const bySlug = new Map(
    allFiles.map((file) => [normalizeSlug(file.slug ?? ""), file]),
  );
  const primarySlug = normalizeSlug(context.item.href);
  const currentLabel =
    context.currentLink?.label ?? String(fm.title ?? context.item.label);
  const crumbs: Crumb[] = [{ label: "首页", href: "/" }];

  if (context.isRoot) {
    crumbs.push({ label: context.item.label, current: true });
  } else {
    crumbs.push({ label: context.item.label, href: context.item.href });

    if (context.currentGroup?.group && !isObservationChannel(slug)) {
      crumbs.push({ label: context.currentGroup.group });
    }

    // Any real folder levels between the primary section and the current
    // page are shown as labels, but only linked when a page exists.
    if (slug.startsWith(`${primarySlug}/`)) {
      const remainder = slug.slice(primarySlug.length + 1).split("/");
      for (let i = 0; i < remainder.length - 1; i++) {
        const parentSlug = `${primarySlug}/${remainder.slice(0, i + 1).join("/")}`;
        const parent = bySlug.get(parentSlug);
        const label =
          labels[parentSlug] ??
          String(
            (parent?.frontmatter as Record<string, unknown> | undefined)
              ?.title ?? remainder[i],
          );
        crumbs.push({
          label,
          href:
            parent && parent.slug?.endsWith("/index")
              ? `/${parentSlug}/`
              : undefined,
        });
      }
    }

    crumbs.push({ label: currentLabel, current: true });
  }

  return (
    <nav class="breadcrumb-container section-breadcrumbs" aria-label="面包屑">
      {crumbs.map((crumb, index) => (
        <div class="breadcrumb-element">
          {crumb.href && !crumb.current ? (
            <a href={crumb.href}>{crumb.label}</a>
          ) : (
            <span
              class="breadcrumb-current"
              aria-current={crumb.current ? "page" : undefined}
            >
              {crumb.label}
            </span>
          )}
          {index !== crumbs.length - 1 ? <p aria-hidden="true"> / </p> : null}
        </div>
      ))}
    </nav>
  );
};

SectionBreadcrumbs.css = style;
export default (() =>
  SectionBreadcrumbs) satisfies QuartzComponentConstructor;
