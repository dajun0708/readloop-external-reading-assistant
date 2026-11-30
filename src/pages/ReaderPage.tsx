import { useEffect, useRef, useState } from "react";
import { ReaderToolbar } from "../components/ReaderToolbar";
import { navigate } from "../hooks/useHashRoute";
import {
  calculateReadingProgress,
  progressToScrollTop,
} from "../services/progressService";
import { useAppState } from "../state/useAppState";
import {
  findSentenceAtOffset,
  splitParagraphsWithOffset,
  tokenizeEnglishText,
} from "../utils/text";

interface SelectedWord {
  term: string;
  sentence: string;
}

export function ReaderPage({ articleId }: { articleId: string }) {
  const { state, updateReadingProgress, updateSettings } = useAppState();
  const article = state.articles.find((item) => item.id === articleId);
  const [progress, setProgress] = useState(article?.readingProgress ?? 0);
  const [selectedWord, setSelectedWord] = useState<SelectedWord | null>(null);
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
        <p className="eyebrow">READER</p>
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
        <p className="eyebrow">{article.source}</p>
        <h1>{article.title}</h1>
        <p>{article.licenseNote}</p>
      </header>

      <ReaderToolbar
        onChangeFontSize={(fontSize) => updateSettings({ fontSize })}
        onChangeLineHeight={(lineHeight) =>
          updateSettings({ lineHeight: Number(lineHeight.toFixed(1)) })
        }
        onToggleTheme={() =>
          updateSettings({
            theme: state.settings.theme === "warm" ? "light" : "warm",
          })
        }
        progress={progress}
        settings={state.settings}
      />

      <article className="reader-body">
        {paragraphs.map((paragraph) => (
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
        ))}
      </article>

      {selectedWord && (
        <aside
          aria-label={`单词 ${selectedWord.term}`}
          className="word-drawer"
        >
          <div>
            <p className="eyebrow">SELECTED WORD</p>
            <h2>{selectedWord.term}</h2>
            <blockquote>{selectedWord.sentence}</blockquote>
            <p className="word-drawer-note">
              基础释义和生词保存将在下一个功能切片中接入。
            </p>
          </div>
          <button
            aria-label="关闭单词卡片"
            className="icon-button"
            onClick={() => setSelectedWord(null)}
            type="button"
          >
            ×
          </button>
        </aside>
      )}
    </main>
  );
}
