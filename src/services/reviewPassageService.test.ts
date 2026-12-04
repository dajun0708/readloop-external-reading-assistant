import { describe, expect, it } from "vitest";
import { parseReviewPassage } from "./reviewPassageService";

describe("reviewPassageService", () => {
  it("parses a fenced JSON review passage and normalizes targets", () => {
    const passage = parseReviewPassage(
      [
        "```json",
        JSON.stringify({
          paragraphs: [
            {
              text:
                "Focused practice makes attention easier to sustain.",
              targetTerms: ["practice", "attention"],
            },
          ],
        }),
        "```",
      ].join("\n"),
      ["practice", "attention"],
    );

    expect(passage.paragraphs).toEqual([
      {
        text: "Focused practice makes attention easier to sustain.",
        targetTerms: ["practice", "attention"],
      },
    ]);
  });

  it("rejects passages that omit a target word", () => {
    expect(() =>
      parseReviewPassage(
        JSON.stringify({
          paragraphs: [
            {
              text: "Attention grows through practice.",
              targetTerms: ["attention"],
            },
          ],
        }),
        ["attention", "practice"],
      ),
    ).toThrow("没有覆盖全部目标词");
  });

  it("rejects model output that does not follow the schema", () => {
    expect(() =>
      parseReviewPassage('{"paragraphs": "not-an-array"}', ["attention"]),
    ).toThrow("复习短文格式不正确");
  });

  it("rejects a paragraph that claims a target without using it", () => {
    expect(() =>
      parseReviewPassage(
        JSON.stringify({
          paragraphs: [
            {
              text: "Attention grows through regular work.",
              targetTerms: ["attention", "practice"],
            },
          ],
        }),
        ["attention", "practice"],
      ),
    ).toThrow("没有实际使用目标词");
  });
});
