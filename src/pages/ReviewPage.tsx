import { useMemo, useState } from "react";
import type { Mastery, WordEntry } from "../domain/types";
import { navigate } from "../hooks/useHashRoute";
import { buildReviewQueue } from "../services/reviewService";
import { useAppState } from "../state/useAppState";

function maskWord(sentence: string, term: string): string {
  return sentence.replace(new RegExp(`\\b${term}\\b`, "gi"), "＿＿＿＿");
}

function ReviewCard({
  word,
  showAnswer,
  onShowAnswer,
  onReview,
}: {
  word: WordEntry;
  showAnswer: boolean;
  onShowAnswer: () => void;
  onReview: (mastery: Mastery) => void;
}) {
  return (
    <section aria-label="复习单词" className="review-card">
      <p className="eyebrow">ACTIVE RECALL</p>
      <h2>{word.term}</h2>
      {word.phonetic && <p className="review-phonetic">{word.phonetic}</p>}
      <blockquote>
        {showAnswer
          ? word.contextSentence
          : maskWord(word.contextSentence, word.term)}
      </blockquote>
      {showAnswer ? (
        <>
          <p className="review-meaning">{word.meaning}</p>
          <div className="review-actions">
            <button
              className="button review-unknown"
              onClick={() => onReview("unknown")}
              type="button"
            >
              仍然陌生
            </button>
            <button
              className="button review-fuzzy"
              onClick={() => onReview("fuzzy")}
              type="button"
            >
              有点模糊
            </button>
            <button
              className="button button--primary"
              onClick={() => onReview("known")}
              type="button"
            >
              已经掌握
            </button>
          </div>
        </>
      ) : (
        <button
          className="button button--primary review-show-answer"
          onClick={onShowAnswer}
          type="button"
        >
          显示答案
        </button>
      )}
    </section>
  );
}

export function ReviewPage() {
  const { state, reviewWord } = useAppState();
  const dueWords = useMemo(
    () => buildReviewQueue(state.words, new Date()),
    [state.words],
  );
  const [queueIds, setQueueIds] = useState(() =>
    dueWords.map((word) => word.id),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isPractice, setIsPractice] = useState(false);

  const currentWord = state.words.find(
    (word) => word.id === queueIds[currentIndex],
  );
  const isComplete = queueIds.length > 0 && currentIndex >= queueIds.length;

  const startPractice = () => {
    setQueueIds(state.words.map((word) => word.id));
    setCurrentIndex(0);
    setIsPractice(true);
  };

  const handleReview = (mastery: Mastery) => {
    if (!currentWord) {
      return;
    }

    reviewWord(currentWord.id, mastery);
    setCurrentIndex((index) => index + 1);
    setShowAnswer(false);
  };

  return (
    <main className="review-page app-main">
      <header className="review-heading">
        <div>
          <p className="eyebrow">DAILY REVIEW</p>
          <h1>今日复习</h1>
        </div>
        {queueIds.length > 0 && !isComplete && (
          <span className="review-counter">
            {currentIndex + 1} / {queueIds.length}
          </span>
        )}
      </header>

      {queueIds.length === 0 ? (
        <section className="empty-panel review-empty">
          <h2>今天没有到期复习</h2>
          <p>
            {state.words.length > 0
              ? "所有单词都已安排在未来。你也可以先做一轮未到期练习。"
              : "先阅读一篇文章并保存几个生词，复习队列会自动出现。"}
          </p>
          <div className="empty-actions">
            {state.words.length > 0 && (
              <button className="button button--primary" onClick={startPractice}>
                练习全部 {state.words.length} 个单词
              </button>
            )}
            <button
              className="button"
              onClick={() => navigate(state.words.length ? "vocabulary" : "library")}
            >
              {state.words.length ? "返回生词本" : "去阅读"}
            </button>
          </div>
        </section>
      ) : isComplete ? (
        <section className="review-complete">
          <span aria-hidden="true">✓</span>
          <p className="eyebrow">SESSION COMPLETE</p>
          <h2>这一轮完成了</h2>
          <p>
            你复习了 {queueIds.length} 个单词。
            {isPractice ? "这是一轮额外练习，不会打乱原有到期顺序。" : "每个词的下次出现时间已经更新。"}
          </p>
          <div className="empty-actions">
            <button
              className="button button--primary"
              onClick={() => navigate("home")}
            >
              返回首页
            </button>
            <button
              className="button"
              onClick={() => navigate("vocabulary")}
            >
              查看生词本
            </button>
          </div>
        </section>
      ) : (
        currentWord && (
          <>
            {isPractice && (
              <p className="practice-note" role="status">
                自由练习模式：本轮单词尚未到期
              </p>
            )}
            <ReviewCard
              onReview={handleReview}
              onShowAnswer={() => setShowAnswer(true)}
              showAnswer={showAnswer}
              word={currentWord}
            />
          </>
        )
      )}
    </main>
  );
}
