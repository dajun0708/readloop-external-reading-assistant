import { describe, expect, it } from "vitest";
import {
  findSentenceAtOffset,
  splitParagraphsWithOffset,
  splitSentencesWithOffset,
  tokenizeEnglishText,
} from "./text";

describe("text utilities", () => {
  it("keeps punctuation while separating English words", () => {
    expect(tokenizeEnglishText("Don't stop — learning works!")).toEqual([
      { type: "word", value: "Don't", offset: 0 },
      { type: "text", value: " ", offset: 5 },
      { type: "word", value: "stop", offset: 6 },
      { type: "text", value: " — ", offset: 10 },
      { type: "word", value: "learning", offset: 13 },
      { type: "text", value: " ", offset: 21 },
      { type: "word", value: "works", offset: 22 },
      { type: "text", value: "!", offset: 27 },
    ]);
  });

  it("finds the sentence containing a word", () => {
    const text =
      "First sentence. Deliberate practice needs feedback. A third sentence.";
    const offset = text.indexOf("feedback");

    expect(findSentenceAtOffset(text, offset)).toBe(
      "Deliberate practice needs feedback.",
    );
  });

  it("falls back to the paragraph when punctuation is absent", () => {
    const text = "A title without punctuation";

    expect(findSentenceAtOffset(text, 4)).toBe(text);
  });

  it("preserves paragraph offsets", () => {
    expect(splitParagraphsWithOffset("One.\n\nTwo.")).toEqual([
      { text: "One.", offset: 0 },
      { text: "Two.", offset: 6 },
    ]);
  });

  it("splits sentences and preserves global offsets", () => {
    expect(
      splitSentencesWithOffset(
        "First sentence. Second sentence? Third!",
        10,
      ),
    ).toEqual([
      { text: "First sentence.", offset: 10 },
      { text: "Second sentence?", offset: 26 },
      { text: "Third!", offset: 43 },
    ]);
  });
});
