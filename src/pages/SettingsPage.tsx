import { useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import type { ReadingTheme } from "../domain/types";
import { downloadStateExport } from "../services/exportService";
import {
  DEFAULT_AI_ENDPOINT,
  DEFAULT_AI_MODEL,
} from "../services/aiService";
import { useAppState } from "../state/useAppState";

export function SettingsPage() {
  const {
    state,
    aiApiKey,
    clearAllData,
    setAiApiKey,
    updateSettings,
  } = useAppState();
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);

  return (
    <main className="settings-page app-main">
      <header className="page-heading">
        <div>
          <p className="eyebrow">PREFERENCES & PRIVACY</p>
          <h1>设置</h1>
          <p>阅读偏好保存在本地；比赛版默认使用共享 AI 体验额度。</p>
        </div>
      </header>

      <section aria-labelledby="reading-settings-title" className="settings-section">
        <div className="settings-section-heading">
          <h2 id="reading-settings-title">阅读偏好</h2>
          <p>每次打开阅读页都会沿用这些设置。</p>
        </div>
        <div className="settings-form">
          <label className="settings-field">
            <span>
              默认字号 <strong>{state.settings.fontSize}px</strong>
            </span>
            <input
              max="28"
              min="16"
              onChange={(event) =>
                updateSettings({ fontSize: Number(event.target.value) })
              }
              step="1"
              type="range"
              value={state.settings.fontSize}
            />
          </label>
          <label className="settings-field">
            <span>默认行距</span>
            <select
              onChange={(event) =>
                updateSettings({ lineHeight: Number(event.target.value) })
              }
              value={state.settings.lineHeight}
            >
              <option value="1.6">紧凑 1.6</option>
              <option value="1.8">舒适 1.8</option>
              <option value="2">宽松 2.0</option>
              <option value="2.2">超宽 2.2</option>
            </select>
          </label>
          <fieldset className="theme-options">
            <legend>阅读主题</legend>
            {(
              [
                ["warm", "暖色纸张"],
                ["light", "清透浅色"],
              ] as Array<[ReadingTheme, string]>
            ).map(([value, label]) => (
              <label key={value}>
                <input
                  checked={state.settings.theme === value}
                  name="reading-theme"
                  onChange={() => updateSettings({ theme: value })}
                  type="radio"
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </section>

      <section aria-labelledby="ai-settings-title" className="settings-section">
        <div className="settings-section-heading">
          <h2 id="ai-settings-title">AI 体验</h2>
          <p>共享 AI 默认开启，不需要访问者填写接口或 API Key。</p>
        </div>
        <div className="settings-form">
          <div className="ai-demo-panel">
            <strong>共享体验额度已启用</strong>
            <p>
              每位访问者每天最多 20 次，每分钟最多 6 次；全站每天最多 100
              次。
            </p>
            <small>API Key 只保存在 Cloudflare 服务端，不会发送到浏览器。</small>
          </div>
          <details className="ai-advanced-settings">
            <summary>高级：使用自己的 AI 接口</summary>
            <div className="ai-advanced-fields">
              <label className="settings-field">
                <span>接口地址</span>
                <input
                  onChange={(event) =>
                    updateSettings({ aiEndpoint: event.target.value })
                  }
                  placeholder="https://api.deepseek.com/chat/completions"
                  type="url"
                  value={state.settings.aiEndpoint}
                />
              </label>
              <label className="settings-field">
                <span>模型名称</span>
                <input
                  onChange={(event) =>
                    updateSettings({ aiModel: event.target.value })
                  }
                  placeholder="deepseek-flash"
                  value={state.settings.aiModel}
                />
              </label>
              <label className="settings-field">
                <span>API Key（仅当前页面）</span>
                <input
                  autoComplete="off"
                  onChange={(event) => setAiApiKey(event.target.value)}
                  placeholder="不会保存到 localStorage"
                  type="password"
                  value={aiApiKey}
                />
              </label>
              <button
                className="button"
                onClick={() => {
                  updateSettings({
                    aiEndpoint: DEFAULT_AI_ENDPOINT,
                    aiModel: DEFAULT_AI_MODEL,
                  });
                  setAiApiKey("");
                }}
                type="button"
              >
                恢复共享体验
              </button>
            </div>
          </details>
        </div>
      </section>

      <section className="settings-section privacy-panel">
        <div className="settings-section-heading">
          <h2>本地数据与隐私</h2>
          <p>默认情况下，学习数据不会离开当前浏览器。</p>
        </div>
        <ul>
          <li>文章、生词、阅读进度和复习记录保存在浏览器 localStorage。</li>
          <li>清除浏览器站点数据会同时删除学习记录。</li>
          <li>只有你主动请求 AI 时，当前单词或句子才会经过共享代理发送给 DeepSeek。</li>
          <li>共享 API Key 不会发送到浏览器；自带 Key 也不会写入持久化存储。</li>
        </ul>
      </section>

      <section aria-labelledby="data-settings-title" className="settings-section">
        <div className="settings-section-heading">
          <h2 id="data-settings-title">数据管理</h2>
          <p>导出可用于备份；清空操作无法撤销。</p>
        </div>
        <div className="data-actions">
          <button
            className="button"
            onClick={() => downloadStateExport(state)}
            type="button"
          >
            导出学习数据
          </button>
          <button
            className="button button--danger"
            onClick={() => setIsConfirmingReset(true)}
            type="button"
          >
            清空全部数据
          </button>
        </div>
      </section>

      {isConfirmingReset && (
        <ConfirmDialog
          confirmLabel="永久清空"
          description="文章、生词、阅读进度、复习计划和打卡记录都会从当前浏览器删除。"
          onCancel={() => setIsConfirmingReset(false)}
          onConfirm={() => {
            clearAllData();
            setIsConfirmingReset(false);
          }}
          title="清空全部学习数据？"
        />
      )}
    </main>
  );
}
