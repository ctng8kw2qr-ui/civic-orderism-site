import { PageLayout, SharedLayout } from "./quartz/cfg";
import * as Component from "./quartz/components";
import { QuartzComponentProps } from "./quartz/components/types";
import { isArticleSlug } from "./quartz/util/articlePage";
import {
  fullContentSectionSlugs,
  isArticleHubSlug,
  navLabelMap,
  normalizeSlug,
  sectionPageSlugs,
} from "./quartz/util/sectionPages";
import { isObservationChannel } from "./quartz/util/observationChannel";
import navigation from "./data/navigation.config.json";

/**
 * Structural pages read better with navigation labels than with their
 * long content titles. Only presentation is changed; every destination and
 * route stays untouched.
 */
const breadcrumbLabels: Record<string, string> = {
  ...navLabelMap(),
  articles: "文章",
  "articles/all": "全部文章",
  about: "关于赵鹏博",
  preparation: "组织与文件",
  institution: "制度机制",
  "institutional-architecture": "制度架构",
};

const isSectionPage = (page: QuartzComponentProps) =>
  sectionPageSlugs.has(
    normalizeSlug(page.fileData.slug ?? ""),
  );

const isPreparationPage = (page: QuartzComponentProps) =>
  normalizeSlug(page.fileData.slug ?? "") === "preparation";

const isIndexSectionPage = (page: QuartzComponentProps) =>
  isSectionPage(page) &&
  !fullContentSectionSlugs.has(normalizeSlug(page.fileData.slug ?? ""));

const isArticleArchive = (page: QuartzComponentProps) =>
  normalizeSlug(page.fileData.slug ?? "") === "articles/all";

const isArticleHub = (page: QuartzComponentProps) =>
  isArticleHubSlug(page.fileData.slug ?? "");

const isArticleContentPage = (page: QuartzComponentProps) => {
  return isArticleSlug(page.fileData.slug ?? "");
};

// All formal articles use the approved Institutional Article System.
// The Prototype opt-in (frontmatter.articleType) is now a formal Page Type
// rule: any article page routes into the same institutional shell.
const isInstitutionalArticle = (page: QuartzComponentProps) => {
  return isArticleContentPage(page);
};

const isNotInstitutionalArticle = (page: QuartzComponentProps) => {
  return !isInstitutionalArticle(page);
};

// Institutional template shows a TOC only when the article has a real
// section structure. Quartz's toc depth is normalized relative depth
// (H2 → 0, H3 → 1), so the threshold counts depth-0 entries.
//
// Phase 2: lowered 8 -> 5. Measured against the content set, the old
// threshold left 32 of 103 articles with no section navigation at all,
// including flagship pieces with 6-7 sections. Long-form readers need the
// section map; short pieces still get no TOC.
const institutionalArticleToc = (page: QuartzComponentProps) => {
  if (!isInstitutionalArticle(page)) return false;
  const toc = page.fileData.toc ?? [];
  return toc.filter((entry) => entry.depth === 0).length >= 5;
};

const articleToc = (page: QuartzComponentProps) => {
  if (isInstitutionalArticle(page)) return institutionalArticleToc(page);
  return isArticleContentPage(page);
};

const institutionalPageSlugs = new Set([
  "start-here",
  "preparation",
  "preparation/board",
  "participate",
  "about",
  "privacy",
]);

const shouldShowContentMeta = (page: QuartzComponentProps) => {
  const slug = (page.fileData.slug ?? "").replace(/\/index$/, "");
  const isTopicOrConceptPage =
    slug.startsWith("topics/") || slug.startsWith("concepts/");
  return (
    slug !== "index" &&
    slug !== "articles" &&
    slug !== "articles/all" &&
    !institutionalPageSlugs.has(slug) &&
    !landingPageSlugs.has(slug) &&
    !isTopicOrConceptPage
  );
};

// 栏目首页 / 二级分类页：统一显示面包屑 + 二级栏目入口。
// 只覆盖研究型栏目；关于、组织、索引类页面维持原有页面结构。


const landingPageSlugs = new Set([
  "about",
  "theory",
  "civic-orderism",
  "china",
  "china/analysis",
  "china/latest",
  "china/ccp-politics",
  "china/china-economy",
  "china/bureaucracy",
  "china-future",
  "china-stage",
  "future-china",
  "civic-orderism/economic-redemption",
  "civic-orderism/research",
  "institution",
  "institution-design",
  "topics",
  "concepts",
  "start-here",
  "preparation",
  "participate",
]);

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [Component.PrimaryNavigation()],
  afterBody: [
    Component.KnowledgeBrowser(),
    Component.ArticleSeriesNavigation(),
    Component.ArticleReadingFooter(),
    Component.ConditionalRender({
      component: Component.ArticleEndingCta(),
      condition: (page) =>
        isNotInstitutionalArticle(page) && !isPreparationPage(page),
    }),
    Component.ConditionalRender({
      component: Component.ManualModals(),
      condition: () => false,
    }),
    Component.ConditionalRender({
      component: Component.ArticleAttribution(),
      condition: (page) =>
        isArticleContentPage(page) && !isInstitutionalArticle(page),
    }),
    Component.Search(),
  ],
  footer: Component.Footer({
    brand: "CIVIC ORDERISM",
    nameZh: "公民秩序主义",
    tagline: "建设一条低阻力、低风险、能够和平承接中国未来的政治道路。",
    status: "北美非营利法人及首届董事会筹备中",
    statusDetails: [
      "北美非营利法人正在筹备",
      "首届董事会尚未依法产生",
      "法人尚未完成注册，具体法域尚未确定",
    ],
    navLinks: navigation.primary.map(({ label, href }) => ({ label, href })),
    contact: {
      email: "civicorderism@gmail.com",
      emailLabel: "civicorderism@gmail.com",
      secondaryEmail: "citizenorder@proton.me",
      secondaryEmailLabel: "citizenorder@proton.me",
      x: "https://x.com/CivicOrderism",
      xLabel: "@CivicOrderism",
      youtube: "https://www.youtube.com/@CivicOrderism",
      youtubeLabel: "Civic Orderism",
    },
    copyright: "© 2026 Civic Orderism",
    secondaryNavLinks: navigation.footerSecondary,
  }),
};

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    // Section pages use navigation-aware breadcrumbs; other pages use the
    // generic file breadcrumb.
    Component.ConditionalRender({
      component: Component.SectionBreadcrumbs(),
      condition: isSectionPage,
    }),
    Component.ConditionalRender({
      component: Component.Breadcrumbs({
        rootName: "首页",
        spacerSymbol: "/",
        labels: breadcrumbLabels,
      }),
      condition: (page) =>
        page.fileData.slug !== "index" &&
        !isInstitutionalArticle(page) &&
        !isSectionPage(page),
    }),
    // Same-level siblings only; primary roots rely on the child index below.
    Component.ConditionalRender({
      component: Component.PreparationPage(),
      condition: isPreparationPage,
    }),
    Component.ConditionalRender({
      component: Component.SectionSubnav(),
      condition: (page) => isSectionPage(page) && !isObservationChannel(page.fileData.slug ?? "") && normalizeSlug(page.fileData.slug ?? "") !== "china/analysis",
    }),
    Component.ConditionalRender({
      component: Component.SectionOverview(),
      condition: (page) => isIndexSectionPage(page) && !isObservationChannel(page.fileData.slug ?? ""),
    }),
    Component.ConditionalRender({
      component: Component.ObservationChannel(),
      condition: (page) => isObservationChannel(page.fileData.slug ?? ""),
    }),
    Component.ConditionalRender({
      component: Component.ArticleHub(),
      condition: isArticleHub,
    }),
    Component.ConditionalRender({
      component: Component.ArticleArchive(),
      condition: isArticleArchive,
    }),
    Component.ConditionalRender({
      component: Component.OfficialHome(),
      condition: (page) => page.fileData.slug === "index",
    }),
    Component.ConditionalRender({
      component: Component.ArticleInstitutionalHeader(),
      condition: isInstitutionalArticle,
    }),
    Component.ConditionalRender({
      component: Component.ArticleInstitutionalCoreJudgment(),
      condition: isInstitutionalArticle,
    }),
    Component.ConditionalRender({
      component: Component.ArticleFrameworkNotice(),
      condition: isInstitutionalArticle,
    }),
    Component.ConditionalRender({
      component: Component.ArticleHeader(),
      condition: (page) =>
        isArticleContentPage(page) && !isInstitutionalArticle(page),
    }),
    Component.ConditionalRender({
      component: Component.ContentMeta(),
      condition: (page) =>
        shouldShowContentMeta(page) && !isInstitutionalArticle(page),
    }),
    Component.ConditionalRender({
      component: Component.TagList(),
      condition: (page) =>
        isNotInstitutionalArticle(page) &&
        !isSectionPage(page) &&
        !isArticleArchive(page) &&
        !isArticleHub(page) &&
        !isPreparationPage(page),
    }),
    Component.ArticleSeriesNavigation(),
    Component.ConditionalRender({
      component: Component.ArticleCoreJudgmentCard(),
      condition: (page) =>
        isNotInstitutionalArticle(page) && !isPreparationPage(page),
    }),
    Component.ConditionalRender({
      component: Component.TableOfContents(),
      condition: articleToc,
    }),
  ],
  left: [],
  right: [
    Component.ConditionalRender({
      component: Component.DesktopOnly(Component.TableOfContents()),
      condition: (page) =>
        !isInstitutionalArticle(page) && isArticleContentPage(page),
    }),
  ],
};

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.SectionBreadcrumbs(),
      condition: isSectionPage,
    }),
    Component.ConditionalRender({
      component: Component.Breadcrumbs({
        rootName: "首页",
        spacerSymbol: "/",
        labels: breadcrumbLabels,
      }),
      condition: (page) =>
        page.fileData.slug !== "index" && !isSectionPage(page),
    }),
    Component.ConditionalRender({
      component: Component.PreparationPage(),
      condition: isPreparationPage,
    }),
    Component.ConditionalRender({
      component: Component.SectionSubnav(),
      condition: (page) => isSectionPage(page) && !isObservationChannel(page.fileData.slug ?? "") && normalizeSlug(page.fileData.slug ?? "") !== "china/analysis",
    }),
    Component.ConditionalRender({
      component: Component.SectionOverview(),
      condition: (page) => isIndexSectionPage(page) && !isObservationChannel(page.fileData.slug ?? ""),
    }),
    Component.ConditionalRender({
      component: Component.ObservationChannel(),
      condition: (page) => isObservationChannel(page.fileData.slug ?? ""),
    }),
    Component.ConditionalRender({
      component: Component.ArticleHub(),
      condition: isArticleHub,
    }),
    Component.ConditionalRender({
      component: Component.ContentMeta(),
      condition: shouldShowContentMeta,
    }),
  ],
  left: [],
  right: [],
};
