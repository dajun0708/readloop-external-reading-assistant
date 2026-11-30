import type { AppSettings } from "../domain/types";

interface ReaderToolbarProps {
  progress: number;
  settings: AppSettings;
  onChangeFontSize: (value: number) => void;
  onChangeLineHeight: (value: number) => void;
  onToggleTheme: () => void;
}

export function ReaderToolbar({
  progress,
  settings,
  onChangeFontSize,
  onChangeLineHeight,
  onToggleTheme,
}: ReaderToolbarProps) {
  return (
    <div className="reader-toolbar" role="toolbar" aria-label="阅读设置">
      <div className="toolbar-group">
        <span>字号</span>
        <button
          aria-label="减小字号"
          disabled={settings.fontSize <= 16}
          onClick={() => onChangeFontSize(settings.fontSize - 2)}
          type="button"
        >
          A−
        </button>
        <strong aria-live="polite">{settings.fontSize}</strong>
        <button
          aria-label="增大字号"
          disabled={settings.fontSize >= 28}
          onClick={() => onChangeFontSize(settings.fontSize + 2)}
          type="button"
        >
          A+
        </button>
      </div>
      <div className="toolbar-group">
        <span>行距</span>
        <button
          aria-label="减小行距"
          disabled={settings.lineHeight <= 1.5}
          onClick={() => onChangeLineHeight(settings.lineHeight - 0.2)}
          type="button"
        >
          紧凑
        </button>
        <button
          aria-label="增大行距"
          disabled={settings.lineHeight >= 2.2}
          onClick={() => onChangeLineHeight(settings.lineHeight + 0.2)}
          type="button"
        >
          宽松
        </button>
      </div>
      <button className="toolbar-theme" onClick={onToggleTheme} type="button">
        {settings.theme === "warm" ? "暖色纸张" : "清透浅色"}
      </button>
      <span className="toolbar-progress" aria-live="polite">
        {Math.round(progress * 100)}%
      </span>
    </div>
  );
}
