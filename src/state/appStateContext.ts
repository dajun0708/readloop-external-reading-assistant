import { createContext } from "react";
import type {
  AppSettings,
  AppState,
  Article,
  WordEntry,
} from "../domain/types";
import type { ArticleInput } from "../services/articleService";

export type AddArticleResult =
  | { status: "added"; article: Article }
  | { status: "duplicate"; article: Article };

export interface AppStateContextValue {
  state: AppState;
  addArticle: (input: ArticleInput) => AddArticleResult;
  addSampleArticle: (article: Article) => AddArticleResult;
  saveWord: (
    term: string,
    contextSentence: string,
    article: Article,
  ) => WordEntry;
  openArticle: (articleId: string) => void;
  updateReadingProgress: (articleId: string, progress: number) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  resetState: () => void;
}

export const AppStateContext = createContext<AppStateContextValue | null>(null);
