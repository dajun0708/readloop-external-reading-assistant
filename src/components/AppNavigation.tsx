import { useEffect, useState } from "react";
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
  onNavigate,
}: {
  route: string;
  variant: "desktop" | "mobile";
  onNavigate: (route: string) => void;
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
              onClick={() => onNavigate(item.route)}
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
  const [menuRoute, setMenuRoute] = useState<string | null>(null);
  const isMenuOpen = menuRoute === route;

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuRoute(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMenuOpen]);

  const goTo = (destination: string) => {
    navigate(destination);
    setMenuRoute(null);
  };

  return (
    <>
      <header className="site-header">
        <button className="brand" onClick={() => goTo("home")} type="button">
          <span className="brand-mark" aria-hidden="true">
            R
          </span>
          <span>ReadLoop</span>
        </button>
        <NavigationItems
          onNavigate={goTo}
          route={route}
          variant="desktop"
        />
        <div className="header-actions">
          <span className="phase-badge">学院版</span>
          <button
            aria-controls="mobile-navigation"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "关闭导航" : "打开导航"}
            className="menu-toggle"
            onClick={() =>
              setMenuRoute((current) => (current === route ? null : route))
            }
            type="button"
          >
            <Icon name={isMenuOpen ? "close" : "menu"} size={22} />
          </button>
        </div>
      </header>
      {isMenuOpen && (
        <div
          aria-label="主要导航"
          aria-modal="true"
          className="mobile-navigation"
          id="mobile-navigation"
          role="dialog"
        >
          <div className="mobile-navigation-panel">
            <div className="mobile-navigation-heading">
              <span>前往</span>
              <button
                aria-label="关闭导航"
                className="icon-button"
                onClick={() => setMenuRoute(null)}
                type="button"
              >
                <Icon name="close" size={22} />
              </button>
            </div>
            <NavigationItems
              onNavigate={goTo}
              route={route}
              variant="mobile"
            />
          </div>
        </div>
      )}
    </>
  );
}
