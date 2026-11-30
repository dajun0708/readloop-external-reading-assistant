import { describe, expect, it } from "vitest";
import { createInitialState } from "./storage";
import { createStateExport } from "./exportService";

describe("exportService", () => {
  it("exports versioned learning data with an export timestamp", () => {
    const state = {
      ...createInitialState(),
      articles: [
        {
          id: "article-1",
          title: "A title",
          source: "ReadLoop",
          licenseNote: "Original",
          body: "A body.",
          createdAt: "2026-11-30T00:00:00.000Z",
          lastReadAt: null,
          readingProgress: 0,
        },
      ],
    };

    const exported = JSON.parse(
      createStateExport(state, new Date("2026-11-30T12:00:00.000Z")),
    );

    expect(exported).toMatchObject({
      exportedAt: "2026-11-30T12:00:00.000Z",
      application: "ReadLoop",
      data: {
        schemaVersion: 1,
        articles: state.articles,
      },
    });
    expect(exported).not.toHaveProperty("data.apiKey");
  });
});
