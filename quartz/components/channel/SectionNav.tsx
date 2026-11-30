type Link = { label: string; href: string };
const normalizeSlug = (s: string) => s.replace(/^\/|\/$/g, "");
export function SectionNav({
  context,
  slug,
}: {
  context: { item: { label: string }; groupLabel: string; siblings: Link[] };
  slug: string;
}) {
  const siblings = context.siblings;
  if (siblings.length < 2) return null;

  const label = context.groupLabel || "同级栏目";
  return (
    <div class="section-subnav" id="section-children">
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
                <li key={link.href}>
                  <a
                    class="section-subnav__tab"
                    href={link.href}
                    data-channel-category={link.href}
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
}
