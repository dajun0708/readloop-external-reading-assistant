import { useMemo, useRef, useState } from "react";
import type { Article, Mastery, WordEntry } from "../domain/types";
import type { ReviewContextItem } from "../components/ReviewContextCard";
import {
  requestAiExplanation,
  requestReviewPassage,
} from "../services/aiService";
import type { ReviewPassage } from "../services/reviewPassageService";
import { buildReviewQueue, localDateKey } from "../services/reviewService";
import {
  lookupOfflineDictionary,
  normalizeWord,
  wordFormCandidates,
} from "../services/vocabularyService";
import { useAppState } from "../state/useAppState";

export type ReviewStage =
  | "words"
  | "word-summary"
  | "generating"
  | "passage"
  | "complete";

export interface ActivePassageWord {
  item: ReviewContextItem;
  wordId: string;
  normalizedTerm: string;
  isNew: boolean;
}

function reviewArticle(
  passage: ReviewPassage,
  now: Date,
): Article {
  return {
    id: `review-context-${localDateKey(now)}`,
    title: "AI 情境复习",
    source: "ReadLoop AI",
    licenseNote: "AI-generated vocabulary review context.",
    body: passage.paragraphs.map((paragraph) => paragraph.text).join("\n\n"),
    createdAt: now.toISOString(),
    lastReadAt: null,
    readingProgress: 0,
  };
}

export function useReviewSession() {
  const {
    aiApiKey,
    reassessWord,
    reviewWord,
    saveWord,
    state,
  } = useAppState();
  const dueWords = useMemo(
    () => buildReviewQueue(state.words, new Date()),
    [state.words],
  );
  const [queueIds, setQueueIds] = useState(() =>
    dueWords.map((word) => word.id),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [ratedMastery, setRatedMastery] = useState<Mastery | null>(null);
  const [stage, setStage] = useState<ReviewStage>("words");
  const [isPractice, setIsPractice] = useState(false);
  const [passage, setPassage] = useState<ReviewPassage | null>(null);
  const [passageError, setPassageError] = useState("");
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [activePassageWord, setActivePassageWord] =
    useState<ActivePassageWord | null>(null);
  const [reviewedTerms, setReviewedTerms] = useState<Set<string>>(
    () => new Set(),
  );
  const [newTerms, setNewTerms] = useState<string[]>([]);
  const [isSelectingWord, setIsSelectingWord] = useState(false);
  const pendingPassageTerm = useRef<string | null>(null);
  const selectionRequestId = useRef(0);

  const aiConfig = {
    endpoint: state.settings.aiEndpoint,
    model: state.settings.aiModel,
    apiKey: aiApiKey,
  };
  const currentWord =
    stage === "words"
      ? state.words.find((word) => word.id === queueIds[currentIndex])
      : undefined;
  const queueWords = queueIds
    .map((wordId) => state.words.find((word) => word.id === wordId))
    .filter((word): word is WordEntry => Boolean(word));

  const startPractice = () => {
    setQueueIds(state.words.map((word) => word.id));
    setCurrentIndex(0);
    setStage("words");
    setRatedMastery(null);
    setIsPractice(true);
  };

  const rateOriginalWord = (mastery: Mastery) => {
    if (!currentWord) {
      return;
    }

    reviewWord(currentWord.id, mastery);
    setRatedMastery(mastery);
  };

  const nextOriginalWord = () => {
    setRatedMastery(null);
    if (currentIndex + 1 >= queueIds.length) {
      setStage("word-summary");
      return;
    }

    setCurrentIndex((index) => index + 1);
  };

  const translateOriginalWord = async (): Promise<string> => {
    if (!currentWord) {
      return "";
    }

    const cached = translations[currentWord.id];
    if (cached) {
      return cached;
    }

    const translation = await requestAiExplanation(
      {
        kind: "sentence",
        sentence: currentWord.contextSentence,
      },
      aiConfig,
    );
    setTranslations((current) => ({
      ...current,
      [currentWord.id]: translation,
    }));
    return translation;
  };

  const generatePassage = async () => {
    setPassageError("");
    setStage("generating");

    try {
      const generated = await requestReviewPassage(
        queueWords.map((word) => ({
          term: word.term,
          meaning: word.meaning,
        })),
        aiConfig,
      );
      setPassage(generated);
      setStage("passage");
    } catch (error) {
      setPassageError(
        error instanceof Error ? error.message : "情境短文生成失败，请稍后重试",
      );
      setStage("word-summary");
    }
  };

  const selectPassageWord = async (term: string, sentence: string) => {
    const normalizedTerm = normalizeWord(term);
    if (!normalizedTerm) {
      return;
    }

    const clickedForms = new Set(wordFormCandidates(term));
    const activeForms = activePassageWord
      ? new Set(wordFormCandidates(activePassageWord.item.term))
      : null;
    const pendingForms = pendingPassageTerm.current
      ? new Set(wordFormCandidates(pendingPassageTerm.current))
      : null;
    const cancelsCurrentSelection =
      (activeForms !== null &&
        [...clickedForms].some((form) => activeForms.has(form))) ||
      (pendingForms !== null &&
        [...clickedForms].some((form) => pendingForms.has(form)));

    if (cancelsCurrentSelection) {
      selectionRequestId.current += 1;
      pendingPassageTerm.current = null;
      setActivePassageWord(null);
      setIsSelectingWord(false);
      return;
    }

    const existing = state.words.find((word) =>
      wordFormCandidates(word.term).some((form) => clickedForms.has(form)),
    );
    if (existing) {
      pendingPassageTerm.current = null;
      setIsSelectingWord(false);
      setActivePassageWord({
        item: {
          term: existing.term,
          phonetic: existing.phonetic,
          meaning: existing.meaning,
          sentence: existing.contextSentence,
          sourceLabel: "已有生词 · 原始语境",
        },
        wordId: existing.id,
        normalizedTerm: existing.normalizedTerm,
        isNew: newTerms.includes(existing.normalizedTerm),
      });
      return;
    }

    pendingPassageTerm.current = normalizedTerm;
    const requestId = selectionRequestId.current + 1;
    selectionRequestId.current = requestId;
    setIsSelectingWord(true);
    try {
      const lexicon = await lookupOfflineDictionary(term);
      if (selectionRequestId.current !== requestId) {
        return;
      }
      const saved = saveWord(
        term,
        sentence,
        reviewArticle(
          passage ?? { paragraphs: [{ text: sentence, targetTerms: [] }] },
          new Date(),
        ),
        lexicon,
      );
      if (selectionRequestId.current !== requestId) {
        return;
      }
      setNewTerms((current) =>
        current.includes(saved.normalizedTerm)
          ? current
          : [...current, saved.normalizedTerm],
      );
      setActivePassageWord({
        item: {
          term,
          phonetic: saved.phonetic,
          meaning: saved.meaning,
          sentence,
          sourceLabel: "新词 · AI 情境",
          isNew: true,
        },
        wordId: saved.id,
        normalizedTerm: saved.normalizedTerm,
        isNew: true,
      });
    } finally {
      if (selectionRequestId.current === requestId) {
        pendingPassageTerm.current = null;
        setIsSelectingWord(false);
      }
    }
  };

  const ratePassageWord = (mastery: Mastery) => {
    if (!activePassageWord) {
      return;
    }

    if (activePassageWord.isNew) {
      reviewWord(activePassageWord.wordId, mastery);
    } else {
      reassessWord(activePassageWord.wordId, mastery);
    }
    setReviewedTerms((current) => {
      const next = new Set(current);
      next.add(activePassageWord.normalizedTerm);
      return next;
    });
    setActivePassageWord(null);
  };

  const translatePassageWord = async (): Promise<string> => {
    if (!activePassageWord) {
      return "";
    }
    const cacheKey = `passage:${activePassageWord.normalizedTerm}`;
    const cached = translations[cacheKey];
    if (cached) {
      return cached;
    }

    const translation = await requestAiExplanation(
      {
        kind: "sentence",
        sentence: activePassageWord.item.sentence,
      },
      aiConfig,
    );
    setTranslations((current) => ({
      ...current,
      [cacheKey]: translation,
    }));
    return translation;
  };

  return {
    activePassageWord,
    closePassageWord: () => setActivePassageWord(null),
    completeReview: () => setStage("complete"),
    currentIndex,
    currentWord,
    generatePassage,
    isPractice,
    isSelectingWord,
    newTerms,
    nextOriginalWord,
    passage,
    passageError,
    queueIds,
    rateOriginalWord,
    ratePassageWord,
    ratedMastery,
    reviewedTerms,
    selectPassageWord,
    stage,
    startPractice,
    state,
    translateOriginalWord,
    translatePassageWord,
  };
}
