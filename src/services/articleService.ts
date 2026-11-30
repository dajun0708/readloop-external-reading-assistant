import type { Article } from "../domain/types";

export interface ArticleInput {
  title: string;
  source: string;
  sourceUrl: string;
  licenseNote: string;
  body: string;
}

export interface ArticleInputErrors {
  title?: string;
  body?: string;
}

export interface ArticleInputValidation {
  valid: boolean;
  errors: ArticleInputErrors;
}

interface BuildArticleOptions {
  idFactory?: () => string;
  now?: () => Date;
}

export function normalizeArticleText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function comparisonKey(value: string): string {
  return normalizeArticleText(value).toLocaleLowerCase().replace(/\s+/g, " ");
}

export function validateArticleInput(
  input: ArticleInput,
): ArticleInputValidation {
  const errors: ArticleInputErrors = {};

  if (!input.title.trim()) {
    errors.title = "请填写文章标题。";
  }

  if (!input.body.trim()) {
    errors.body = "请粘贴或上传文章正文。";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function estimateReadingMinutes(body: string): number {
  const wordCount = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.floor(wordCount / 200));
}

export function findDuplicateArticle(
  input: ArticleInput,
  articles: Article[],
): Article | undefined {
  const titleKey = comparisonKey(input.title);
  const bodyKey = comparisonKey(input.body);

  return articles.find(
    (article) =>
      comparisonKey(article.title) === titleKey &&
      comparisonKey(article.body) === bodyKey,
  );
}

export function buildArticle(
  input: ArticleInput,
  options: BuildArticleOptions = {},
): Article {
  const validation = validateArticleInput(input);
  if (!validation.valid) {
    throw new Error(Object.values(validation.errors).join(" "));
  }

  const idFactory = options.idFactory ?? (() => crypto.randomUUID());
  const now = options.now ?? (() => new Date());
  const sourceUrl = input.sourceUrl.trim();

  return {
    id: idFactory(),
    title: input.title.trim(),
    source: input.source.trim() || "未注明来源",
    sourceUrl: sourceUrl || undefined,
    licenseNote: input.licenseNote.trim() || "未注明许可信息",
    body: normalizeArticleText(input.body),
    createdAt: now().toISOString(),
    lastReadAt: null,
    readingProgress: 0,
  };
}

export function articleToInput(article: Article): ArticleInput {
  return {
    title: article.title,
    source: article.source,
    sourceUrl: article.sourceUrl ?? "",
    licenseNote: article.licenseNote,
    body: article.body,
  };
}
