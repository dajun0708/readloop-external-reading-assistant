import "./styles/app.css";

const loopSteps = ["导入原文", "语境阅读", "沉淀生词", "到期复习"];

export function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="ReadLoop 首页">
          <span className="brand-mark" aria-hidden="true">
            R
          </span>
          <span>ReadLoop</span>
        </a>
        <span className="phase-badge">正在构建</span>
      </header>

      <main>
        <section className="intro" aria-labelledby="intro-title">
          <p className="eyebrow">READ · NOTICE · REMEMBER</p>
          <h1 id="intro-title">
            让每一次阅读，
            <br />
            都成为下一次复习。
          </h1>
          <p className="intro-copy">
            ReadLoop
            把真实外刊阅读、语境查词和间隔复习连接起来，帮助你从“读了很多”走向“真正记住”。
          </p>

          <ol className="loop-list" aria-label="学习闭环">
            {loopSteps.map((step, index) => (
              <li key={step}>
                <span className="step-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="status-card" role="status">
            <span className="status-dot" aria-hidden="true" />
            <div>
              <strong>基础工程已经就绪</strong>
              <p>文章库、阅读器和复习流程将在接下来的版本中逐步开放。</p>
            </div>
          </div>
        </section>

        <aside className="preview" aria-label="产品预览">
          <div className="preview-top">
            <span>今日学习</span>
            <span>第 1 天</span>
          </div>
          <div className="preview-article">
            <p className="preview-label">继续阅读</p>
            <h2>The quiet power of deliberate practice</h2>
            <div className="progress-track" aria-label="阅读进度 42%">
              <span style={{ width: "42%" }} />
            </div>
            <p className="preview-meta">42% · 约 5 分钟</p>
          </div>
          <div className="preview-review">
            <span>今日待复习</span>
            <strong>12</strong>
            <span>个单词</span>
          </div>
        </aside>
      </main>

      <footer>
        <span>ReadLoop · 本地优先</span>
        <span>数据保存在你的设备中</span>
      </footer>
    </div>
  );
}
