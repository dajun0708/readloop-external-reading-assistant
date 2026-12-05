import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WordEntry } from "../domain/types";
import { AppStateProvider } from "../state/AppStateProvider";
import {
  createInitialState,
  saveState,
  STORAGE_KEY,
} from "../services/storage";
import { ReviewPage } from "./ReviewPage";

const { requestReviewPassage } = vi.hoisted(() => ({
  requestReviewPassage: vi.fn(),
}));

vi.mock("../services/aiService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/aiService")>();
  return {
    ...actual,
    requestReviewPassage,
  };
});

const dueWord = (
  id: string,
  term: string,
  meaning: string,
  dayOffset: number,
): WordEntry => ({
  id,
  term,
  normalizedTerm: term,
  phonetic: "",
  meaning,
  contextSentence: `${term} belongs in a meaningful sentence.`,
  articleId: "article-1",
  articleTitle: "Practice",
  mastery: "unknown",
  createdAt: "2026-12-01T00:00:00.000Z",
  dueAt: new Date(Date.now() + dayOffset * 24 * 60 * 60 * 1000).toISOString(),
  reviewedAt: null,
  reviewCount: 0,
});

describe("ReviewPage two-stage review", () => {
  beforeEach(() => {
    localStorage.clear();
    requestReviewPassage.mockClear();
    requestReviewPassage.mockResolvedValue({
      paragraphs: [
        {
          text:
            "Context gives attention and practice a useful structure.",
          targetTerms: ["attention", "practice"],
        },
      ],
    });
  });

  it("runs original-context ratings before the AI transfer passage", async () => {
    const user = userEvent.setup();
    const state = createInitialState();
    state.words = [
      dueWord("word-1", "attention", "注意力", -2),
      dueWord("word-2", "practice", "练习", -1),
      dueWord("word-3", "context", "语境", 3),
    ];
    saveState(state);

    render(
      <AppStateProvider>
        <ReviewPage />
      </AppStateProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "attention" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("＿＿")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "陌生" }));
    expect(screen.getByText("注意力")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "下一词" }));

    expect(
      screen.getByRole("heading", { name: "practice" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "熟悉" }));
    await user.click(
      screen.getByRole("button", { name: "完成原句复习" }),
    );

    expect(
      screen.getByRole("heading", { name: "原始语境复习完成" }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "开始 AI 情境复习" }),
    );

    expect(
      await screen.findByRole("heading", { name: "AI 情境复习" }),
    ).toBeInTheDocument();
    expect(requestReviewPassage).toHaveBeenCalledOnce();

    const attentionButton = screen.getByRole("button", {
      name: "选择单词 attention",
    });
    await user.click(attentionButton);
    expect(
      screen.getByRole("complementary", { name: "情境单词复查" }),
    ).toBeInTheDocument();

    await user.click(attentionButton);
    expect(
      screen.queryByRole("complementary", { name: "情境单词复查" }),
    ).not.toBeInTheDocument();

    await user.click(attentionButton);
    const contextDrawer = screen.getByRole("complementary", {
      name: "情境单词复查",
    });
    expect(
      within(contextDrawer).getByText(
        (_, element) =>
          element?.tagName === "BLOCKQUOTE" &&
          element.textContent ===
            "attention belongs in a meaningful sentence.",
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "有点模糊" }));
    const reviewedAttentionButton = screen.getByRole("button", {
      name: "选择单词 attention",
    });
    expect(reviewedAttentionButton).toBeEnabled();
    await user.click(reviewedAttentionButton);
    expect(
      screen.getByRole("complementary", { name: "情境单词复查" }),
    ).toBeInTheDocument();
    await user.click(reviewedAttentionButton);
    expect(
      screen.queryByRole("complementary", { name: "情境单词复查" }),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "选择单词 structure" }),
    );
    expect(screen.getByText("已加入生词本")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "陌生" }));

    await user.click(
      screen.getByRole("button", { name: "完成本轮复习" }),
    );
    expect(
      screen.getByRole("heading", { name: "本轮复习完成" }),
    ).toBeInTheDocument();

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      expect(stored.words).toHaveLength(4);
    });
  });
});
