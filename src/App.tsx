import { AppNavigation } from "./components/AppNavigation";
import { useHashRoute } from "./hooks/useHashRoute";
import { HomePage } from "./pages/HomePage";
import { LibraryPage } from "./pages/LibraryPage";
import { ReaderPage } from "./pages/ReaderPage";
import { ReviewPage } from "./pages/ReviewPage";
import { SettingsPage } from "./pages/SettingsPage";
import { VocabularyPage } from "./pages/VocabularyPage";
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
      return <VocabularyPage />;
    }

    if (page === "review") {
      return <ReviewPage />;
    }

    if (page === "settings") {
      return <SettingsPage />;
    }

    return <HomePage />;
  })();

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        跳到主要内容
      </a>
      <AppNavigation route={route} />
      <div className="app-content" id="main-content" tabIndex={-1}>
        {content}
      </div>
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
