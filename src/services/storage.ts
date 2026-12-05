import {
  SCHEMA_VERSION,
  type AppSettings,
  type AppState,
  type Article,
  type DailyRecord,
  type Mastery,
  type WordEntry,
} from "../domain/types";
import {
  DEFAULT_AI_ENDPOINT,
  DEFAULT_AI_MODEL,
} from "../services/aiService";

export const STORAGE_KEY = "readloop:state:v1";

const defaultSettings: AppSettings = {
  fontSize: 18,
  lineHeight: 1.8,
  theme: "warm",
  aiEndpoint: DEFAULT_AI_ENDPOINT,
  aiModel: DEFAULT_AI_MODEL,
  preferredKeywords: [],
};

const masteries = new Set<Mastery>(["unknown", "fuzzy", "known"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function readNumber(
  value: unknown,
  fallback: number,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

function readNullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function sanitizeArticle(value: unknown): Article | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = readString(value.id).trim();
  const title = readString(value.title).trim();
  const body = readString(value.body);

  if (!id || !title || !body.trim()) {
    return null;
  }

  return {
    id,
    title,
    source: readString(value.source, "未注明来源"),
    sourceUrl: readString(value.sourceUrl) || undefined,
    licenseNote: readString(value.licenseNote, "未注明许可信息"),
    body,
    category: readString(value.category) || undefined,
    keywords: Array.isArray(value.keywords)
      ? value.keywords.filter(
          (keyword): keyword is string => typeof keyword === "string",
        )
      : undefined,
    createdAt: readString(value.createdAt, new Date(0).toISOString()),
    lastReadAt: readNullableString(value.lastReadAt),
    readingProgress: readNumber(value.readingProgress, 0, 0, 1),
  };
}

function sanitizeWord(value: unknown): WordEntry | null {
  if (!isRecord(value)) {
    return null;
  }

  const mastery = value.mastery as Mastery;
  if (!masteries.has(mastery)) {
    return null;
  }

  const id = readString(value.id).trim();
  const term = readString(value.term).trim();
  const normalizedTerm =
    readString(value.normalizedTerm).trim() || term.toLocaleLowerCase();
  const articleId = readString(value.articleId).trim();
  const dueAt = readString(value.dueAt);

  if (!id || !term || !articleId || !dueAt) {
    return null;
  }

  return {
    id,
    term,
    normalizedTerm,
    phonetic: readString(value.phonetic),
    meaning: readString(value.meaning, "暂无释义"),
    contextSentence: readString(value.contextSentence),
    articleId,
    articleTitle: readString(value.articleTitle, "未命名文章"),
    mastery,
    createdAt: readString(value.createdAt, new Date(0).toISOString()),
    dueAt,
    reviewedAt: readNullableString(value.reviewedAt),
    reviewCount: Math.floor(readNumber(value.reviewCount, 0, 0)),
  };
}

function sanitizeDailyRecord(value: unknown): DailyRecord | null {
  if (!isRecord(value)) {
    return null;
  }

  const date = readString(value.date).trim();
  if (!date) {
    return null;
  }

  const readArticleIds = Array.isArray(value.readArticleIds)
    ? value.readArticleIds.filter(
        (articleId): articleId is string => typeof articleId === "string",
      )
    : [];

  return {
    date,
    readArticleIds,
    reviewedWordCount: Math.floor(
      readNumber(value.reviewedWordCount, 0, 0),
    ),
    studiedMinutes: Math.floor(readNumber(value.studiedMinutes, 0, 0)),
  };
}

function sanitizeSettings(value: unknown): AppSettings {
  if (!isRecord(value)) {
    return { ...defaultSettings };
  }

  return {
    fontSize: readNumber(value.fontSize, defaultSettings.fontSize, 14, 32),
    lineHeight: readNumber(
      value.lineHeight,
      defaultSettings.lineHeight,
      1.4,
      2.4,
    ),
    theme: value.theme === "light" ? "light" : "warm",
    aiEndpoint:
      readString(value.aiEndpoint).trim() || defaultSettings.aiEndpoint,
    aiModel: readString(value.aiModel).trim() || defaultSettings.aiModel,
    preferredKeywords: Array.isArray(value.preferredKeywords)
      ? [
          ...new Set(
            value.preferredKeywords.filter(
              (keyword): keyword is string =>
                typeof keyword === "string" && Boolean(keyword.trim()),
            ),
          ),
        ].slice(0, 12)
      : [],
  };
}

function compact<T>(items: Array<T | null>): T[] {
  return items.filter((item): item is T => item !== null);
}

export function createInitialState(): AppState {
  return {
    schemaVersion: SCHEMA_VERSION,
    articles: [],
    words: [],
    records: [],
    settings: { ...defaultSettings },
    lastActiveArticleId: null,
  };
}

export function sanitizeState(value: unknown): AppState {
  if (!isRecord(value)) {
    return createInitialState();
  }

  const articles = Array.isArray(value.articles)
    ? compact(value.articles.map(sanitizeArticle))
    : [];
  const words = Array.isArray(value.words)
    ? compact(value.words.map(sanitizeWord))
    : [];
  const records = Array.isArray(value.records)
    ? compact(value.records.map(sanitizeDailyRecord))
    : [];
  const articleIds = new Set(articles.map((article) => article.id));
  const lastActiveArticleId =
    typeof value.lastActiveArticleId === "string" &&
    articleIds.has(value.lastActiveArticleId)
      ? value.lastActiveArticleId
      : null;

  return {
    schemaVersion: SCHEMA_VERSION,
    articles,
    words,
    records,
    settings: sanitizeSettings(value.settings),
    lastActiveArticleId,
  };
}

export function loadState(storage: Storage = localStorage): AppState {
  try {
    const serialized = storage.getItem(STORAGE_KEY);
    return serialized
      ? sanitizeState(JSON.parse(serialized) as unknown)
      : createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(
  state: AppState,
  storage: Storage = localStorage,
): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(sanitizeState(state)));
}

export function clearState(storage: Storage = localStorage): void {
  storage.removeItem(STORAGE_KEY);
}
