export interface CatalogSource {
  name: string;
  url: string;
  license: string;
  licenseUrl: string;
}

export interface CatalogCategory {
  id: string;
  label: string;
  description: string;
}

export interface CatalogArticleSummary {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;
  licenseNote: string;
  excerpt: string;
  category: string;
  categoryId: string;
  keywords: string[];
  difficulty: "初级" | "中级" | "高级";
  wordCount: number;
  readingMinutes: number;
  contentPath: string;
}

export interface CatalogArticleContent {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;
  licenseNote: string;
  body: string;
  category: string;
  categoryId: string;
  keywords: string[];
  wordCount: number;
  readingMinutes: number;
}

export interface ArticleCatalog {
  version: number;
  generatedAt: string;
  source: CatalogSource;
  categories: CatalogCategory[];
  articles: CatalogArticleSummary[];
}
