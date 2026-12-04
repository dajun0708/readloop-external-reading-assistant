import { getStore } from "@edgeone/pages-blob";

const MAX_REQUEST_BYTES = 12_000;
const MAX_TERM_LENGTH = 96;
const MAX_SENTENCE_LENGTH = 3_000;
const MAX_MEANING_LENGTH = 500;
const MAX_REVIEW_WORDS = 30;
const REQUEST_BUDGET_UNITS = 35_000_000;
const TOTAL_BUDGET_UNITS = 5_000_000_000;
const DEEPSEEK_ENDPOINT = "https://api.deepseek.com/chat/completions";
const QUOTA_KEY = "state/quota.json";

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}

class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function errorResponse(error) {
  if (error instanceof ApiError) {
    return jsonResponse(
      { error: { code: error.code, message: error.message } },
      error.status,
    );
  }

  console.error("AI proxy request failed", error);
  return jsonResponse(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "AI 服务暂时不可用，请稍后重试。",
      },
    },
    500,
  );
}

function requiredString(value, label, maxLength) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, "INVALID_REQUEST", `${label} 不能为空`);
  }

  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new ApiError(
      400,
      "INVALID_REQUEST",
      `${label} 不能超过 ${maxLength} 个字符`,
    );
  }

  return normalized;
}

function parseTask(payload) {
  if (
    typeof payload !== "object" ||
    payload === null ||
    typeof payload.task !== "object" ||
    payload.task === null
  ) {
    throw new ApiError(400, "INVALID_REQUEST", "请求格式不正确");
  }

  const task = payload.task;
  if (
    task.kind !== "word" &&
    task.kind !== "sentence" &&
    task.kind !== "review-context"
  ) {
    throw new ApiError(400, "INVALID_REQUEST", "不支持的 AI 任务");
  }

  if (task.kind === "review-context") {
    if (
      !Array.isArray(task.words) ||
      task.words.length === 0 ||
      task.words.length > MAX_REVIEW_WORDS
    ) {
      throw new ApiError(
        400,
        "INVALID_REQUEST",
        `复习目标词数量必须在 1 到 ${MAX_REVIEW_WORDS} 之间`,
      );
    }

    return {
      kind: "review-context",
      words: task.words.map((word) => {
        if (typeof word !== "object" || word === null) {
          throw new ApiError(400, "INVALID_REQUEST", "复习目标词格式不正确");
        }

        return {
          term: requiredString(word.term, "目标词", MAX_TERM_LENGTH),
          meaning:
            typeof word.meaning === "string" && word.meaning.trim()
              ? requiredString(word.meaning, "目标词释义", MAX_MEANING_LENGTH)
              : "暂无基础释义",
        };
      }),
    };
  }

  const sentence = requiredString(
    task.sentence,
    "句子",
    MAX_SENTENCE_LENGTH,
  );
  if (task.kind === "sentence") {
    return { kind: "sentence", sentence };
  }

  return {
    kind: "word",
    term: requiredString(task.term, "单词", MAX_TERM_LENGTH),
    sentence,
    baseMeaning:
      typeof task.baseMeaning === "string" && task.baseMeaning.trim()
        ? requiredString(task.baseMeaning, "基础释义", MAX_MEANING_LENGTH)
        : undefined,
  };
}

function buildPrompt(task) {
  if (task.kind === "review-context") {
    return [
      "请用下面的目标词生成 1 到 4 段自然的英文情境复习短文。",
      "必须覆盖全部目标词，可以使用自然的词形变化。",
      "每段 2 到 5 句，不要把目标词堆在无关句子里。",
      "只输出 JSON，不要 Markdown 代码块或额外说明。",
      'JSON 格式：{"paragraphs":[{"text":"英文段落","targetTerms":["目标词"]}]}',
      "targetTerms 使用输入中的原词。",
      "目标词：",
      ...task.words.map((word) => `- ${word.term}：${word.meaning}`),
    ].join("\n");
  }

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

function buildSystemPrompt(task) {
  if (task.kind === "review-context") {
    return "你是英语词汇复习助手。生成短小、自然、可直接阅读的英文情境，严格按用户要求返回 JSON。";
  }

  return "你是英语阅读助教。只根据用户提供的句子解释，不编造上下文；回答简洁、明确，并提醒 AI 结果可能存在误差。";
}

function parseAnswer(payload) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    Array.isArray(payload.choices) &&
    typeof payload.choices[0]?.message?.content === "string" &&
    payload.choices[0].message.content.trim()
  ) {
    return payload.choices[0].message.content.trim();
  }

  throw new ApiError(
    502,
    "INVALID_UPSTREAM_RESPONSE",
    "AI 返回了无法识别的内容",
  );
}

function estimateCostUnits(payload) {
  const usage =
    typeof payload === "object" && payload !== null ? payload.usage : null;
  if (typeof usage !== "object" || usage === null) {
    return null;
  }

  const promptTokens =
    typeof usage.prompt_tokens === "number" ? usage.prompt_tokens : 0;
  const completionTokens =
    typeof usage.completion_tokens === "number" ? usage.completion_tokens : 0;
  const cacheHitTokens =
    typeof usage.prompt_cache_hit_tokens === "number"
      ? usage.prompt_cache_hit_tokens
      : 0;
  const cacheMissTokens =
    typeof usage.prompt_cache_miss_tokens === "number"
      ? usage.prompt_cache_miss_tokens
      : Math.max(0, promptTokens - cacheHitTokens);

  if (promptTokens <= 0 && completionTokens <= 0) {
    return null;
  }

  return (
    cacheHitTokens * 40 +
    cacheMissTokens * 2_000 +
    completionTokens * 8_000
  );
}

function chinaWindows(now) {
  const offsetMs = 8 * 60 * 60 * 1_000;
  const chinaNow = new Date(now + offsetMs);
  const year = String(chinaNow.getUTCFullYear()).padStart(4, "0");
  const month = String(chinaNow.getUTCMonth() + 1).padStart(2, "0");
  const day = String(chinaNow.getUTCDate()).padStart(2, "0");
  const hour = String(chinaNow.getUTCHours()).padStart(2, "0");
  const minute = String(chinaNow.getUTCMinutes()).padStart(2, "0");

  return {
    dayKey: `${year}${month}${day}`,
    minuteKey: `${year}${month}${day}${hour}${minute}`,
  };
}

async function hashVisitor(ip, secret, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${salt}:${ip}`),
  );

  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getQuotaStore() {
  return getStore({ name: "readloop-quota", consistency: "strong" });
}

function emptyQuotaState(dayKey) {
  return {
    dayKey,
    dailyTotal: 0,
    visitors: {},
    minutes: {},
    budgetUnits: 0,
  };
}

async function readQuotaState(store, dayKey) {
  const value = await store.get(QUOTA_KEY, { type: "json" });
  if (typeof value !== "object" || value === null) {
    return emptyQuotaState(dayKey);
  }

  const budgetUnits =
    Number.isFinite(value.budgetUnits) && value.budgetUnits >= 0
      ? value.budgetUnits
      : 0;
  if (value.dayKey !== dayKey) {
    return { ...emptyQuotaState(dayKey), budgetUnits };
  }

  return {
    dayKey,
    dailyTotal:
      Number.isFinite(value.dailyTotal) && value.dailyTotal >= 0
        ? value.dailyTotal
        : 0,
    visitors:
      typeof value.visitors === "object" && value.visitors !== null
        ? value.visitors
        : {},
    minutes:
      typeof value.minutes === "object" && value.minutes !== null
        ? value.minutes
        : {},
    budgetUnits,
  };
}

async function readRequest(request) {
  const contentType = request.headers.get("Content-Type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "请求必须使用 JSON 格式");
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
    throw new ApiError(413, "REQUEST_TOO_LARGE", "请求内容过大");
  }

  try {
    return parseTask(JSON.parse(rawBody));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new ApiError(400, "INVALID_JSON", "请求内容不是有效的 JSON");
    }
    throw error;
  }
}

async function handleAiRequest(context) {
  const { request, env } = context;
  if (request.method !== "POST") {
    return jsonResponse(
      {
        error: {
          code: "METHOD_NOT_ALLOWED",
          message: "仅支持 POST 请求",
        },
      },
      405,
      { Allow: "POST" },
    );
  }

  const apiKey = env.DEEPSEEK_API_KEY;
  const hashSecret = env.IP_HASH_SECRET;
  if (!apiKey || !hashSecret) {
    throw new ApiError(
      503,
      "SERVICE_NOT_CONFIGURED",
      "共享 AI 服务尚未完成配置。",
    );
  }

  const task = await readRequest(request);
  const store = getQuotaStore();
  const now = Date.now();
  const windows = chinaWindows(now);
  const ip =
    request.headers.get("EO-Client-IP") ??
    request.headers.get("EO-Connecting-IP") ??
    "local-visitor";
  const visitorHash = await hashVisitor(ip, hashSecret, windows.dayKey);
  const quota = await readQuotaState(store, windows.dayKey);
  const dailyTotal = quota.dailyTotal;
  const dailyVisitor = Number(quota.visitors[visitorHash] || 0);
  const minuteVisitorKey = `${windows.minuteKey}_${visitorHash}`;
  const minuteVisitor = Number(quota.minutes[minuteVisitorKey] || 0);
  const currentBudget = quota.budgetUnits;

  if (dailyTotal >= 100) {
    throw new ApiError(
      429,
      "DAILY_TOTAL_LIMIT",
      "今日全站 AI 体验额度已用完，请明天再试。",
    );
  }
  if (dailyVisitor >= 20) {
    throw new ApiError(
      429,
      "DAILY_VISITOR_LIMIT",
      "你今天的 20 次 AI 体验额度已用完，请明天再试。",
    );
  }
  if (minuteVisitor >= 6) {
    throw new ApiError(
      429,
      "MINUTE_VISITOR_LIMIT",
      "请求过于频繁，请在一分钟后再试。",
    );
  }
  if (currentBudget + REQUEST_BUDGET_UNITS > TOTAL_BUDGET_UNITS) {
    throw new ApiError(
      429,
      "BUDGET_EXHAUSTED",
      "ReadLoop 的本期 AI 体验预算已用完。",
    );
  }

  quota.dailyTotal += 1;
  quota.visitors[visitorHash] = dailyVisitor + 1;
  quota.minutes = Object.fromEntries(
    Object.entries(quota.minutes).filter(([key]) =>
      key.startsWith(windows.minuteKey),
    ),
  );
  quota.minutes[minuteVisitorKey] = minuteVisitor + 1;
  quota.budgetUnits += REQUEST_BUDGET_UNITS;
  await store.setJSON(QUOTA_KEY, quota);

  let upstreamConsumed = false;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    let upstream;

    try {
      upstream = await fetch(DEEPSEEK_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: env.DEEPSEEK_MODEL || "deepseek-flash",
          temperature: 0.2,
          max_tokens: task.kind === "review-context" ? 1200 : 800,
          thinking: { type: "disabled" },
          ...(task.kind === "review-context"
            ? { response_format: { type: "json_object" } }
            : {}),
          user_id: `readloop-${visitorHash.slice(0, 24)}`,
          messages: [
            {
              role: "system",
            content: buildSystemPrompt(task),
            },
            { role: "user", content: buildPrompt(task) },
          ],
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!upstream.ok) {
      console.error("DeepSeek request failed", upstream.status);
      throw new ApiError(
        502,
        "UPSTREAM_ERROR",
        upstream.status === 402
          ? "AI 服务余额不足，请联系项目维护者。"
          : "AI 服务暂时不可用，请稍后重试。",
      );
    }

    upstreamConsumed = true;
    const payload = await upstream.json();
    const actualCost = estimateCostUnits(payload);
    if (actualCost !== null) {
      const latest = await readQuotaState(store, windows.dayKey);
      const settled = Math.max(
        0,
        latest.budgetUnits - REQUEST_BUDGET_UNITS + actualCost,
      );
      latest.budgetUnits = settled;
      await store.setJSON(QUOTA_KEY, latest);
      if (settled >= TOTAL_BUDGET_UNITS * 0.8) {
        console.warn("ReadLoop AI budget has reached 80% or more", {
          usedPercent: Math.round((settled / TOTAL_BUDGET_UNITS) * 100),
        });
      }
    }

    const answer = parseAnswer(payload);
    return jsonResponse({ answer });
  } catch (error) {
    if (!upstreamConsumed) {
      const latest = await readQuotaState(store, windows.dayKey);
      latest.budgetUnits = Math.max(
        0,
        latest.budgetUnits - REQUEST_BUDGET_UNITS,
      );
      await store.setJSON(QUOTA_KEY, latest);
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError(504, "UPSTREAM_TIMEOUT", "AI 响应超时，请稍后重试。");
    }
    throw error;
  }
}

export async function onRequest(context) {
  try {
    return await handleAiRequest(context);
  } catch (error) {
    return errorResponse(error);
  }
}
