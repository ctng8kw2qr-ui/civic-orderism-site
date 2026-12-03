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
import navigation from "../../data/navigation.config.json";
import { normalizeSlug } from "../util/sectionPages";

const { items, contact } = navigation.header;

const PrimaryNavigation: QuartzComponent = ({
  fileData,
}: QuartzComponentProps) => {
  const slug = normalizeSlug(fileData.slug ?? "");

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
          {items.map((item) => {
            const current = slug === normalizeSlug(item.href);
            const active = item.match.some(
              (prefix) => slug === prefix || slug.startsWith(`${prefix}/`),
            );
            return (
              <div class={`v6-nav__item${active ? " is-active" : ""}`}>
                <div class="v6-nav__row">
                  <a
                    class="v6-nav__link"
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                  >
                    {item.label}
                  </a>
                  {item.children && (
                    <button
                      class="v6-nav__group-toggle"
                      type="button"
                      aria-expanded="false"
                      aria-controls="v6-nav-research"
                      aria-label="研究栏目"
                    >
                      <span
                        class="v6-nav__group-toggle-icon"
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
                {item.children && (
                  <div class="v6-nav__dropdown" id="v6-nav-research">
                    <ul class="v6-nav__dropdown-list">
                      {item.children.map((link) => (
                        <li>
                          <a
                            class="v6-nav__sublink"
                            href={link.href}
                            aria-current={
                              slug === normalizeSlug(link.href)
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
                )}
              </div>
            );
          })}
          <a
            class="v6-nav__link v6-nav__contact"
            href={contact.href}
            aria-current={
              slug === normalizeSlug(contact.href) ? "page" : undefined
            }
          >
            {contact.label}
          </a>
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
