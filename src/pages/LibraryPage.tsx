import { useMemo, useState } from "react";
import { CatalogArticleCard } from "../components/CatalogArticleCard";
import { ImportDialog } from "../components/ImportDialog";
import { sampleArticles } from "../data/sampleArticles";
import type { CatalogArticleSummary } from "../domain/catalog";
import type { Article } from "../domain/types";
import { useArticleCatalog } from "../hooks/useArticleCatalog";
import { navigate } from "../hooks/useHashRoute";
import {
  estimateReadingMinutes,
  type ArticleInput,
} from "../services/articleService";
import {
  catalogArticleToArticle,
  loadCatalogArticle,
} from "../services/catalogService";
import { assessArticleDifficulty } from "../services/difficultyService";
import { useAppState } from "../state/useAppState";

const PAGE_SIZE = 24;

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
          {article.category && (
            <span className="category-label">{article.category}</span>
          )}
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
      {article.keywords && article.keywords.length > 0 && (
        <div className="catalog-article-keywords">
          {article.keywords.slice(0, 3).map((keyword) => (
            <span key={keyword}>{keyword}</span>
          ))}
        </div>
      )}
      <div className="article-progress" aria-label={`阅读进度 ${progress}%`}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="article-card-footer">
        <span>
          {progress > 0 ? `${progress}%` : "未开始"} · 约{" "}
          {estimateReadingMinutes(article.body)} 分钟
        </span>
        <button className="text-button" onClick={onOpen} type="button">
          {progress > 0 ? "继续阅读" : "开始阅读"}
        </button>
      </div>
    </article>
  );
}

export function LibraryPage() {
  const {
    state,
    addArticle,
    addBundledArticle,
    addSampleArticle,
    openArticle,
  } = useAppState();
  const {
    catalog,
    error: catalogError,
    retry: retryCatalog,
    status: catalogStatus,
  } = useArticleCatalog();
  const [isImporting, setIsImporting] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedKeyword, setSelectedKeyword] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openingArticleId, setOpeningArticleId] = useState<string | null>(null);
  const [articleError, setArticleError] = useState("");

  const savedArticlesById = useMemo(
    () => new Map(state.articles.map((article) => [article.id, article])),
    [state.articles],
  );

  const availableKeywords = useMemo(() => {
    if (!catalog) {
      return [];
    }

    const categoryLabels = new Set(
      catalog.categories.map((category) => category.label),
    );
    const counts = new Map<string, number>();
    for (const article of catalog.articles) {
      if (
        selectedCategory !== "all" &&
        article.categoryId !== selectedCategory
      ) {
        continue;
      }
      for (const keyword of article.keywords) {
        if (!categoryLabels.has(keyword)) {
          counts.set(keyword, (counts.get(keyword) ?? 0) + 1);
        }
      }
    }

    return [...counts.entries()]
      .sort(
        ([leftKeyword, leftCount], [rightKeyword, rightCount]) =>
          rightCount - leftCount ||
          leftKeyword.localeCompare(rightKeyword, "zh-CN"),
      )
      .slice(0, 16)
      .map(([keyword]) => keyword);
  }, [catalog, selectedCategory]);

  const filteredCatalog = useMemo(() => {
    if (!catalog) {
      return [];
    }

    const normalizedQuery = query.trim().toLocaleLowerCase();
    return catalog.articles.filter((article) => {
      if (
        selectedCategory !== "all" &&
        article.categoryId !== selectedCategory
      ) {
        return false;
      }
      if (
        selectedKeyword &&
        !article.keywords.includes(selectedKeyword)
      ) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }

      return [
        article.title,
        article.excerpt,
        article.category,
        ...article.keywords,
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(normalizedQuery);
    });
  }, [catalog, query, selectedCategory, selectedKeyword]);

  const openSavedArticle = (articleId: string) => {
    openArticle(articleId);
    navigate(`reader/${articleId}`);
  };

  const openCatalog = async (summary: CatalogArticleSummary) => {
    setArticleError("");
    setOpeningArticleId(summary.id);
    try {
      const content = await loadCatalogArticle(summary);
      const result = addBundledArticle(catalogArticleToArticle(content));
      openSavedArticle(result.article.id);
    } catch (error) {
      setArticleError(
        error instanceof Error
          ? error.message
          : "文章打开失败，请稍后重试。",
      );
    } finally {
      setOpeningArticleId(null);
    }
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

  const chooseCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSelectedKeyword("");
    setVisibleCount(PAGE_SIZE);
  };

  const chooseKeyword = (keyword: string) => {
    setSelectedKeyword((current) => (current === keyword ? "" : keyword));
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <main className="library-page app-main">
      <header className="page-heading">
        <div>
          <h1>文章库</h1>
          <p>按话题发现每日内容，也可以继续导入自己的阅读材料。</p>
        </div>
        <button
          className="button button--primary"
          onClick={() => setIsImporting(true)}
        >
          ＋ 导入文章
        </button>
      </header>

      <section aria-labelledby="discover-title" className="library-section">
        <div className="section-heading">
          <h2 id="discover-title">探索文章</h2>
          <span>
            {catalogStatus === "ready"
              ? `${catalog?.articles.length ?? 0} 篇开放阅读`
              : "正在获取内容"}
          </span>
        </div>

        <div className="catalog-controls">
          <label className="search-field">
            <span className="sr-only">搜索文章</span>
            <input
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="搜索标题、关键词或分类"
              type="search"
              value={query}
            />
          </label>

          {catalog && (
            <div className="category-filter" aria-label="文章分类">
              <button
                aria-pressed={selectedCategory === "all"}
                className={selectedCategory === "all" ? "is-active" : ""}
                onClick={() => chooseCategory("all")}
                type="button"
              >
                全部
              </button>
              {catalog.categories.map((category) => (
                <button
                  aria-pressed={selectedCategory === category.id}
                  className={
                    selectedCategory === category.id ? "is-active" : ""
                  }
                  key={category.id}
                  onClick={() => chooseCategory(category.id)}
                  type="button"
                >
                  {category.label}
                </button>
              ))}
            </div>
          )}

          {availableKeywords.length > 0 && (
            <div className="keyword-filter" aria-label="文章关键词">
              {availableKeywords.map((keyword) => (
                <button
                  aria-pressed={selectedKeyword === keyword}
                  className={selectedKeyword === keyword ? "is-active" : ""}
                  key={keyword}
                  onClick={() => chooseKeyword(keyword)}
                  type="button"
                >
                  {keyword}
                </button>
              ))}
            </div>
          )}
        </div>

        {articleError && (
          <p className="form-error" role="alert">
            {articleError}
          </p>
        )}

        {catalogStatus === "loading" && (
          <div className="article-grid" aria-label="正在加载文章">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="catalog-skeleton" key={index} />
            ))}
          </div>
        )}

        {catalogStatus === "error" && (
          <div className="catalog-error" role="alert">
            <strong>文章目录暂时无法加载</strong>
            <p>{catalogError}</p>
            <button className="button" onClick={retryCatalog} type="button">
              重新加载
            </button>
          </div>
        )}

        {catalogStatus === "ready" && filteredCatalog.length > 0 && (
          <>
            <div className="article-grid">
              {filteredCatalog
                .slice(0, visibleCount)
                .map((article) => (
                  <CatalogArticleCard
                    article={article}
                    isOpening={openingArticleId === article.id}
                    key={article.id}
                    onKeywordSelect={chooseKeyword}
                    onOpen={() => openCatalog(article)}
                    progress={
                      savedArticlesById.get(article.id)?.readingProgress ?? 0
                    }
                  />
                ))}
            </div>
            {visibleCount < filteredCatalog.length && (
              <div className="catalog-load-more">
                <button
                  className="button"
                  onClick={() =>
                    setVisibleCount((current) => current + PAGE_SIZE)
                  }
                  type="button"
                >
                  加载更多文章
                </button>
                <span>
                  已显示{" "}
                  {Math.min(visibleCount, filteredCatalog.length)} /{" "}
                  {filteredCatalog.length}
                </span>
              </div>
            )}
          </>
        )}

        {catalogStatus === "ready" && filteredCatalog.length === 0 && (
          <div className="empty-panel catalog-empty">
            <h3>没有匹配的文章</h3>
            <p>尝试清空搜索，或切换到其他分类和关键词。</p>
            <button
              className="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
                setSelectedKeyword("");
              }}
              type="button"
            >
              清空筛选
            </button>
          </div>
        )}

        {catalog && (
          <p className="catalog-attribution">
            开放阅读内容来自{" "}
            <a href={catalog.source.url} rel="noreferrer" target="_blank">
              {catalog.source.name}
            </a>
            ，遵循{" "}
            <a
              href={catalog.source.licenseUrl}
              rel="noreferrer"
              target="_blank"
            >
              {catalog.source.license}
            </a>
            许可。文章经过篇幅筛选与学习用途改编。
          </p>
        )}
      </section>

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
            <h3>还没有打开或导入文章</h3>
            <p>从上方推荐中选择一篇，也可以导入自己的文章。</p>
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
