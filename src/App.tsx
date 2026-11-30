import { AppNavigation } from "./components/AppNavigation";
import { useHashRoute } from "./hooks/useHashRoute";
import { HomePage } from "./pages/HomePage";
import { LibraryPage } from "./pages/LibraryPage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { ReaderPage } from "./pages/ReaderPage";
import { AppStateProvider } from "./state/AppStateProvider";
import "./styles/app.css";
import "./styles/layout.css";
import "./styles/pages.css";

function RoutedApp() {
  const route = useHashRoute();
  const [page, parameter] = route.split("/");

  const content = (() => {
    if (page === "home") {
      return <HomePage />;
    }

    if (page === "library") {
      return <LibraryPage />;
    }

    if (page === "reader" && parameter) {
      return <ReaderPage articleId={parameter} key={parameter} />;
    }

    if (page === "vocabulary") {
      return (
        <PlaceholderPage
          eyebrow="VOCABULARY"
          title="生词本正在准备"
          description="下一步会把阅读时收藏的词汇、原句和掌握度放进这里。"
        />
      );
    }

    if (page === "review") {
      return (
        <PlaceholderPage
          eyebrow="REVIEW"
          title="今日复习正在准备"
          description="完成生词本之后，这里会按到期时间生成复习队列。"
        />
      );
    }

    if (page === "settings") {
      return (
        <PlaceholderPage
          eyebrow="SETTINGS"
          title="设置正在准备"
          description="阅读偏好、隐私说明和数据管理会集中在这个页面。"
        />
      );
    }

    return <HomePage />;
  })();

  return (
    <div className="app-shell">
      <AppNavigation route={route} />
      <div className="app-content">{content}</div>
    </div>
  );
}

export function App() {
  return (
    <AppStateProvider>
      <RoutedApp />
    </AppStateProvider>
  );
}
