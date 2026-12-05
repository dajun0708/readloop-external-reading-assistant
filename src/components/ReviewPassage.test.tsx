import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ReviewPassage } from "./ReviewPassage";

describe("ReviewPassage", () => {
  it("turns generated words into buttons with their containing sentence", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <ReviewPassage
        onComplete={() => undefined}
        onSelect={onSelect}
        passage={{
          paragraphs: [
            {
              text:
                "Careful attention makes deliberate practice useful. A second sentence follows.",
              targetTerms: ["attention", "practice"],
            },
          ],
        }}
        reviewedTerms={new Set()}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "选择单词 attention" }),
    );

    expect(onSelect).toHaveBeenCalledWith(
      "attention",
      "Careful attention makes deliberate practice useful.",
    );
  });

  it("keeps reviewed words clickable and separates selected state from reviewed state", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <ReviewPassage
        onComplete={() => undefined}
        onSelect={onSelect}
        passage={{
          paragraphs: [
            {
              text: "Careful attention makes deliberate practice useful.",
              targetTerms: ["attention", "practice"],
            },
          ],
        }}
        reviewedTerms={new Set(["attention"])}
        selectedTerm="attention"
      />,
    );

    const selectedWord = screen.getByRole("button", {
      name: "取消选择单词 attention",
    });
    expect(selectedWord).toBeEnabled();
    expect(selectedWord).toHaveAttribute("aria-pressed", "true");

    await user.click(selectedWord);

    expect(onSelect).toHaveBeenCalledWith(
      "attention",
      "Careful attention makes deliberate practice useful.",
    );
  });
});
