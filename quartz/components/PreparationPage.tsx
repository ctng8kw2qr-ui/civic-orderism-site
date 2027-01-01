import type { QuartzComponentConstructor } from "./types";
import style from "./styles/preparationPage.scss";

const PDF_HREF = "/files/civic-orderism-founding-board-brief-2026.pdf";
const PDF_TITLE = "组织筹建及首批核心成员招募说明";

function PreparationPage() {
  return (
    <main class="preparation-document" id="main-content">
      <header class="preparation-document__head">
        <h1 class="preparation-document__title">组织与文件</h1>
        <p class="preparation-document__subtitle">
          公民秩序主义面向全球华人公开招募首批核心成员，共同筹建组织。
        </p>
        <p class="preparation-document__subtitle">
          首批核心成员将共同确定组织架构，凝聚政治共识，推进北美非营利法人设立，明确分工与责任。
        </p>
        <p class="preparation-document__subtitle">
          经过一段时间的共同工作、相互了解和实际考察，再从核心成员中选拔董事，依法成立首届董事会。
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
          <p class="preparation-document__file-meta">2027 · V2.0 · PDF · 10 页</p>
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
            download="civic-orderism-core-members-2027-v2.0.pdf"
          >
            下载 PDF
          </a>
        </div>
      </section>

      <p class="preparation-document__legal">
        北美非营利法人尚未注册，具体注册法域尚未确定，首届董事会尚未成立。参与筹建不自动取得董事资格。
      </p>

      <p class="preparation-document__contact">
        初次来信请简要介绍参与意愿、个人经历、专业特长及希望承担的工作，无须提交身份证明材料。
      </p>
      <p class="preparation-document__contact">
        <span>正式招募邮箱：<a href="mailto:civicorderism@gmail.com">civicorderism@gmail.com</a></span>
        <span aria-hidden="true"> · </span>
        <span>备用邮箱：<a href="mailto:citizenorder@proton.me">citizenorder@proton.me</a></span>
      </p>
    </main>
  );
}

PreparationPage.css = style;
export default (() => PreparationPage) satisfies QuartzComponentConstructor;
