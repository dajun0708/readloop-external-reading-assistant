import { describe, expect, it } from "vitest";
import type { ArticleCatalog, CatalogArticleSummary } from "../domain/catalog";
import {
  catalogArticleToArticle,
  popularCatalogKeywords,
  selectDailyRecommendations,
} from "./catalogService";

function article(
  id: string,
  keywords: string[],
  categoryId = "science",
): CatalogArticleSummary {
  return {
    id,
    title: `Article ${id}`,
    source: "Open source",
    sourceUrl: `https://example.com/${id}`,
    licenseNote: "CC BY 4.0",
    excerpt: "A short excerpt.",
    category: "科普与自然",
    categoryId,
    keywords,
    difficulty: "中级",
    wordCount: 240,
    readingMinutes: 2,
    contentPath: `/content/articles/${categoryId}/${id}.json`,
  };
}

describe("catalogService", () => {
  const articles = [
    article("general", ["科学"]),
    article("ai", ["人工智能", "计算机"], "technology"),
    article("climate", ["气候", "环境"], "environment"),
    article("read", ["人工智能"]),
  ];

  it("returns a stable daily set for the same day", () => {
    const now = new Date("2026-12-05T02:00:00.000Z");
    const first = selectDailyRecommendations(articles, [], now, []);
    const second = selectDailyRecommendations(articles, [], now, []);

    expect(first.map((item) => item.id)).toEqual(
      second.map((item) => item.id),
    );
  });

  it("prioritizes preferred keywords and unread articles", () => {
    const recommendations = selectDailyRecommendations(
      articles,
      ["人工智能"],
      new Date("2026-12-05T02:00:00.000Z"),
      ["ai"],
      2,
    );

    expect(recommendations[0].id).toBe("read");
    expect(recommendations.every((item) =>
      item.keywords.includes("人工智能"),
    )).toBe(true);
  });

  it("returns popular user-facing keywords without category labels", () => {
    const catalog: ArticleCatalog = {
      version: 1,
      generatedAt: "2026-12-05T00:00:00.000Z",
      source: {
        name: "Source",
        url: "https://example.com",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      },
      categories: [
        {
          id: "science",
          label: "科普与自然",
          description: "Science",
        },
      ],
      articles,
    };

    const keywords = popularCatalogKeywords(catalog, 3);
    expect(keywords[0]).toBe("人工智能");
    expect(keywords).not.toContain("科普与自然");
  });

  it("converts catalog content into a saved article", () => {
    const summary = article("converted", ["科学"]);
    const saved = catalogArticleToArticle(
      {
        id: summary.id,
        title: summary.title,
        source: summary.source,
        sourceUrl: summary.sourceUrl,
        licenseNote: summary.licenseNote,
        body: "A complete article body.",
        category: summary.category,
        categoryId: summary.categoryId,
        keywords: summary.keywords,
        wordCount: summary.wordCount,
        readingMinutes: summary.readingMinutes,
      },
      new Date("2026-12-05T00:00:00.000Z"),
    );

    expect(saved.id).toBe("converted");
    expect(saved.category).toBe("科普与自然");
    expect(saved.keywords).toEqual(["科学"]);
    expect(saved.readingProgress).toBe(0);
  });
});
