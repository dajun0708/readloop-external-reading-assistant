import { describe, expect, it } from "vitest";
import { assessArticleDifficulty } from "./difficultyService";

describe("assessArticleDifficulty", () => {
  it("labels short, concrete sentences as beginner", () => {
    expect(
      assessArticleDifficulty("The cat sat. It was warm and bright."),
    ).toMatchObject({
      label: "初级",
      averageSentenceLength: 4,
      longWordRatio: 0,
    });
  });

  it("labels long sentences with many advanced words as advanced", () => {
    const result = assessArticleDifficulty(
      "Notwithstanding extraordinary circumstances, the meticulously constructed methodological framework substantially transformed conventional interpretations.",
    );

    expect(result.label).toBe("高级");
    expect(result.averageSentenceLength).toBeGreaterThanOrEqual(12);
    expect(result.longWordRatio).toBeGreaterThan(0.5);
  });

  it("returns a stable intermediate score", () => {
    expect(
      assessArticleDifficulty(
        "Deliberate practice requires attention. Feedback helps learners notice progress and improve their understanding over time.",
      ).label,
    ).toBe("中级");
  });
});
