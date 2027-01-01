import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import { selectHomepageResearch } from "../util/homepageResearch";
import { resolveCover } from "../util/cover";
import { homepagePortrait as portrait } from "../util/homepagePortrait";
import style from "./styles/officialHome.scss";

const href = (slug: string) => `/${slug.replace(/\/index$/, "")}`;
const date = (raw: unknown) => {
  const value = raw ? new Date(String(raw)) : null;
  return value && !Number.isNaN(value.getTime())
    ? new Intl.DateTimeFormat("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: "UTC",
      }).format(value)
    : "";
};
const OfficialHome: QuartzComponent = ({ allFiles }: QuartzComponentProps) => {
  const { lead, secondary, markedCount } = selectHomepageResearch(allFiles);
  if (markedCount > 1)
    console.warn(
      "[homepageLead] Multiple markers: newest date, then slug selected deterministically.",
    );
  const cover = lead ? resolveCover(lead) : null;
  return (
    <div class="co-home" id="main-content" role="main" tabIndex={-1}>
      <div class="compact">
        <section class="hero" id="identity" aria-labelledby="home-name">
          <div class="wrap hero-grid">
            <div class="hero-copy">
              <div class="identity">
                <h1 id="home-name">赵鹏博</h1>
                <p class="role">
                  公民秩序主义发起人<span aria-hidden="true">｜</span>
                  <span>中国政治经济观察</span>
                </p>
              </div>
              <div class="hero-route">
                <p class="hero-kicker">政治路线</p>
                <p
                  class="hero-route-line"
                  aria-label="经济赎买、不革命、不清算"
                >
                  <span>经济赎买</span>
                  <span aria-hidden="true">·</span>
                  <span>不革命</span>
                  <span aria-hidden="true">·</span>
                  <span>不清算</span>
                </p>
                <p class="hero-goal">保留国家，改变政治。</p>
                <p class="hero-goal-note">和平政治转轨</p>
              </div>
              <div class="hero-actions">
                <a class="button" href="/civic-orderism/">
                  阅读政治路线
                </a>
                <a class="outline" href="/civic-orderism/economic-redemption/">
                  经济赎买
                </a>
              </div>
            </div>
            <figure class="hero-portrait">
              <picture>
                <source
                  type="image/avif"
                  media={portrait.mobile.media}
                  srcset={portrait.mobile.avifSrcset}
                  sizes={portrait.mobile.sizes}
                  width="590"
                  height="674"
                />
                <source
                  media={portrait.mobile.media}
                  srcset={portrait.mobile.srcset}
                  sizes={portrait.mobile.sizes}
                  width="590"
                  height="674"
                />
                <source
                  type="image/avif"
                  media={portrait.desktop.media}
                  srcset={portrait.desktop.avifSrcset}
                  sizes={portrait.desktop.sizes}
                  width="464"
                  height="580"
                />
                <img
                  src={portrait.desktop.src}
                  srcset={portrait.desktop.srcset}
                  sizes={portrait.desktop.sizes}
                  alt="赵鹏博身着深色条纹西装，站在红枫树下"
                  width="464"
                  height="580"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
            </figure>
          </div>
        </section>
        <section class="board-preparation-band" aria-labelledby="home-board-preparation">
          <div class="wrap board-preparation-layout">
            <div>
              <p class="board-preparation-label">当前组织工作</p>
              <h2 id="home-board-preparation">招募首批核心成员</h2>
              <p class="board-preparation-lead">面向全球华人公开招募首批核心成员，共同筹建组织。</p>
              <p class="board-preparation-status">先共同工作、相互了解，再从核心成员中选拔董事，依法成立首届董事会。</p>
              <a class="board-preparation-link" href="/preparation">
                了解筹建与招募 <span aria-hidden="true">→</span>
              </a>
            </div>
            <div class="board-brief-card">
              <img
                src="/static/files/civic-orderism-founding-board-brief-2026-cover.webp"
                width="297"
                height="420"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <div>
                <p class="board-brief-code">CO—2026—002</p>
                <h3>组织筹建与招募说明</h3>
                <p class="board-brief-meta">V2.0 · PDF · 10 页</p>
                <a
                  class="board-brief-button"
                  href="/files/civic-orderism-founding-board-brief-2026.pdf"
                  target="_blank"
                  rel="noopener"
                >
                  阅读说明（PDF）
                </a>
              </div>
            </div>
          </div>
        </section>
        <section
          class="route band political-route"
          id="political-route"
          aria-labelledby="home-route"
        >
          <div class="wrap">
            <h2 id="home-route">政治路线</h2>
            <div class="route-list">
              <article class="route-item">
                <p class="route-item__label">政治目标</p>
                <h3>和平政治转轨</h3>
                <p class="route-item__body">
                  以非暴力方式完成中国政治转轨，改变政治制度。
                </p>
              </article>
              <article class="route-item">
                <p class="route-item__label">核心机制</p>
                <h3>经济赎买</h3>
                <p class="route-item__body">
                  通过制度化利益安排，为和平权力交接创造条件。
                </p>
              </article>
              <article class="route-item">
                <p class="route-item__label">基本原则</p>
                <h3>不革命、不清算</h3>
                <p class="route-item__body">
                  不以暴力革命或集体政治报复作为制度重建的起点。
                </p>
              </article>
              <article class="route-item">
                <p class="route-item__label">根本底线</p>
                <h3>国家连续运行</h3>
                <p class="route-item__body">
                  保障行政体系、公共服务与社会秩序的连续性。
                </p>
              </article>
            </div>
            <a class="link route-more" href="/civic-orderism/">
              阅读完整政治路线
            </a>
          </div>
        </section>
        <section
          class="research band"
          id="research"
          aria-labelledby="home-research"
        >
          <div class="wrap">
            <div class="section-heading">
              <h2 id="home-research">中国政治经济观察</h2>
              <a class="link" href="/china/">
                浏览全部观察
              </a>
            </div>
            <div class="editorial">
              {lead ? (
                <article class="lead">
                  <a
                    class="article-link"
                    href={href(lead.slug!)}
                    data-slug={lead.slug}
                  >
                    {cover?.src ? (
                      <img
                        src={cover.src}
                        alt={cover.alt ?? ""}
                        width="1600"
                        height="842"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                    <div class="article-meta">
                      <span>重点阅读</span>
                      <time datetime={String(lead.frontmatter?.date ?? "")}>
                        {date(lead.frontmatter?.date)}
                      </time>
                    </div>
                    <h3>{lead.frontmatter?.title}</h3>
                    <p>
                      {String(
                        lead.frontmatter?.summary ??
                          lead.frontmatter?.description ??
                          "",
                      )}
                    </p>
                    <span class="read">阅读全文</span>
                  </a>
                </article>
              ) : (
                <p>研究文章正在整理。</p>
              )}
              <div class="latest">
                <h3 class="column-label">近期研究</h3>
                {secondary.map((p) => (
                  <article key={p.slug}>
                    <a
                      class="article-link"
                      href={href(p.slug!)}
                      data-slug={p.slug}
                    >
                      <time datetime={String(p.frontmatter?.date ?? "")}>
                        {date(p.frontmatter?.date)}
                      </time>
                      <h3>{p.frontmatter?.title}</h3>
                      <p>
                        {String(
                          p.frontmatter?.summary ??
                            p.frontmatter?.description ??
                            "",
                        )}
                      </p>
                    </a>
                  </article>
                ))}
              </div>
              <aside class="topics" aria-label="研究专题">
                <h3 class="column-label">研究专题</h3>
                <a href="/topics/bureaucratic-system">
                  <h4>官僚体系</h4>
                  <p>信息、激励与责任</p>
                </a>
                <a href="/topics/xi-era">
                  <h4>安全与治理</h4>
                  <p>组织回应与治理边界</p>
                </a>
                <a href="/china/">
                  <h4>理解今天的中共</h4>
                  <p>现实与结构的总体解释</p>
                </a>
              </aside>
            </div>
          </div>
        </section>
        <section
          class="future band"
          id="future-china"
          aria-labelledby="home-future"
        >
          <div class="wrap">
            <div class="section-heading">
              <h2 id="home-future">未来中国</h2>
              <a class="link" href="/future-china/">
                进入未来中国
              </a>
            </div>
            <p class="future-intro">
              从人的发展出发，探索中国未来的经济、AI、教育与社会生活——通过技术进步、制度改善和市场创新，让更多普通人拥有选择生活与创造财富的能力。
            </p>
            <a
              class="article-link future-lead"
              href="/future-china/china-economic-future"
              data-slug="future-china/china-economic-future"
            >
              <img
                class="future-lead__img"
                src="/static/assets/v6/editorial/editorial-economic-future-horizon.webp"
                alt="左侧是层叠的灰色混凝土块与裸露钢筋，右侧立着一个巨大的圆形拱环；拱环内飘着几块半透明面板，面板上依次是游戏手柄、场记板、写有 AI 的芯片和书本图标；一个人背着背包从左向右走向圆环，远处是淡色山峦与城市天际线。"
                width="1600"
                height="640"
                loading="lazy"
                decoding="async"
              />
              <div class="article-meta">
                <span>栏目首篇基础文章</span>
                <time datetime="2026-11-18">2026-11-18</time>
              </div>
              <h3>中国经济的未来在哪里？</h3>
              <p>从钢筋水泥到14亿人的创造力：一条以人为中心的经济发展道路。</p>
              <span class="read">阅读全文</span>
            </a>
            <div
              class="theory-org-grid future-grid--pair"
              aria-label="未来中国研究方向"
            >
              <a class="theory-org-entry" href="/tags/经济与发展">
                <h3>经济与发展</h3>
                <p>增长、AI与个人创业</p>
              </a>
              <a class="theory-org-entry" href="/tags/社会与文化">
                <h3>社会与文化</h3>
                <p>选择、兴趣与文化产品</p>
              </a>
            </div>
          </div>
        </section>
        <section
          class="theory-org band"
          id="theory-organization"
          aria-labelledby="home-theory-org"
        >
          <div class="wrap">
            <div class="section-heading">
              <h2 id="home-theory-org">理论与组织</h2>
            </div>
            <div class="theory-org-grid">
              <a
                class="theory-org-entry"
                href="/civic-orderism/civic-orderism-overview"
              >
                <h3>公民秩序主义</h3>
                <p>理论总论</p>
              </a>
              <a class="theory-org-entry" href="/theory/">
                <h3>理论与制度</h3>
                <p>研究框架</p>
              </a>
              <a class="theory-org-entry" href="/preparation">
                <h3>组织建设</h3>
                <p>首批核心成员招募</p>
              </a>
              <a class="theory-org-entry" href="/about/initiator">
                <h3>关于发起人</h3>
                <p>公开说明</p>
              </a>
            </div>
            <p class="org-status">
              公民秩序主义现处于组织筹建阶段，北美非营利法人尚未注册，首届董事会尚未成立，现阶段不以政党身份运行。
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
OfficialHome.css = style;
export default (() => OfficialHome) satisfies QuartzComponentConstructor;
