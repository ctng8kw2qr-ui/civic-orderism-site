import type { QuartzComponentConstructor } from "./types";
import style from "./styles/preparationPage.scss";

const PDF_HREF = "/files/civic-orderism-founding-board-brief-2026.pdf";
const PDF_TITLE = "公民秩序主义 北美非营利法人及 首届董事会筹备说明";

function PreparationPage() {
  return (
    <main class="preparation-document" id="main-content">
      <header class="preparation-document__head">
        <h1 class="preparation-document__title">组织与文件</h1>
        <p class="preparation-document__subtitle">
          北美非营利法人及首届董事会筹备
        </p>
      </header>

      <section
        class="preparation-document__file"
        aria-labelledby="preparation-file-title"
      >
        <div class="preparation-document__file-top">
          <p class="preparation-document__file-label">
            OFFICIAL DOCUMENT <span aria-hidden="true">·</span> CO—2026—002
          </p>
          <p class="preparation-document__file-meta">2026 · PDF · 15 PAGES</p>
        </div>
        <h2
          class="preparation-document__file-title"
          id="preparation-file-title"
        >
          <a href={PDF_HREF} target="_blank" rel="noopener">
            {PDF_TITLE}
          </a>
        </h2>
        <div class="preparation-document__actions">
          <a
            class="preparation-document__button preparation-document__button--primary"
            href={PDF_HREF}
            target="_blank"
            rel="noopener"
          >
            阅读 PDF
          </a>
          <a
            class="preparation-document__button preparation-document__button--secondary"
            href={PDF_HREF}
            download="civic-orderism-founding-board-brief-2026.pdf"
          >
            下载 PDF
          </a>
        </div>
      </section>

      <p class="preparation-document__legal">
        当前仅处于北美非营利法人与首届董事会前期筹备阶段，法人尚未依法成立，具体注册法域和首届董事会均尚未确定。
      </p>

      <p class="preparation-document__contact">
        联系：<a href="mailto:civicorderism@gmail.com">civicorderism@gmail.com</a>
        <span aria-hidden="true"> · </span>
        备用：<a href="mailto:citizenorder@proton.me">citizenorder@proton.me</a>
      </p>
    </main>
  );
}

PreparationPage.css = style;
export default (() => PreparationPage) satisfies QuartzComponentConstructor;
