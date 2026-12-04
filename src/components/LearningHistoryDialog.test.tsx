import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Article, DailyRecord } from "../domain/types";
import { LearningHistoryDialog } from "./LearningHistoryDialog";

const article: Article = {
  id: "article-1",
  title: "A Quiet Morning",
  source: "ReadLoop",
  licenseNote: "Test content",
  body: "A short reading passage.",
  createdAt: "2026-10-01T08:00:00.000Z",
  lastReadAt: "2026-10-02T08:00:00.000Z",
  readingProgress: 1,
};

const records: DailyRecord[] = [
  {
    date: "2026-11-18",
    readArticleIds: [],
    reviewedWordCount: 6,
    studiedMinutes: 4,
  },
  {
    date: "2026-10-02",
    readArticleIds: ["article-1"],
    reviewedWordCount: 3,
    studiedMinutes: 8,
  },
];

describe("LearningHistoryDialog", () => {
  it("opens on the latest active month and shows its records", () => {
    render(
      <LearningHistoryDialog
        articles={[article]}
        onClose={() => undefined}
        records={records}
        today={new Date(2026, 11, 1, 10)}
      />,
    );

    expect(
      screen.getByRole("button", { name: "2026 年 11 月，1 天学习" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", { name: "2026 年 11 月" }),
    ).toBeInTheDocument();
    expect(screen.getByText("6")).toHaveTextContent("6");
    expect(screen.getByText("4")).toHaveTextContent("4");
  });

  it("switches months, shows article titles, and handles empty months", async () => {
    const user = userEvent.setup();

    render(
      <LearningHistoryDialog
        articles={[article]}
        onClose={() => undefined}
        records={records}
        today={new Date(2026, 11, 1, 10)}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "2026 年 10 月，1 天学习" }),
    );
    expect(
      screen.getByRole("heading", { name: "2026 年 10 月" }),
    ).toBeInTheDocument();
    expect(screen.getByText("A Quiet Morning")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "2026 年 12 月，0 天学习" }),
    );
    expect(
      screen.getByText("这个月还没有学习记录"),
    ).toBeInTheDocument();
  });

  it("closes from the close button", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <LearningHistoryDialog
        articles={[]}
        onClose={onClose}
        records={[]}
        today={new Date(2026, 11, 1, 10)}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "关闭学习记录" }),
    );
    expect(onClose).toHaveBeenCalledOnce();
  });
});
