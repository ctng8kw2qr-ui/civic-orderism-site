import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import breadcrumbsStyle from "./styles/breadcrumbs.scss"
import { FullSlug, SimpleSlug, resolveRelative, simplifySlug } from "../util/path"
import { classNames } from "../util/lang"
import { trieFromAllFiles } from "../util/ctx"

type CrumbData = {
  displayName: string
  path: string
}

interface BreadcrumbOptions {
  /** Separator rendered between crumbs. */
  spacerSymbol: string

  /** Label for the first crumb. */
  rootName: string

  /** Use frontmatter titles when available. */
  resolveFrontmatterTitle: boolean

  /** Include the current page as the final, non-linked crumb. */
  showCurrentPage: boolean

  /**
   * Optional navigation labels keyed by simplified slug. Navigation labels
   * are clearer than long content titles for structural pages such as the
   * article archive.
   */
  labels: Record<string, string>
}

const defaultOptions: BreadcrumbOptions = {
  spacerSymbol: "❯",
  rootName: "Home",
  resolveFrontmatterTitle: true,
  showCurrentPage: true,
  labels: {},
}

function formatCrumb(displayName: string, baseSlug: FullSlug, currentSlug: SimpleSlug): CrumbData {
  return {
    displayName: displayName.replaceAll("-", " "),
    path: resolveRelative(baseSlug, currentSlug),
  }
}

export default ((opts?: Partial<BreadcrumbOptions>) => {
  const options: BreadcrumbOptions = { ...defaultOptions, ...opts }
  const Breadcrumbs: QuartzComponent = ({
    fileData,
    allFiles,
    displayClass,
    ctx,
  }: QuartzComponentProps) => {
    const trie = (ctx.trie ??= trieFromAllFiles(allFiles))
    const slugParts = fileData.slug!.split("/")
    const pathNodes = trie.ancestryChain(slugParts)

    if (!pathNodes) {
      return null
    }

    const crumbs: CrumbData[] = pathNodes.map((node, idx) => {
      const simplified = simplifySlug(node.slug)
      const labelKey = simplified.replace(/\/$/, "")
      const crumb = formatCrumb(
        options.labels[labelKey] ?? node.displayName,
        fileData.slug!,
        simplified,
      )
      if (idx === 0) {
        crumb.displayName = options.rootName
      }

      // For last node (current page), set empty path
      if (idx === pathNodes.length - 1) {
        crumb.path = ""
      }

      return crumb
    })

    if (!options.showCurrentPage) {
      crumbs.pop()
    }

    return (
      <nav class={classNames(displayClass, "breadcrumb-container")} aria-label="面包屑">
        {crumbs.map((crumb, index) => (
          <div class="breadcrumb-element">
            {crumb.path ? (
              <a href={crumb.path}>{crumb.displayName}</a>
            ) : (
              <span class="breadcrumb-current" aria-current="page">
                {crumb.displayName}
              </span>
            )}
            {index !== crumbs.length - 1 && <p>{` ${options.spacerSymbol} `}</p>}
          </div>
        ))}
      </nav>
    )
  }
  Breadcrumbs.css = breadcrumbsStyle

  return Breadcrumbs
}) satisfies QuartzComponentConstructor
