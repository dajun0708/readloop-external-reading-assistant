import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  validateArticleInput,
  type ArticleInputErrors,
  type ArticleInput,
} from "../services/articleService";

type ImportMode = "paste" | "file";

interface ImportDialogProps {
  onClose: () => void;
  onSubmit: (input: ArticleInput) => string | null;
}

type ImportErrors = ArticleInputErrors & {
  file?: string;
  form?: string;
};

const emptyInput: ArticleInput = {
  title: "",
  source: "",
  sourceUrl: "",
  licenseNote: "",
  body: "",
};

export function ImportDialog({ onClose, onSubmit }: ImportDialogProps) {
  const titleRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<ImportMode>("paste");
  const [input, setInput] = useState<ArticleInput>(emptyInput);
  const [errors, setErrors] = useState<ImportErrors>({});

  useEffect(() => {
    titleRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const setField = (field: keyof ArticleInput, value: string) => {
    setInput((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!/\.(txt|md)$/i.test(file.name)) {
      setErrors((current) => ({
        ...current,
        file: "请选择 .txt 或 .md 文件。",
      }));
      return;
    }

    const body = await file.text();
    setInput((current) => ({
      ...current,
      title: current.title || file.name.replace(/\.(txt|md)$/i, ""),
      body,
    }));
    setErrors((current) => ({ ...current, file: "", body: "" }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateArticleInput(input);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const submissionError = onSubmit(input);
    if (submissionError) {
      setErrors((current) => ({ ...current, form: submissionError }));
    }
  };

  return (
    <div className="dialog-backdrop">
      <section
        aria-labelledby="import-title"
        aria-modal="true"
        className="dialog"
        role="dialog"
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">NEW READING</p>
            <h2 id="import-title">导入一篇文章</h2>
          </div>
          <button
            aria-label="关闭导入窗口"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <div aria-label="导入方式" className="segmented-control">
          <button
            aria-pressed={mode === "paste"}
            className={mode === "paste" ? "is-active" : ""}
            onClick={() => setMode("paste")}
            type="button"
          >
            粘贴文本
          </button>
          <button
            aria-pressed={mode === "file"}
            className={mode === "file" ? "is-active" : ""}
            onClick={() => setMode("file")}
            type="button"
          >
            上传文件
          </button>
        </div>

        <form className="import-form" onSubmit={handleSubmit}>
          {mode === "file" && (
            <label className="field">
              <span>选择文章文件</span>
              <input
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFile}
                type="file"
              />
              {errors.file && <small role="alert">{errors.file}</small>}
            </label>
          )}

          <div className="field-row">
            <label className="field">
              <span>标题</span>
              <input
                aria-invalid={Boolean(errors.title)}
                onChange={(event) => setField("title", event.target.value)}
                ref={titleRef}
                value={input.title}
              />
              {errors.title && <small role="alert">{errors.title}</small>}
            </label>
            <label className="field">
              <span>来源</span>
              <input
                onChange={(event) => setField("source", event.target.value)}
                placeholder="例如 The Economist"
                value={input.source}
              />
            </label>
          </div>

          <label className="field">
            <span>原文链接（选填）</span>
            <input
              onChange={(event) => setField("sourceUrl", event.target.value)}
              placeholder="https://"
              type="url"
              value={input.sourceUrl}
            />
          </label>

          <label className="field">
            <span>正文</span>
            <textarea
              aria-invalid={Boolean(errors.body)}
              onChange={(event) => setField("body", event.target.value)}
              placeholder="粘贴英文文章正文……"
              rows={9}
              value={input.body}
            />
            {errors.body && <small role="alert">{errors.body}</small>}
          </label>

          <label className="field">
            <span>来源与许可说明</span>
            <input
              onChange={(event) =>
                setField("licenseNote", event.target.value)
              }
              placeholder="例如：个人学习使用，已获授权"
              value={input.licenseNote}
            />
          </label>

          {errors.form && (
            <p className="form-error" role="alert">
              {errors.form}
            </p>
          )}

          <div className="dialog-actions">
            <button className="button" onClick={onClose} type="button">
              取消
            </button>
            <button className="button button--primary" type="submit">
              保存并阅读
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
