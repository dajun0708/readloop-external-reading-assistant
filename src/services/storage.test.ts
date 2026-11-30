import { beforeEach, describe, expect, it } from "vitest";
import type { AppState, Article, WordEntry } from "../domain/types";
import {
  STORAGE_KEY,
  clearState,
  createInitialState,
  loadState,
  saveState,
} from "./storage";

const article: Article = {
  id: "article-1",
  title: "A considered life",
  source: "ReadLoop Sample",
  licenseNote: "Original sample text for ReadLoop.",
  body: "Deliberate practice turns effort into understanding.",
  createdAt: "2026-11-30T00:00:00.000Z",
  lastReadAt: null,
  readingProgress: 0.25,
};

const word: WordEntry = {
  id: "word-1",
  term: "deliberate",
  normalizedTerm: "deliberate",
  phonetic: "/dɪˈlɪbərət/",
  meaning: "深思熟虑的；有意的",
  contextSentence: "Deliberate practice turns effort into understanding.",
  articleId: "article-1",
  articleTitle: "A considered life",
  mastery: "fuzzy",
  createdAt: "2026-11-30T00:00:00.000Z",
  dueAt: "2026-12-03T00:00:00.000Z",
  reviewedAt: null,
  reviewCount: 0,
};

describe("storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns a safe initial state when storage is empty", () => {
    expect(loadState()).toEqual(createInitialState());
  });

  it("round-trips articles, vocabulary, records, and settings", () => {
    const state: AppState = {
      ...createInitialState(),
      articles: [article],
      words: [word],
      lastActiveArticleId: article.id,
      records: [
        {
          date: "2026-11-30",
          readArticleIds: [article.id],
          reviewedWordCount: 2,
          studiedMinutes: 12,
        },
      ],
      settings: {
        ...createInitialState().settings,
        fontSize: 22,
        lineHeight: 2,
        theme: "warm",
      },
    };

    saveState(state);

    expect(loadState()).toEqual(state);
  });

  it("recovers safely from malformed JSON", () => {
    localStorage.setItem(STORAGE_KEY, "{not-json");

    expect(loadState()).toEqual(createInitialState());
  });

  it("drops invalid entries while preserving valid data", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createInitialState(),
        articles: [article, { title: "missing required fields" }],
        words: [{ ...word, mastery: "forgotten" }],
      }),
    );

    const state = loadState();

    expect(state.articles).toEqual([article]);
    expect(state.words).toEqual([]);
  });

  it("clears persisted data", () => {
    saveState({
      ...createInitialState(),
      articles: [article],
    });

    clearState();

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
