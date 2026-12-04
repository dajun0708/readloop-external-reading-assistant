import { useState } from "react";
import type { Mastery } from "../domain/types";

export interface ReviewContextItem {
  term: string;
  phonetic?: string;
  meaning: string;
  sentence: string;
  sourceLabel: string;
  isNew?: boolean;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedSentence({
  sentence,
  term,
}: {
  sentence: string;
  term: string;
}) {
  const match = new RegExp(`\\b${escapeRegExp(term)}\\b`, "i").exec(sentence);
  if (!match || match.index === undefined) {
    return <>{sentence}</>;
  }

  return (
    <>
      {sentence.slice(0, match.index)}
      <strong className="review-context-target">{match[0]}</strong>
      {sentence.slice(match.index + match[0].length)}
    </>
  );
}

export function ReviewContextCard({
  item,
  isLast,
  onNext,
  onRate,
  onTranslate,
  ratedMastery,
}: {
  item: ReviewContextItem;
  isLast: boolean;
  onNext: () => void;
  onRate: (mastery: Mastery) => void;
  onTranslate: () => Promise<string>;
  ratedMastery: Mastery | null;
}) {
  const [translation, setTranslation] = useState("");
  const [translationError, setTranslationError] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);

  const handleTranslate = async () => {
    setTranslationError("");
    setIsTranslating(true);
    try {
      setTranslation(await onTranslate());
    } catch (error) {
      setTranslationError(
        error instanceof Error ? error.message : "句子翻译失败，请稍后重试",
      );
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <section aria-label={`复习单词 ${item.term}`} className="review-card">
      <p className="eyebrow">CONTEXT CHECK</p>
      <div className="review-context-labels">
        <span>{item.sourceLabel}</span>
        {item.isNew && <span>已加入生词本</span>}
      </div>
      <h2>{item.term}</h2>
      {item.phonetic && <p className="review-phonetic">{item.phonetic}</p>}
      <blockquote>
        <HighlightedSentence sentence={item.sentence} term={item.term} />
      </blockquote>

      {!ratedMastery ? (
        <>
          <p className="review-prompt">你能理解它在句中的意思吗？</p>
          <div className="review-actions">
            <button
              className="button review-unknown"
              onClick={() => onRate("unknown")}
              type="button"
            >
              陌生
            </button>
            <button
              className="button review-fuzzy"
              onClick={() => onRate("fuzzy")}
              type="button"
            >
              有点模糊
            </button>
            <button
              className="button button--primary"
              onClick={() => onRate("known")}
              type="button"
            >
              熟悉
            </button>
          </div>
        </>
      ) : (
        <div className="review-context-answer">
          <div>
            <span>基础释义</span>
            <p className="review-meaning">{item.meaning}</p>
          </div>
          <button
            className="text-button"
            disabled={isTranslating}
            onClick={handleTranslate}
            type="button"
          >
            {isTranslating ? "正在翻译……" : "查看句子翻译"}
          </button>
          {translation && <p className="context-translation">{translation}</p>}
          {translationError && (
            <p className="form-error" role="alert">
              {translationError}
            </p>
          )}
          <button
            className="button button--primary review-next"
            onClick={onNext}
            type="button"
          >
            {isLast ? "完成原句复习" : "下一词"}
          </button>
        </div>
      )}
    </section>
  );
}
