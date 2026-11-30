import { useState } from "react";
import type { WordEntry } from "../domain/types";
import type { AiConfig } from "../services/aiService";
import { requestAiExplanation } from "../services/aiService";
import { lookupLexicon } from "../services/vocabularyService";

interface WordCardProps {
  term: string;
  contextSentence: string;
  existingWord?: WordEntry;
  aiConfig: AiConfig;
  onClose: () => void;
  onSave: () => void;
}

export function WordCard({
  term,
  contextSentence,
  existingWord,
  aiConfig,
  onClose,
  onSave,
}: WordCardProps) {
  const lexicon = lookupLexicon(term);
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiError, setAiError] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  const runAi = async (kind: "word" | "sentence") => {
    setAiAnswer("");
    setAiError("");
    setIsAiLoading(true);

    try {
      const answer = await requestAiExplanation(
        kind === "word"
          ? {
              kind,
              term,
              sentence: contextSentence,
              baseMeaning: lexicon?.meanings.join("；"),
            }
          : { kind, sentence: contextSentence },
        aiConfig,
      );
      setAiAnswer(answer);
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "AI 请求失败，请稍后重试。",
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <aside aria-label={`单词 ${term}`} className="word-drawer">
      <div className="word-card-content">
        <p className="eyebrow">CONTEXT WORD</p>
        <div className="word-card-title">
          <h2>{lexicon?.term ?? term}</h2>
          {lexicon?.phonetic && <span>{lexicon.phonetic}</span>}
        </div>
        {lexicon ? (
          <ul className="word-meanings">
            {lexicon.meanings.map((meaning) => (
              <li key={meaning}>{meaning}</li>
            ))}
          </ul>
        ) : (
          <p className="word-card-note">
            当前词不在本地示例词库中。你仍然可以先保存它，之后结合语境复习。
          </p>
        )}
        <blockquote>{contextSentence}</blockquote>
        <div className="word-actions">
          <button
            className="button button--primary word-save-button"
            disabled={Boolean(existingWord)}
            onClick={onSave}
            type="button"
          >
            {existingWord ? "已在生词本" : "加入生词本"}
          </button>
          <button
            className="button"
            disabled={isAiLoading}
            onClick={() => runAi("word")}
            type="button"
          >
            AI 语境释义
          </button>
          <button
            className="button"
            disabled={isAiLoading}
            onClick={() => runAi("sentence")}
            type="button"
          >
            AI 拆解句子
          </button>
        </div>
        {isAiLoading && (
          <p className="ai-feedback" aria-live="polite">
            正在分析当前语境……
          </p>
        )}
        {aiError && (
          <p className="form-error ai-feedback" role="alert">
            {aiError}
          </p>
        )}
        {aiAnswer && (
          <div className="ai-answer" aria-live="polite">
            <strong>AI 语境提示</strong>
            <p>{aiAnswer}</p>
            <small>AI 结果仅供参考，请结合原文判断。</small>
          </div>
        )}
      </div>
      <button
        aria-label="关闭单词卡片"
        className="icon-button"
        onClick={onClose}
        type="button"
      >
        ×
      </button>
    </aside>
  );
}
