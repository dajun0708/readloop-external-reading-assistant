import { navigate } from "../hooks/useHashRoute";
import { useAppState } from "../state/useAppState";

export function ReaderPage({ articleId }: { articleId: string }) {
  const { state } = useAppState();
  const article = state.articles.find((item) => item.id === articleId);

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

  return (
    <main className="reader-page app-main">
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
      <article className="reader-body">
        {article.body.split(/\n{2,}/).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>
    </main>
  );
}
