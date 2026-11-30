import { useState } from "react";
import type { AiConfig } from "../services/aiService";
import { requestAiExplanation } from "../services/aiService";

export function SentenceCard({
  sentence,
  aiConfig,
  onClose,
}: {
  sentence: string;
  aiConfig: AiConfig;
  onClose: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const runExplanation = async () => {
    setAnswer("");
    setError("");
    setIsLoading(true);

    try {
      setAnswer(
        await requestAiExplanation({ kind: "sentence", sentence }, aiConfig),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "AI 请求失败，请稍后重试。",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <aside aria-label="选中的英文句子" className="word-drawer sentence-drawer">
      <div className="word-card-content">
        <p className="eyebrow">SELECTED SENTENCE</p>
        <blockquote className="selected-sentence">{sentence}</blockquote>
        <button
          className="button button--primary word-save-button"
          disabled={isLoading}
          onClick={runExplanation}
          type="button"
        >
          {isLoading ? "正在翻译与解析……" : "AI 翻译与解析"}
        </button>
        {error && (
          <p className="form-error ai-feedback" role="alert">
            {error}
          </p>
        )}
        {answer && (
          <div className="ai-answer" aria-live="polite">
            <strong>句子解析</strong>
            <p>{answer}</p>
            <small>AI 结果仅供参考，请结合原文判断。</small>
          </div>
        )}
      </div>
      <button
        aria-label="关闭句子解析"
        className="icon-button"
        onClick={onClose}
        type="button"
      >
        ×
      </button>
    </aside>
  );
}
