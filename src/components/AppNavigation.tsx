import { navigate } from "../hooks/useHashRoute";
import { Icon } from "./Icons";

const items = [
  { route: "home", label: "首页", icon: "home" as const },
  { route: "library", label: "文章库", icon: "library" as const },
  { route: "vocabulary", label: "生词本", icon: "words" as const },
  { route: "review", label: "复习", icon: "review" as const },
  { route: "settings", label: "设置", icon: "settings" as const },
];

function NavigationItems({
  route,
  variant,
}: {
  route: string;
  variant: "desktop" | "mobile";
}) {
  return (
    <ul className={`navigation-list navigation-list--${variant}`}>
      {items.map((item) => {
        const active =
          route === item.route || route.startsWith(`${item.route}/`);

        return (
          <li key={item.route}>
            <button
              aria-current={active ? "page" : undefined}
              className={active ? "navigation-link is-active" : "navigation-link"}
              onClick={() => navigate(item.route)}
              type="button"
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function AppNavigation({ route }: { route: string }) {
  return (
    <>
      <header className="site-header">
        <button
          className="brand"
          onClick={() => navigate("home")}
          type="button"
        >
          <span className="brand-mark" aria-hidden="true">
            R
          </span>
          <span>ReadLoop</span>
        </button>
        <NavigationItems route={route} variant="desktop" />
        <span className="phase-badge">学院版</span>
      </header>
      <nav aria-label="主要导航" className="mobile-navigation">
        <NavigationItems route={route} variant="mobile" />
      </nav>
    </>
  );
}
