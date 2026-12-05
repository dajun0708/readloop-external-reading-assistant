export const SCHEMA_VERSION = 1 as const;

export type Mastery = "unknown" | "fuzzy" | "known";
export type ReadingTheme = "light" | "warm";

export interface Article {
  id: string;
  title: string;
  source: string;
  sourceUrl?: string;
  licenseNote: string;
  body: string;
  category?: string;
  keywords?: string[];
  createdAt: string;
  lastReadAt: string | null;
  readingProgress: number;
}

export interface WordEntry {
  id: string;
  term: string;
  normalizedTerm: string;
  phonetic: string;
  meaning: string;
  contextSentence: string;
  articleId: string;
  articleTitle: string;
  mastery: Mastery;
  createdAt: string;
  dueAt: string;
  reviewedAt: string | null;
  reviewCount: number;
}

export interface DailyRecord {
  date: string;
  readArticleIds: string[];
  reviewedWordCount: number;
  studiedMinutes: number;
}

export interface AppSettings {
  fontSize: number;
  lineHeight: number;
  theme: ReadingTheme;
  aiEndpoint: string;
  aiModel: string;
  preferredKeywords: string[];
}

export interface AppState {
  schemaVersion: typeof SCHEMA_VERSION;
  articles: Article[];
  words: WordEntry[];
  records: DailyRecord[];
  settings: AppSettings;
  lastActiveArticleId: string | null;
}
