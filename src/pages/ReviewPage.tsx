import { ReviewContextCard } from "../components/ReviewContextCard";
import { ReviewPassage } from "../components/ReviewPassage";
import { navigate } from "../hooks/useHashRoute";
import { useReviewSession } from "../hooks/useReviewSession";

export function ReviewPage() {
  const {
    activePassageWord,
    closePassageWord,
    completeReview,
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
  } = useReviewSession();

  return (
    <main className="review-page app-main">
      <header className="review-heading">
        <div>
          <p className="eyebrow">DAILY REVIEW</p>
          <h1>今日复习</h1>
        </div>
        {stage === "words" && queueIds.length > 0 && (
          <span className="review-counter">
            {currentIndex + 1} / {queueIds.length}
          </span>
        )}
        {stage === "passage" && <span className="review-counter">情境迁移</span>}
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
              onClick={() =>
                navigate(state.words.length ? "vocabulary" : "library")
              }
            >
              {state.words.length ? "返回生词本" : "去阅读"}
            </button>
          </div>
        </section>
      ) : stage === "words" && currentWord ? (
        <>
          {isPractice && (
            <p className="practice-note" role="status">
              自由练习模式：本轮单词尚未到期
            </p>
          )}
          <ReviewContextCard
            isLast={currentIndex + 1 >= queueIds.length}
            item={{
              term: currentWord.term,
              phonetic: currentWord.phonetic,
              meaning: currentWord.meaning,
              sentence: currentWord.contextSentence,
              sourceLabel: "原始语境",
            }}
            key={currentWord.id}
            onNext={nextOriginalWord}
            onRate={rateOriginalWord}
            onTranslate={translateOriginalWord}
            ratedMastery={ratedMastery}
          />
        </>
      ) : stage === "word-summary" ? (
        <section className="review-complete review-stage-summary">
          <span aria-hidden="true">1</span>
          <p className="eyebrow">CONTEXT CHECK COMPLETE</p>
          <h2>原始语境复习完成</h2>
          <p>
            已完成 {queueIds.length} 个单词的原始语境判断。下一步把这些词放进
            AI 生成的新语境，检查是否能够迁移识别。
          </p>
          {passageError && (
            <p className="form-error" role="alert">
              {passageError}
            </p>
          )}
          <div className="empty-actions">
            <button
              className="button button--primary"
              onClick={generatePassage}
              type="button"
            >
              开始 AI 情境复习
            </button>
            <button
              className="button"
              onClick={completeReview}
              type="button"
            >
              跳过情境复习
            </button>
          </div>
        </section>
      ) : stage === "generating" ? (
        <section
          aria-live="polite"
          aria-busy="true"
          className="review-complete review-stage-summary"
        >
          <p className="eyebrow">GENERATING CONTEXT</p>
          <h2>正在生成新的阅读情境</h2>
          <p>AI 会把本轮单词编成短文，完成后即可点击不认识的词。</p>
        </section>
      ) : stage === "passage" && passage ? (
        <>
          <ReviewPassage
            onComplete={completeReview}
            onSelect={selectPassageWord}
            passage={passage}
            reviewedTerms={reviewedTerms}
          />
          {isSelectingWord && (
            <p className="review-passage-loading" role="status">
              正在查询词义并加入生词本……
            </p>
          )}
          {activePassageWord && (
            <aside
              aria-label="情境单词复查"
              className="review-context-drawer"
            >
              <button
                aria-label="返回情境短文"
                className="icon-button review-context-close"
                onClick={closePassageWord}
                type="button"
              >
                ×
              </button>
              <ReviewContextCard
                isLast={false}
                item={activePassageWord.item}
                key={activePassageWord.normalizedTerm}
                onNext={closePassageWord}
                onRate={ratePassageWord}
                onTranslate={translatePassageWord}
                ratedMastery={null}
              />
            </aside>
          )}
        </>
      ) : stage === "complete" ? (
        <section className="review-complete">
          <span aria-hidden="true">✓</span>
          <p className="eyebrow">SESSION COMPLETE</p>
          <h2>本轮复习完成</h2>
          <p>
            完成 {queueIds.length} 个原始语境判断
            {passage ? `，并在情境短文中复查 ${reviewedTerms.size} 个单词。` : "。"}
            {newTerms.length > 0 &&
              ` 新加入 ${newTerms.length} 个生词，已进入后续复习计划。`}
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
      ) : null}
    </main>
  );
}
