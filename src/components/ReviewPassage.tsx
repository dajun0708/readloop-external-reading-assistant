import type { ReviewPassage as ReviewPassageData } from "../services/reviewPassageService";
import { findSentenceAtOffset, tokenizeEnglishText } from "../utils/text";
import { wordFormCandidates } from "../services/vocabularyService";

export function ReviewPassage({
  onComplete,
  onSelect,
  passage,
  reviewedTerms,
  selectedTerm,
}: {
  onComplete: () => void;
  onSelect: (term: string, sentence: string) => void;
  passage: ReviewPassageData;
  reviewedTerms: Set<string>;
  selectedTerm?: string;
}) {
  const isReviewed = (term: string) =>
    wordFormCandidates(term).some((form) => reviewedTerms.has(form));
  const isSelected = (term: string) =>
    Boolean(
      selectedTerm &&
        wordFormCandidates(term).some((form) =>
          wordFormCandidates(selectedTerm).includes(form),
        ),
    );

  return (
    <section aria-labelledby="review-passage-title" className="review-passage">
      <div className="review-passage-heading">
        <div>
          <h2 id="review-passage-title">AI 情境复习</h2>
        </div>
        <span>点击单词打开复查，再点一次取消</span>
      </div>

      <article className="review-passage-text" lang="en">
        {passage.paragraphs.map((paragraph, paragraphIndex) => (
          <p key={`${paragraphIndex}-${paragraph.text.slice(0, 24)}`}>
            {tokenizeEnglishText(paragraph.text).map((token) =>
              token.type === "word" ? (
                <button
                  aria-label={`${
                    isSelected(token.value) ? "取消选择单词" : "选择单词"
                  } ${token.value}`}
                  aria-pressed={isSelected(token.value)}
                  className={[
                    "review-passage-word",
                    isSelected(token.value) ? "is-selected" : "",
                    isReviewed(token.value) ? "is-reviewed" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  key={`${paragraphIndex}-${token.offset}`}
                  onClick={() =>
                    onSelect(
                      token.value,
                      findSentenceAtOffset(paragraph.text, token.offset),
                    )
                  }
                  type="button"
                >
                  {token.value}
                </button>
              ) : (
                <span key={`${paragraphIndex}-${token.offset}`}>
                  {token.value}
                </span>
              ),
            )}
          </p>
        ))}
      </article>

      <div className="review-passage-actions">
        <p>没有不认识的词，或已经完成点击复查？</p>
        <button
          className="button button--primary"
          onClick={onComplete}
          type="button"
        >
          完成本轮复习
        </button>
      </div>
    </section>
  );
}
