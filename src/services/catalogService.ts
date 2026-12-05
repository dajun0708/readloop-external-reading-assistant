import type {
  ArticleCatalog,
  CatalogArticleContent,
  CatalogArticleSummary,
} from "../domain/catalog";
import type { Article } from "../domain/types";

const CATALOG_PATH = "/content/articles/index.json";

let catalogPromise: Promise<ArticleCatalog> | null = null;
const articlePromises = new Map<string, Promise<CatalogArticleContent>>();

function assertCatalog(value: unknown): ArticleCatalog {
  if (
    typeof value !== "object" ||
    value === null ||
    !("articles" in value) ||
    !Array.isArray(value.articles) ||
    !("categories" in value) ||
    !Array.isArray(value.categories)
  ) {
    throw new Error("文章目录格式无效");
  }

  return value as ArticleCatalog;
}

function assertArticle(value: unknown): CatalogArticleContent {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !("body" in value) ||
    typeof value.body !== "string" ||
    !value.body.trim()
  ) {
    throw new Error("文章正文格式无效");
  }

  return value as CatalogArticleContent;
}

async function fetchJson(
  path: string,
  fetchImpl: typeof fetch,
): Promise<unknown> {
  const response = await fetchImpl(path, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`文章加载失败（HTTP ${response.status}）`);
  }

  return response.json() as Promise<unknown>;
}

export function loadArticleCatalog(
  fetchImpl: typeof fetch = fetch,
  forceRefresh = false,
): Promise<ArticleCatalog> {
  if (forceRefresh) {
    catalogPromise = null;
  }

  catalogPromise ??= fetchJson(CATALOG_PATH, fetchImpl).then(assertCatalog);
  return catalogPromise;
}

export function loadCatalogArticle(
  summary: CatalogArticleSummary,
  fetchImpl: typeof fetch = fetch,
): Promise<CatalogArticleContent> {
  let request = articlePromises.get(summary.contentPath);
  if (!request) {
    request = fetchJson(summary.contentPath, fetchImpl).then(assertArticle);
    articlePromises.set(summary.contentPath, request);
    request.catch(() => {
      articlePromises.delete(summary.contentPath);
    });
  }

  return request;
}

export function catalogArticleToArticle(
  content: CatalogArticleContent,
  now = new Date(),
): Article {
  return {
    id: content.id,
    title: content.title,
    source: content.source,
    sourceUrl: content.sourceUrl,
    licenseNote: content.licenseNote,
    body: content.body,
    category: content.category,
    keywords: content.keywords,
    createdAt: now.toISOString(),
    lastReadAt: null,
    readingProgress: 0,
  };
}

export function localDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function stableHash(value: string): number {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function selectDailyRecommendations(
  articles: CatalogArticleSummary[],
  preferredKeywords: string[],
  now: Date,
  readArticleIds: string[],
  count = 3,
): CatalogArticleSummary[] {
  const interests = new Set(preferredKeywords);
  const readIds = new Set(readArticleIds);
  const dateKey = localDateKey(now);

  return [...articles]
    .map((article) => {
      const keywordScore = article.keywords.filter((keyword) =>
        interests.has(keyword),
      ).length;
      const interestScore = keywordScore * 1_000;
      const unreadScore = readIds.has(article.id) ? 0 : 200;
      const dailyTieBreak =
        stableHash(`${dateKey}:${article.id}`) % 200;

      return {
        article,
        score: interestScore + unreadScore + dailyTieBreak,
      };
    })
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.article.title.localeCompare(right.article.title),
    )
    .slice(0, count)
    .map(({ article }) => article);
}

export function popularCatalogKeywords(
  catalog: ArticleCatalog,
  limit = 14,
): string[] {
  const categoryLabels = new Set(
    catalog.categories.map((category) => category.label),
  );
  const counts = new Map<string, number>();

  for (const article of catalog.articles) {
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
    .slice(0, limit)
    .map(([keyword]) => keyword);
}
