import { useMemo, useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import type { Mastery, WordEntry } from "../domain/types";
import { navigate } from "../hooks/useHashRoute";
import { filterVocabulary } from "../services/vocabularyService";
import { useAppState } from "../state/useAppState";

const masteryLabels: Record<Mastery, string> = {
  unknown: "陌生",
  fuzzy: "模糊",
  known: "掌握",
};

const filters: Array<{ value: Mastery | "all"; label: string }> = [
  { value: "all", label: "全部" },
  { value: "unknown", label: "陌生" },
  { value: "fuzzy", label: "模糊" },
  { value: "known", label: "掌握" },
];

function WordListCard({
  word,
  onChangeMastery,
  onDelete,
}: {
  word: WordEntry;
  onChangeMastery: (mastery: Mastery) => void;
  onDelete: () => void;
}) {
  return (
    <article className="vocabulary-card">
      <div className="vocabulary-card-heading">
        <div>
          <div className="word-card-title">
            <h2>{word.term}</h2>
            {word.phonetic && <span>{word.phonetic}</span>}
          </div>
          <p>{word.meaning}</p>
        </div>
        <button
          aria-label={`删除单词 ${word.term}`}
          className="text-button danger-text"
          onClick={onDelete}
          type="button"
        >
          删除
        </button>
      </div>

      <blockquote>{word.contextSentence}</blockquote>

      <div className="vocabulary-card-footer">
        <div>
          <span>{word.articleTitle}</span>
          <small>
            下次复习：
            {new Date(word.dueAt).toLocaleDateString("zh-CN", {
              month: "short",
              day: "numeric",
            })}
          </small>
        </div>
        <label>
          <span className="sr-only">掌握度</span>
          <select
            aria-label={`${word.term} 的掌握度`}
            onChange={(event) =>
              onChangeMastery(event.target.value as Mastery)
            }
            value={word.mastery}
          >
            {Object.entries(masteryLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </article>
  );
}

export function VocabularyPage() {
  const { state, deleteWord, updateWordMastery } = useAppState();
  const [query, setQuery] = useState("");
  const [mastery, setMastery] = useState<Mastery | "all">("all");
  const [pendingDelete, setPendingDelete] = useState<WordEntry | null>(null);
  const words = useMemo(
    () => filterVocabulary(state.words, query, mastery),
    [state.words, query, mastery],
  );

  return (
    <main className="vocabulary-page app-main">
      <header className="page-heading">
        <div>
          <p className="eyebrow">PERSONAL LEXICON</p>
          <h1>生词本</h1>
          <p>保留让你停顿的句子，再让这些词在未来重新出现。</p>
        </div>
        <button
          className="button button--primary"
          disabled={state.words.length === 0}
          onClick={() => navigate("review")}
        >
          开始今日复习
        </button>
      </header>

      <section aria-label="生词筛选" className="vocabulary-tools">
        <label className="search-field">
          <span className="sr-only">搜索生词</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索单词或释义"
            type="search"
            value={query}
          />
        </label>
        <div aria-label="按掌握度筛选" className="filter-pills">
          {filters.map((filter) => (
            <button
              aria-pressed={mastery === filter.value}
              className={mastery === filter.value ? "is-active" : ""}
              key={filter.value}
              onClick={() => setMastery(filter.value)}
              type="button"
            >
              {filter.label}
            </button>
          ))}
        </div>
      </section>

      {words.length > 0 ? (
        <section aria-label="生词列表" className="vocabulary-list">
          {words.map((word) => (
            <WordListCard
              key={word.id}
              onChangeMastery={(value) =>
                updateWordMastery(word.id, value)
              }
              onDelete={() => setPendingDelete(word)}
              word={word}
            />
          ))}
        </section>
      ) : (
        <section className="empty-panel">
          <h2>{state.words.length === 0 ? "还没有生词" : "没有匹配结果"}</h2>
          <p>
            {state.words.length === 0
              ? "进入阅读页，点击任意英文单词把它保存下来。"
              : "尝试清空搜索或切换掌握度筛选。"}
          </p>
          {state.words.length === 0 && (
            <button
              className="button button--primary"
              onClick={() => navigate("library")}
            >
              去阅读
            </button>
          )}
        </section>
      )}

      {pendingDelete && (
        <ConfirmDialog
          confirmLabel="确认删除"
          description={`“${pendingDelete.term}”及其原句和学习记录将从本地删除。`}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            deleteWord(pendingDelete.id);
            setPendingDelete(null);
          }}
          title="删除这个生词？"
        />
      )}
    </main>
  );
}
