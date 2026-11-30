import { demoLexicon, type LexiconEntry } from "../data/demoLexicon";
import type { Article, Mastery, WordEntry } from "../domain/types";

interface BuildWordInput {
  term: string;
  contextSentence: string;
  article: Article;
}

interface BuildWordOptions {
  idFactory?: () => string;
  now?: () => Date;
}

export function normalizeWord(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[’]/g, "'")
    .replace(/^[^a-z]+|[^a-z']+$/g, "");
}

export function lookupLexicon(term: string): LexiconEntry | undefined {
  const normalized = normalizeWord(term);
  const direct = demoLexicon[normalized];
  if (direct) {
    return direct;
  }

  if (normalized.endsWith("'s")) {
    return demoLexicon[normalized.slice(0, -2)];
  }

  return undefined;
}

export function buildWordEntry(
  input: BuildWordInput,
  options: BuildWordOptions = {},
): WordEntry {
  const normalizedTerm = normalizeWord(input.term);
  const lexicon = lookupLexicon(normalizedTerm);
  const idFactory = options.idFactory ?? (() => crypto.randomUUID());
  const now = options.now ?? (() => new Date());
  const createdAt = now();
  const dueAt = new Date(createdAt.getTime() + 24 * 60 * 60 * 1000);

  return {
    id: idFactory(),
    term: input.term,
    normalizedTerm,
    phonetic: lexicon?.phonetic ?? "",
    meaning:
      lexicon?.meanings.join("；") ?? "暂无基础释义，可在上下文中继续理解。",
    contextSentence: input.contextSentence,
    articleId: input.article.id,
    articleTitle: input.article.title,
    mastery: "unknown",
    createdAt: createdAt.toISOString(),
    dueAt: dueAt.toISOString(),
    reviewedAt: null,
    reviewCount: 0,
  };
}

export function upsertWordEntry(
  words: WordEntry[],
  incoming: WordEntry,
): { words: WordEntry[]; word: WordEntry; isNew: boolean } {
  const existing = words.find(
    (word) => word.normalizedTerm === incoming.normalizedTerm,
  );

  if (!existing) {
    return {
      words: [incoming, ...words],
      word: incoming,
      isNew: true,
    };
  }

  const updated: WordEntry = {
    ...existing,
    term: incoming.term,
    phonetic: incoming.phonetic || existing.phonetic,
    meaning: incoming.meaning || existing.meaning,
    contextSentence: incoming.contextSentence,
    articleId: incoming.articleId,
    articleTitle: incoming.articleTitle,
  };

  return {
    words: words.map((word) => (word.id === existing.id ? updated : word)),
    word: updated,
    isNew: false,
  };
}

export function filterVocabulary(
  words: WordEntry[],
  query: string,
  mastery: Mastery | "all",
): WordEntry[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  return words.filter((word) => {
    const matchesMastery = mastery === "all" || word.mastery === mastery;
    const matchesQuery =
      !normalizedQuery ||
      word.term.toLocaleLowerCase().includes(normalizedQuery) ||
      word.meaning.toLocaleLowerCase().includes(normalizedQuery);

    return matchesMastery && matchesQuery;
  });
}

export function updateWordMastery(
  words: WordEntry[],
  wordId: string,
  mastery: Mastery,
): WordEntry[] {
  return words.map((word) =>
    word.id === wordId ? { ...word, mastery } : word,
  );
}

export function deleteWordEntry(
  words: WordEntry[],
  wordId: string,
): WordEntry[] {
  return words.filter((word) => word.id !== wordId);
}
