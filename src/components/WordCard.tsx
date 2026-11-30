import type { WordEntry } from "../domain/types";
import { lookupLexicon } from "../services/vocabularyService";

interface WordCardProps {
  term: string;
  contextSentence: string;
  existingWord?: WordEntry;
  onClose: () => void;
  onSave: () => void;
}

export function WordCard({
  term,
  contextSentence,
  existingWord,
  onClose,
  onSave,
}: WordCardProps) {
  const lexicon = lookupLexicon(term);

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
        <button
          className="button button--primary word-save-button"
          disabled={Boolean(existingWord)}
          onClick={onSave}
          type="button"
        >
          {existingWord ? "已在生词本" : "加入生词本"}
        </button>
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
