import { ArrowRight, BookOpenText, Clock } from "@phosphor-icons/react";
import type { CatalogArticleSummary } from "../domain/catalog";

export function CatalogArticleCard({
  article,
  compact = false,
  featured = false,
  isOpening = false,
  progress = 0,
  onKeywordSelect,
  onOpen,
}: {
  article: CatalogArticleSummary;
  compact?: boolean;
  featured?: boolean;
  isOpening?: boolean;
  progress?: number;
  onKeywordSelect?: (keyword: string) => void;
  onOpen: () => void;
}) {
  return (
    <article
      className={[
        "catalog-article-card",
        featured ? "catalog-article-card--featured" : "",
        compact ? "catalog-article-card--compact" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="catalog-article-meta">
        <span className="catalog-article-category">{article.category}</span>
        <span>{article.difficulty}</span>
        <span>{article.source}</span>
      </div>

      <h3>{article.title}</h3>
      <p className="catalog-article-excerpt">{article.excerpt}</p>

      <div className="catalog-article-keywords" aria-label="文章关键词">
        {article.keywords.map((keyword) =>
          onKeywordSelect ? (
            <button
              key={keyword}
              onClick={() => onKeywordSelect(keyword)}
              type="button"
            >
              {keyword}
            </button>
          ) : (
            <span key={keyword}>{keyword}</span>
          ),
        )}
      </div>

      {progress > 0 && (
        <div
          aria-label={`阅读进度 ${Math.round(progress * 100)}%`}
          className="article-progress"
        >
          <span style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      )}

      <div className="catalog-article-footer">
        <span className="catalog-article-stats">
          <Clock aria-hidden="true" size={16} />
          {article.readingMinutes} 分钟
          {!compact && (
            <>
              <BookOpenText aria-hidden="true" size={16} />
              {article.wordCount} 词
            </>
          )}
        </span>
        <button
          aria-busy={isOpening}
          className={featured ? "button button--primary" : "button"}
          disabled={isOpening}
          onClick={onOpen}
          type="button"
        >
          {isOpening ? "正在打开…" : progress > 0 ? "继续阅读" : "开始阅读"}
          {!isOpening && <ArrowRight aria-hidden="true" size={16} />}
        </button>
      </div>
    </article>
  );
}
