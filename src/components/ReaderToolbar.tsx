import type { AppSettings } from "../domain/types";

interface ReaderToolbarProps {
  progress: number;
  settings: AppSettings;
  mode: "word" | "sentence";
  onChangeFontSize: (value: number) => void;
  onChangeLineHeight: (value: number) => void;
  onChangeMode: (mode: "word" | "sentence") => void;
  onToggleTheme: () => void;
}

export function ReaderToolbar({
  progress,
  settings,
  mode,
  onChangeFontSize,
  onChangeLineHeight,
  onChangeMode,
  onToggleTheme,
}: ReaderToolbarProps) {
  return (
    <div className="reader-toolbar" role="toolbar" aria-label="阅读设置">
      <div className="toolbar-group">
        <button
          aria-pressed={mode === "word"}
          className={mode === "word" ? "is-active" : ""}
          onClick={() => onChangeMode("word")}
          type="button"
        >
          单词
        </button>
        <button
          aria-pressed={mode === "sentence"}
          className={mode === "sentence" ? "is-active" : ""}
          onClick={() => onChangeMode("sentence")}
          type="button"
        >
          句子
        </button>
      </div>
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
      <button
        aria-label={`切换阅读主题，当前为${
          settings.theme === "warm" ? "暖色纸张" : "清透浅色"
        }`}
        className="toolbar-theme"
        onClick={onToggleTheme}
        type="button"
      >
        主题：{settings.theme === "warm" ? "暖色纸张" : "清透浅色"}
      </button>
      <span
        aria-live="polite"
        className="toolbar-progress"
        title="当前文章阅读进度"
      >
        <small>阅读进度</small>
        <strong>{Math.round(progress * 100)}%</strong>
      </span>
    </div>
  );
}
