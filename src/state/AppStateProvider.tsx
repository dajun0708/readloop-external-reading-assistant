import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AppSettings,
  AppState,
  Article,
  Mastery,
} from "../domain/types";
import type { LexiconEntry } from "../data/demoLexicon";
import {
  buildArticle,
  type ArticleInput,
  findDuplicateArticle,
} from "../services/articleService";
import {
  clearState,
  createInitialState,
  loadState,
  saveState,
} from "../services/storage";
import {
  buildWordEntry,
  deleteWordEntry,
  updateWordMastery as updateWordMasteryValue,
  upsertWordEntry,
} from "../services/vocabularyService";
import {
  applyContextReviewResult,
  applyReviewResult,
  recordReviewCompletion,
} from "../services/reviewService";
import { addArticleToDailyRecord } from "../services/statsService";
import {
  AppStateContext,
  type AddArticleResult,
} from "./appStateContext";

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [aiApiKey, setAiApiKey] = useState("");

  useEffect(() => {
    saveState(state);
  }, [state]);

  const addArticle = useCallback(
    (input: ArticleInput): AddArticleResult => {
      const duplicate = findDuplicateArticle(input, state.articles);
      if (duplicate) {
        return { status: "duplicate", article: duplicate };
      }

      const article = buildArticle(input);
      setState((current) => ({
        ...current,
        articles: [...current.articles, article],
        lastActiveArticleId: article.id,
      }));

      return { status: "added", article };
    },
    [state.articles],
  );

  const addBundledArticle = useCallback(
    (article: Article): AddArticleResult => {
      const existing = state.articles.find((item) => item.id === article.id);
      if (existing) {
        return { status: "duplicate", article: existing };
      }

      setState((current) => ({
        ...current,
        articles: [...current.articles, article],
        lastActiveArticleId: article.id,
      }));

      return { status: "added", article };
    },
    [state.articles],
  );

  const saveWord = useCallback(
    (
      term: string,
      contextSentence: string,
      article: Article,
      lexicon?: LexiconEntry,
    ) => {
      const incoming = buildWordEntry({
        term,
        contextSentence,
        article,
        lexicon,
      });
      const result = upsertWordEntry(state.words, incoming);

      setState((current) => ({
        ...current,
        words: result.words,
      }));

      return result.word;
    },
    [state.words],
  );

  const updateWordMastery = useCallback(
    (wordId: string, mastery: Mastery) => {
      setState((current) => ({
        ...current,
        words: updateWordMasteryValue(current.words, wordId, mastery),
      }));
    },
    [],
  );

  const deleteWord = useCallback((wordId: string) => {
    setState((current) => ({
      ...current,
      words: deleteWordEntry(current.words, wordId),
    }));
  }, []);

  const reviewWord = useCallback((wordId: string, mastery: Mastery) => {
    const now = new Date();
    setState((current) => ({
      ...current,
      words: current.words.map((word) =>
        word.id === wordId
          ? applyReviewResult(word, mastery, now)
          : word,
      ),
      records: recordReviewCompletion(current.records, now),
    }));
  }, []);

  const reassessWord = useCallback((wordId: string, mastery: Mastery) => {
    const now = new Date();
    setState((current) => ({
      ...current,
      words: current.words.map((word) =>
        word.id === wordId
          ? applyContextReviewResult(word, mastery, now)
          : word,
      ),
    }));
  }, []);

  const openArticle = useCallback((articleId: string) => {
    setState((current) => ({
      ...current,
      lastActiveArticleId: articleId,
    }));
  }, []);

  const updateReadingProgress = useCallback(
    (articleId: string, progress: number) => {
      const now = new Date();
      setState((current) => ({
        ...current,
        lastActiveArticleId: articleId,
        articles: current.articles.map((article) =>
          article.id === articleId
            ? {
                ...article,
                readingProgress: Math.min(1, Math.max(0, progress)),
                lastReadAt: new Date().toISOString(),
              }
            : article,
        ),
        records: addArticleToDailyRecord(current.records, articleId, now),
      }));
    },
    [],
  );

  const updateSettings = useCallback((settings: Partial<AppSettings>) => {
    setState((current) => ({
      ...current,
      settings: { ...current.settings, ...settings },
    }));
  }, []);

  const clearAllData = useCallback(() => {
    clearState();
    setState(createInitialState());
  }, []);

  const value = useMemo(
    () => ({
      state,
      aiApiKey,
      setAiApiKey,
      addArticle,
      addBundledArticle,
      addSampleArticle: addBundledArticle,
      saveWord,
      updateWordMastery,
      deleteWord,
      reviewWord,
      reassessWord,
      openArticle,
      updateReadingProgress,
      updateSettings,
      clearAllData,
    }),
    [
      state,
      aiApiKey,
      addArticle,
      addBundledArticle,
      saveWord,
      updateWordMastery,
      deleteWord,
      reviewWord,
      reassessWord,
      openArticle,
      updateReadingProgress,
      updateSettings,
      clearAllData,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}
