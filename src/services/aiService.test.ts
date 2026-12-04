import { describe, expect, it, vi } from "vitest";
import {
  requestAiExplanation,
  requestReviewPassage,
} from "./aiService";

const config = {
  endpoint: "https://api.example.com/v1/chat/completions",
  model: "demo-model",
  apiKey: "session-key",
};

describe("aiService", () => {
  it("sends a minimal contextual word request and parses the answer", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: "这里的 deliberate 表示“有意识的”。",
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const answer = await requestAiExplanation(
      {
        kind: "word",
        term: "deliberate",
        sentence: "Deliberate practice requires attention.",
      },
      config,
      fetchMock,
    );

    expect(answer).toBe("这里的 deliberate 表示“有意识的”。");
    const request = fetchMock.mock.calls[0];
    expect(request[0]).toBe(config.endpoint);
    expect(JSON.parse(String(request[1]?.body))).toMatchObject({
      model: "demo-model",
      messages: [
        { role: "system" },
        {
          role: "user",
          content: expect.stringContaining(
            "Deliberate practice requires attention.",
          ),
        },
      ],
    });
    expect(request[1]?.headers).toMatchObject({
      Authorization: "Bearer session-key",
    });
  });

  it("rejects missing configuration before making a request", async () => {
    const fetchMock = vi.fn<typeof fetch>();

    await expect(
      requestAiExplanation(
        {
          kind: "sentence",
          sentence: "A rather complex sentence.",
        },
        { endpoint: "", model: "", apiKey: "" },
        fetchMock,
      ),
    ).rejects.toThrow("请先在设置中填写 AI 接口、模型和 API Key");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a readable error for an unauthorized response", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response("", { status: 401 }),
    );

    await expect(
      requestAiExplanation(
        { kind: "sentence", sentence: "A sentence." },
        config,
        fetchMock,
      ),
    ).rejects.toThrow("AI 服务拒绝了本次请求，请检查接口和密钥");
  });

  it("disables thinking mode for DeepSeek to keep reading help responsive", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(
        JSON.stringify({
          choices: [{ message: { content: "这是一个简短解释。" } }],
        }),
        { status: 200 },
      ),
    );

    await requestAiExplanation(
      { kind: "sentence", sentence: "A sentence." },
      {
        endpoint: "https://api.deepseek.com/chat/completions",
        model: "deepseek-flash",
        apiKey: "key",
      },
      fetchMock,
    );

    const requestBody = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(requestBody.thinking).toEqual({ type: "disabled" });
  });

  it("uses the shared proxy without sending an API key", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(JSON.stringify({ answer: "共享解析。" }), { status: 200 }),
    );

    const answer = await requestAiExplanation(
      { kind: "sentence", sentence: "A shared request." },
      {
        endpoint: "/api/ai",
        model: "deepseek-flash",
        apiKey: "",
      },
      fetchMock,
    );

    expect(answer).toBe("共享解析。");
    expect(fetchMock.mock.calls[0][0]).toBe("/api/ai");
    expect(fetchMock.mock.calls[0][1]?.headers).toEqual({
      "Content-Type": "application/json",
    });
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      task: { kind: "sentence", sentence: "A shared request." },
    });
  });

  it("shows the proxy quota message to the reader", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () =>
        new Response(
          JSON.stringify({
            error: {
              code: "DAILY_VISITOR_LIMIT",
              message: "你今天的 20 次 AI 体验额度已用完，请明天再试。",
            },
          }),
          { status: 429 },
        ),
    );

    await expect(
      requestAiExplanation(
        { kind: "sentence", sentence: "A limited request." },
        {
          endpoint: "/api/ai",
          model: "deepseek-flash",
          apiKey: "",
        },
        fetchMock,
      ),
    ).rejects.toThrow("你今天的 20 次 AI 体验额度已用完");
  });

  it("requests and validates a shared review passage", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(
        JSON.stringify({
          answer: JSON.stringify({
            paragraphs: [
              {
                text:
                  "Careful attention makes deliberate practice more useful.",
                targetTerms: ["attention", "practice"],
              },
            ],
          }),
        }),
        { status: 200 },
      ),
    );

    const passage = await requestReviewPassage(
      [
        { term: "attention", meaning: "注意力" },
        { term: "practice", meaning: "练习" },
      ],
      {
        endpoint: "/api/ai",
        model: "deepseek-flash",
        apiKey: "",
      },
      fetchMock,
    );

    expect(passage.paragraphs[0]?.targetTerms).toEqual([
      "attention",
      "practice",
    ]);
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body).toMatchObject({
      task: {
        kind: "review-context",
        words: [
          { term: "attention", meaning: "注意力" },
          { term: "practice", meaning: "练习" },
        ],
      },
    });
  });
});
