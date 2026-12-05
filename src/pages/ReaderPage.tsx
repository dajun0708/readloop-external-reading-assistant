import { useEffect, useRef, useState } from "react";
import { ReaderToolbar } from "../components/ReaderToolbar";
import { SentenceCard } from "../components/SentenceCard";
import { WordCard } from "../components/WordCard";
import { navigate } from "../hooks/useHashRoute";
import {
  calculateReadingProgress,
  progressToScrollTop,
} from "../services/progressService";
import { estimateReadingMinutes } from "../services/articleService";
import { assessArticleDifficulty } from "../services/difficultyService";
import { useAppState } from "../state/useAppState";
import {
  findSentenceAtOffset,
  splitParagraphsWithOffset,
  splitSentencesWithOffset,
  tokenizeEnglishText,
} from "../utils/text";
import { normalizeWord } from "../services/vocabularyService";

interface SelectedWord {
  term: string;
  sentence: string;
}

export function ReaderPage({ articleId }: { articleId: string }) {
  const {
    state,
    aiApiKey,
    saveWord,
    updateReadingProgress,
    updateSettings,
  } = useAppState();
  const article = state.articles.find((item) => item.id === articleId);
  const [progress, setProgress] = useState(article?.readingProgress ?? 0);
  const [selectedWord, setSelectedWord] = useState<SelectedWord | null>(null);
  const [selectedSentence, setSelectedSentence] = useState<string | null>(null);
  const [readingMode, setReadingMode] = useState<"word" | "sentence">("word");
  const initialProgress = useRef(article?.readingProgress ?? 0);
  const currentArticleId = article?.id;

  useEffect(() => {
    if (!currentArticleId) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      const target = progressToScrollTop(
        initialProgress.current,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      window.scrollTo({ top: target });
    });

    let saveTimer = 0;
    const handleScroll = () => {
      const nextProgress = calculateReadingProgress(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      setProgress(nextProgress);
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(
        () => updateReadingProgress(currentArticleId, nextProgress),
        500,
      );
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(saveTimer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [currentArticleId, updateReadingProgress]);

  const handleWordSelect = (
    term: string,
    offset: number,
    paragraphOffset: number,
  ) => {
    if (!article) {
      return;
    }

    setSelectedWord({
      term,
      sentence: findSentenceAtOffset(article.body, paragraphOffset + offset),
    });
  };

  if (!article) {
    return (
      <main className="placeholder-page app-main">
        <h1>找不到这篇文章</h1>
        <p>它可能尚未加入文章库，或者本地数据已经被清除。</p>
        <button
          className="button"
          onClick={() => navigate("library")}
          type="button"
        >
          返回文章库
        </button>
      </main>
    );
  }

  const paragraphs = splitParagraphsWithOffset(article.body);
  const difficulty = assessArticleDifficulty(article.body);
  const existingWord = selectedWord
    ? state.words.find(
        (word) => word.normalizedTerm === normalizeWord(selectedWord.term),
      )
    : undefined;

  return (
    <main
      className={`reader-page reader-page--${state.settings.theme} app-main`}
      style={
        {
          "--reader-font-size": `${state.settings.fontSize}px`,
          "--reader-line-height": state.settings.lineHeight,
        } as React.CSSProperties
      }
    >
      <header className="reader-heading">
        <button
          className="text-button"
          onClick={() => navigate("library")}
          type="button"
        >
          ← 返回文章库
        </button>
        <h1>{article.title}</h1>
        <p className="reader-meta">
          {article.source}，{difficulty.label}，约{" "}
          {estimateReadingMinutes(article.body)} 分钟
        </p>
        <p>{article.licenseNote}</p>
        {article.sourceUrl && (
          <a
            className="reader-origin-link"
            href={article.sourceUrl}
            rel="noreferrer"
            target="_blank"
          >
            查看原文与来源
          </a>
        )}
      </header>

      <ReaderToolbar
        mode={readingMode}
        onChangeFontSize={(fontSize) => updateSettings({ fontSize })}
        onChangeLineHeight={(lineHeight) =>
          updateSettings({ lineHeight: Number(lineHeight.toFixed(1)) })
        }
        onChangeMode={(mode) => {
          setReadingMode(mode);
          setSelectedWord(null);
          setSelectedSentence(null);
        }}
        onToggleTheme={() =>
          updateSettings({
            theme: state.settings.theme === "warm" ? "light" : "warm",
          })
        }
        progress={progress}
        settings={state.settings}
      />

      {readingMode === "sentence" && (
        <p className="sentence-mode-hint" role="status">
          句子模式：点击任意英文句子，打开 AI 翻译与结构解析。
        </p>
      )}

      <article className="reader-body" lang="en">
        {paragraphs.map((paragraph) =>
          readingMode === "word" ? (
            <p key={paragraph.offset}>
              {tokenizeEnglishText(paragraph.text).map((token) =>
                token.type === "word" ? (
                  <button
                    className="word-token"
                    key={`${paragraph.offset}-${token.offset}`}
                    onClick={() =>
                      handleWordSelect(
                        token.value,
                        token.offset,
                        paragraph.offset,
                      )
                    }
                    type="button"
                  >
                    {token.value}
                  </button>
                ) : (
                  <span key={`${paragraph.offset}-${token.offset}`}>
                    {token.value}
                  </span>
                ),
              )}
            </p>
          ) : (
            <div className="sentence-paragraph" key={paragraph.offset}>
              {splitSentencesWithOffset(
                paragraph.text,
                paragraph.offset,
              ).map((sentence) => (
                <button
                  className="sentence-token"
                  key={sentence.offset}
                  onClick={() => setSelectedSentence(sentence.text)}
                  type="button"
                >
                  {sentence.text}
                </button>
              ))}
            </div>
          ),
        )}
      </article>

      {selectedWord && (
        <WordCard
          aiConfig={{
            endpoint: state.settings.aiEndpoint,
            model: state.settings.aiModel,
            apiKey: aiApiKey,
          }}
          contextSentence={selectedWord.sentence}
          existingWord={existingWord}
          key={selectedWord.term}
          onClose={() => setSelectedWord(null)}
          onSave={(lexicon) =>
            saveWord(
              selectedWord.term,
              selectedWord.sentence,
              article,
              lexicon,
            )
          }
          term={selectedWord.term}
        />
      )}
      {selectedSentence && (
        <SentenceCard
          aiConfig={{
            endpoint: state.settings.aiEndpoint,
            model: state.settings.aiModel,
            apiKey: aiApiKey,
          }}
          key={selectedSentence}
          onClose={() => setSelectedSentence(null)}
          sentence={selectedSentence}
        />
      )}
    </main>
  );
}
