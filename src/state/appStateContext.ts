import { createContext } from "react";
import type {
  AppSettings,
  AppState,
  Article,
  Mastery,
  WordEntry,
} from "../domain/types";
import type { LexiconEntry } from "../data/demoLexicon";
import type { ArticleInput } from "../services/articleService";

export type AddArticleResult =
  | { status: "added"; article: Article }
  | { status: "duplicate"; article: Article };

export interface AppStateContextValue {
  state: AppState;
  aiApiKey: string;
  setAiApiKey: (value: string) => void;
  addArticle: (input: ArticleInput) => AddArticleResult;
  addBundledArticle: (article: Article) => AddArticleResult;
  addSampleArticle: (article: Article) => AddArticleResult;
  saveWord: (
    term: string,
    contextSentence: string,
    article: Article,
    lexicon?: LexiconEntry,
  ) => WordEntry;
  updateWordMastery: (wordId: string, mastery: Mastery) => void;
  deleteWord: (wordId: string) => void;
  reviewWord: (wordId: string, mastery: Mastery) => void;
  reassessWord: (wordId: string, mastery: Mastery) => void;
  openArticle: (articleId: string) => void;
  updateReadingProgress: (articleId: string, progress: number) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  clearAllData: () => void;
}

export const AppStateContext = createContext<AppStateContextValue | null>(null);
