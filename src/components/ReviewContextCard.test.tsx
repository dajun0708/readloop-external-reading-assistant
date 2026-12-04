import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ReviewContextCard } from "./ReviewContextCard";

const item = {
  term: "deliberate",
  phonetic: "/dɪˈlɪbərət/",
  meaning: "深思熟虑的；有意的",
  sentence: "Deliberate practice requires attention.",
  sourceLabel: "原始语境",
};

describe("ReviewContextCard", () => {
  it("shows the complete sentence with the target word but no blank", () => {
    const { container } = render(
      <ReviewContextCard
        item={item}
        isLast={false}
        onNext={() => undefined}
        onRate={() => undefined}
        onTranslate={async () => "有意识的练习需要注意力。"}
        ratedMastery={null}
      />,
    );

    expect(container.querySelector("blockquote")?.textContent).toBe(
      "Deliberate practice requires attention.",
    );
    expect(container.textContent).not.toContain("＿＿");
    expect(
      within(container.querySelector("blockquote")!).getByText("Deliberate")
        .tagName,
    ).toBe("STRONG");
  });

  it("records a rating and reveals the meaning for a non-known word", async () => {
    const user = userEvent.setup();
    const onRate = vi.fn();
    const onNext = vi.fn();

    render(
      <ReviewContextCard
        item={item}
        isLast={false}
        onNext={onNext}
        onRate={onRate}
        onTranslate={async () => "有意识的练习需要注意力。"}
        ratedMastery="unknown"
      />,
    );

    expect(screen.getByText("深思熟虑的；有意的")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "下一词" }));
    expect(onNext).toHaveBeenCalledOnce();
    expect(onRate).not.toHaveBeenCalled();
  });

  it("offers sentence translation on demand", async () => {
    const user = userEvent.setup();

    render(
      <ReviewContextCard
        item={item}
        isLast={false}
        onNext={() => undefined}
        onRate={() => undefined}
        onTranslate={async () => "有意识的练习需要注意力。"}
        ratedMastery="fuzzy"
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "查看句子翻译" }),
    );
    expect(
      await screen.findByText("有意识的练习需要注意力。"),
    ).toBeInTheDocument();
  });
});
