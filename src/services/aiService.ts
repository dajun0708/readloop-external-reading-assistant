export interface AiConfig {
  endpoint: string;
  model: string;
  apiKey: string;
}

export const DEFAULT_AI_ENDPOINT = "/api/ai";
export const DEFAULT_AI_MODEL = "deepseek-flash";

export type AiTask =
  | {
      kind: "word";
      term: string;
      sentence: string;
      baseMeaning?: string;
    }
  | {
      kind: "sentence";
      sentence: string;
    };

function buildUserPrompt(task: AiTask): string {
  if (task.kind === "word") {
    return [
      `单词：${task.term}`,
      task.baseMeaning ? `基础释义：${task.baseMeaning}` : "",
      `所在句子：${task.sentence}`,
      "请解释这个单词在当前句子中的具体含义和语气，不超过 120 个汉字。",
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    `句子：${task.sentence}`,
    "请先用自然中文翻译整句，再拆解句子主干、从句和关键修饰关系，总长度不超过 220 个汉字。",
  ].join("\n");
}

function parseContent(payload: unknown): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "choices" in payload &&
    Array.isArray(payload.choices)
  ) {
    const first = payload.choices[0];
    if (
      typeof first === "object" &&
      first !== null &&
      "message" in first &&
      typeof first.message === "object" &&
      first.message !== null &&
      "content" in first.message &&
      typeof first.message.content === "string"
    ) {
      return first.message.content.trim();
    }
  }

  throw new Error("AI 返回了无法识别的内容，请稍后重试");
}

function parseProxyContent(payload: unknown): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "answer" in payload &&
    typeof payload.answer === "string" &&
    payload.answer.trim()
  ) {
    return payload.answer.trim();
  }

  throw new Error("AI 返回了无法识别的内容，请稍后重试");
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as unknown;
    if (
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "object" &&
      payload.error !== null &&
      "message" in payload.error &&
      typeof payload.error.message === "string" &&
      payload.error.message.trim()
    ) {
      return payload.error.message.trim();
    }
  } catch {
    return `AI 请求失败（HTTP ${response.status}）`;
  }

  return `AI 请求失败（HTTP ${response.status}）`;
}

export async function requestAiExplanation(
  task: AiTask,
  config: AiConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const endpoint = config.endpoint.trim();
  const isSharedProxy = endpoint === DEFAULT_AI_ENDPOINT;

  if (
    !endpoint ||
    (!isSharedProxy && (!config.model.trim() || !config.apiKey.trim()))
  ) {
    throw new Error("请先在设置中填写 AI 接口、模型和 API Key");
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20_000);

  try {
    const requestBody: Record<string, unknown> = isSharedProxy
      ? { task }
      : {
          model: config.model.trim(),
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content:
                "你是英语阅读助教。只根据用户提供的句子解释，不编造上下文；回答简洁、明确，并提醒 AI 结果可能存在误差。",
            },
            {
              role: "user",
              content: buildUserPrompt(task),
            },
          ],
          ...(endpoint.includes("api.deepseek.com")
            ? { thinking: { type: "disabled" } }
            : {}),
        };

    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(!isSharedProxy
          ? { Authorization: `Bearer ${config.apiKey.trim()}` }
          : {}),
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    if (response.status === 401 || response.status === 403) {
      throw new Error("AI 服务拒绝了本次请求，请检查接口和密钥");
    }

    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }

    const payload = (await response.json()) as unknown;
    const content = isSharedProxy
      ? parseProxyContent(payload)
      : parseContent(payload);
    if (!content) {
      throw new Error("AI 没有返回有效内容，请稍后重试");
    }

    return content;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("AI 请求超时，请检查网络或稍后重试", {
        cause: error,
      });
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error("AI 请求失败，请稍后重试", { cause: error });
  } finally {
    window.clearTimeout(timeout);
  }
}
