import { useState } from "react";
import { ImportDialog } from "../components/ImportDialog";
import { sampleArticles } from "../data/sampleArticles";
import type { Article } from "../domain/types";
import { navigate } from "../hooks/useHashRoute";
import {
  estimateReadingMinutes,
  type ArticleInput,
} from "../services/articleService";
import { assessArticleDifficulty } from "../services/difficultyService";
import { useAppState } from "../state/useAppState";

function ArticleCard({
  article,
  isSample,
  onOpen,
}: {
  article: Article;
  isSample?: boolean;
  onOpen: () => void;
}) {
  const progress = Math.round(article.readingProgress * 100);
  const difficulty = assessArticleDifficulty(article.body);

  return (
    <article className="article-card">
      <div className="article-card-top">
        <span className="article-source">{article.source}</span>
        <div className="article-badges">
          <span className="difficulty-label">{difficulty.label}</span>
          {isSample && <span className="sample-label">示例</span>}
        </div>
      </div>
      <h2>{article.title}</h2>
      <p className="article-excerpt">
        {article.body.length > 150
          ? `${article.body.slice(0, 150).trim()}…`
          : article.body}
      </p>
      <div className="article-progress" aria-label={`阅读进度 ${progress}%`}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="article-card-footer">
        <span>
          {progress > 0 ? `${progress}%` : "未开始"} · 约{" "}
          {estimateReadingMinutes(article.body)} 分钟
        </span>
        <button className="text-button" onClick={onOpen} type="button">
          {progress > 0 ? "继续阅读" : "开始阅读"} →
        </button>
      </div>
    </article>
  );
}

export function LibraryPage() {
  const { state, addArticle, addSampleArticle, openArticle } = useAppState();
  const [isImporting, setIsImporting] = useState(false);

  const openSavedArticle = (articleId: string) => {
    openArticle(articleId);
    navigate(`reader/${articleId}`);
  };

  const openSample = (article: Article) => {
    const result = addSampleArticle(article);
    openSavedArticle(result.article.id);
  };

  const importArticle = (input: ArticleInput): string | null => {
    const result = addArticle(input);
    if (result.status === "duplicate") {
      return "文章库中已有标题和正文相同的文章，请直接打开已有文章。";
    }

    setIsImporting(false);
    openSavedArticle(result.article.id);
    return null;
  };

  return (
    <main className="library-page app-main">
      <header className="page-heading">
        <div>
          <p className="eyebrow">READING LIBRARY</p>
          <h1>文章库</h1>
          <p>从一篇真实文章开始，把注意力放在理解而不是完成任务。</p>
        </div>
        <button
          className="button button--primary"
          onClick={() => setIsImporting(true)}
        >
          ＋ 导入文章
        </button>
      </header>

      <section aria-labelledby="saved-title" className="library-section">
        <div className="section-heading">
          <h2 id="saved-title">我的文章</h2>
          <span>{state.articles.length} 篇</span>
        </div>
        {state.articles.length > 0 ? (
          <div className="article-grid">
            {state.articles.map((article) => (
              <ArticleCard
                article={article}
                key={article.id}
                onOpen={() => openSavedArticle(article.id)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <h3>还没有导入文章</h3>
            <p>可以从下方选择示例，也可以直接粘贴或上传自己的文章。</p>
            <button
              className="button button--primary"
              onClick={() => setIsImporting(true)}
            >
              导入第一篇文章
            </button>
          </div>
        )}
      </section>

      <section aria-labelledby="samples-title" className="library-section">
        <div className="section-heading">
          <h2 id="samples-title">内置示例</h2>
          <span>原创学习材料</span>
        </div>
        <div className="article-grid">
          {sampleArticles.map((article) => (
            <ArticleCard
              article={article}
              isSample
              key={article.id}
              onOpen={() => openSample(article)}
            />
          ))}
        </div>
      </section>

      {isImporting && (
        <ImportDialog
          onClose={() => setIsImporting(false)}
          onSubmit={importArticle}
        />
      )}
    </main>
  );
}
