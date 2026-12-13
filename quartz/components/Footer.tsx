import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import style from "./styles/v6Footer.scss";

interface Options {
  brand: string;
  nameZh: string;
  tagline: string;
  contact: {
    emails: string[];
    x: string;
    xLabel: string;
    youtube: string;
    youtubeLabel: string;
  };
  legalLinks: { label: string; href: string }[];
}

export default (({ brand, nameZh, tagline, contact, legalLinks }: Options) => {
  const year = new Date().getFullYear();
  const Footer: QuartzComponent = ({ displayClass }: QuartzComponentProps) => (
    <footer class={`v6-footer ${displayClass ?? ""}`}>
      <div class="v6-footer__inner">
        <div class="v6-footer__grid">
          <div class="v6-footer__identity">
            <p class="v6-footer__brand" lang="en">
              {brand}
            </p>
            <p class="v6-footer__name">{nameZh}</p>
            <p class="v6-footer__tagline">{tagline}</p>
          </div>

          <div>
            <p class="v6-footer__col-head">联系方式</p>
            <ul class="v6-footer__list">
              {contact.emails.map((email) => (
                <li key={email}>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p class="v6-footer__col-head">官方平台</p>
            <ul class="v6-footer__list" lang="en">
              <li>
                <a href={contact.x} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" role="img" aria-label="X">
                    <path
                      fill-rule="evenodd"
                      d="M2 2h6.4l5.2 7.5L20.1 2H22l-7.5 8.7L22.4 22H16l-5.6-8.1-7 8.1H1.5l8-9.3L2 2Zm2.8 1.5 12 17h2.8l-12-17H4.8Z"
                    />
                  </svg>
                  {contact.xLabel}
                </a>
              </li>
              <li>
                <a
                  href={contact.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill-rule="evenodd"
                      d="M12 4C2 4 1 4.5 1 12s1 8 11 8 11-.5 11-8-1-8-11-8Zm-2 4.5 6 3.5-6 3.5Z"
                    />
                  </svg>
                  YouTube {contact.youtubeLabel}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div class="v6-footer__bottom">
          <nav class="v6-footer__legal" aria-label="关于本站与政策">
            {legalLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <p class="v6-footer__copyright" lang="en">
            © {year} Civic Orderism
          </p>
        </div>
      </div>
    </footer>
  );

  Footer.css = style;
  return Footer;
}) satisfies QuartzComponentConstructor<Options>;
