import { describe, expect, it } from "vitest";
import type { Article, WordEntry } from "../domain/types";
import {
  buildWordEntry,
  deleteWordEntry,
  filterVocabulary,
  findDictionaryEntry,
  lookupLexicon,
  normalizeWord,
  updateWordMastery,
  upsertWordEntry,
  wordFormCandidates,
} from "./vocabularyService";
import { demoLexicon } from "../data/demoLexicon";

const article: Article = {
  id: "article-1",
  title: "The practice of attention",
  source: "ReadLoop",
  licenseNote: "Original",
  body: "Deliberate practice requires attention.",
  createdAt: "2026-11-30T00:00:00.000Z",
  lastReadAt: null,
  readingProgress: 0.2,
};

const existingWord: WordEntry = {
  id: "word-1",
  term: "Deliberate",
  normalizedTerm: "deliberate",
  phonetic: "/dɪˈlɪbərət/",
  meaning: "有意的",
  contextSentence: "Deliberate practice requires attention.",
  articleId: article.id,
  articleTitle: article.title,
  mastery: "known",
  createdAt: "2026-11-30T00:00:00.000Z",
  dueAt: "2026-12-08T00:00:00.000Z",
  reviewedAt: "2026-12-01T00:00:00.000Z",
  reviewCount: 2,
};

describe("vocabularyService", () => {
  it("normalizes punctuation, case, and curly apostrophes", () => {
    expect(normalizeWord("  (“Attention,”)  ")).toBe("attention");
    expect(normalizeWord("Learner’s")).toBe("learner's");
  });

  it("looks up a demo word without case sensitivity", () => {
    expect(lookupLexicon("ATTENTION")).toBe(demoLexicon.attention);
  });

  it("creates a vocabulary entry with article context", () => {
    const word = buildWordEntry(
      {
        term: "attention",
        contextSentence: article.body,
        article,
      },
      {
        idFactory: () => "word-new",
        now: () => new Date("2026-11-30T08:00:00.000Z"),
      },
    );

    expect(word).toMatchObject({
      id: "word-new",
      term: "attention",
      normalizedTerm: "attention",
      articleId: article.id,
      mastery: "unknown",
      reviewCount: 0,
      dueAt: "2026-12-01T08:00:00.000Z",
    });
  });

  it("updates context without resetting review history", () => {
    const result = upsertWordEntry([existingWord], {
      ...existingWord,
      contextSentence: "A new deliberate sentence.",
      articleTitle: "A new article",
    });

    expect(result.isNew).toBe(false);
    expect(result.words).toHaveLength(1);
    expect(result.word).toMatchObject({
      mastery: "known",
      dueAt: existingWord.dueAt,
      reviewCount: 2,
      contextSentence: "A new deliberate sentence.",
      articleTitle: "A new article",
    });
  });

  it("filters by search text and mastery together", () => {
    const secondWord: WordEntry = {
      ...existingWord,
      id: "word-2",
      term: "attention",
      normalizedTerm: "attention",
      meaning: "注意力",
      mastery: "unknown",
    };

    expect(
      filterVocabulary([existingWord, secondWord], "atten", "unknown"),
    ).toEqual([secondWord]);
    expect(filterVocabulary([existingWord, secondWord], "", "all")).toEqual([
      existingWord,
      secondWord,
    ]);
  });

  it("updates mastery and removes a word by id", () => {
    const updated = updateWordMastery(
      [existingWord],
      existingWord.id,
      "fuzzy",
    );
    expect(updated[0].mastery).toBe("fuzzy");

    expect(deleteWordEntry(updated, existingWord.id)).toEqual([]);
  });

  it("finds common inflected word forms in the offline dictionary", () => {
    const dictionary = {
      study: {
        term: "study",
        phonetic: "/ˈstʌdi/",
        meanings: ["学习"],
      },
      improve: {
        term: "improve",
        phonetic: "/ɪmˈpruːv/",
        meanings: ["提高"],
      },
    };

    expect(findDictionaryEntry(dictionary, "studies")?.term).toBe("study");
    expect(findDictionaryEntry(dictionary, "improving")?.term).toBe("improve");
    expect(findDictionaryEntry(dictionary, "unknown")?.term).toBeUndefined();
  });

  it("exposes candidate forms for matching saved vocabulary", () => {
    expect(wordFormCandidates("practices")).toContain("practice");
    expect(wordFormCandidates("deliberately")).toContain("deliberate");
  });
});
