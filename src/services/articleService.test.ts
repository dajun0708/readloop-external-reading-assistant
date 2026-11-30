import { describe, expect, it } from "vitest";
import type { Article } from "../domain/types";
import {
  buildArticle,
  estimateReadingMinutes,
  findDuplicateArticle,
  normalizeArticleText,
  validateArticleInput,
} from "./articleService";

const existingArticle: Article = {
  id: "article-1",
  title: "Learning With Attention",
  source: "ReadLoop",
  licenseNote: "Original text",
  body: "Attention grows when practice has a clear target.",
  createdAt: "2026-11-30T00:00:00.000Z",
  lastReadAt: null,
  readingProgress: 0,
};

describe("articleService", () => {
  it("rejects an empty title or body", () => {
    const result = validateArticleInput({
      title: "   ",
      source: "",
      sourceUrl: "",
      licenseNote: "",
      body: "\n",
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toMatchObject({
      title: expect.any(String),
      body: expect.any(String),
    });
  });

  it("normalizes spacing and trims imported fields", () => {
    const article = buildArticle(
      {
        title: "  A clear title  ",
        source: "  ReadLoop  ",
        sourceUrl: "  https://example.com  ",
        licenseNote: "  Original  ",
        body: "  First   paragraph.\n\n\nSecond paragraph.  ",
      },
      {
        idFactory: () => "article-new",
        now: () => new Date("2026-11-30T08:00:00.000Z"),
      },
    );

    expect(article).toMatchObject({
      id: "article-new",
      title: "A clear title",
      source: "ReadLoop",
      sourceUrl: "https://example.com",
      body: "First paragraph.\n\nSecond paragraph.",
      createdAt: "2026-11-30T08:00:00.000Z",
    });
  });

  it("detects duplicate articles after normalization", () => {
    const duplicate = findDuplicateArticle(
      {
        title: " learning with   attention ",
        source: "",
        sourceUrl: "",
        licenseNote: "",
        body: "Attention grows when practice has a clear target.",
      },
      [existingArticle],
    );

    expect(duplicate?.id).toBe(existingArticle.id);
  });

  it("estimates reading time from word count", () => {
    const words = Array.from({ length: 450 }, () => "word").join(" ");

    expect(estimateReadingMinutes(words)).toBe(2);
  });

  it("produces stable normalized text", () => {
    expect(normalizeArticleText("  One\n\n Two\t Three  ")).toBe(
      "One\n\nTwo Three",
    );
  });
});
