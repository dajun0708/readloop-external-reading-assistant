import { describe, expect, it } from "vitest";
import {
  calculateReadingProgress,
  progressToScrollTop,
} from "./progressService";

describe("progressService", () => {
  it("returns zero when the document cannot scroll", () => {
    expect(calculateReadingProgress(0, 600, 800)).toBe(0);
  });

  it("calculates and clamps document progress", () => {
    expect(calculateReadingProgress(500, 1800, 800)).toBe(0.5);
    expect(calculateReadingProgress(2000, 1800, 800)).toBe(1);
    expect(calculateReadingProgress(-100, 1800, 800)).toBe(0);
  });

  it("converts saved progress back to a scroll position", () => {
    expect(progressToScrollTop(0.4, 1800, 800)).toBe(400);
  });
});
