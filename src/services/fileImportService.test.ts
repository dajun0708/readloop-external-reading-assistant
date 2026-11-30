import { describe, expect, it, vi } from "vitest";
import { extractImportText, getImportFileKind } from "./fileImportService";

describe("fileImportService", () => {
  it("recognizes supported text and Word files", () => {
    expect(getImportFileKind("article.txt")).toBe("text");
    expect(getImportFileKind("article.md")).toBe("markdown");
    expect(getImportFileKind("article.docx")).toBe("docx");
    expect(getImportFileKind("article.doc")).toBeNull();
    expect(getImportFileKind("article.pdf")).toBeNull();
  });

  it("reads plain text and Markdown directly", async () => {
    const file = {
      name: "article.md",
      text: vi.fn(async () => "# Heading\n\nArticle body."),
      arrayBuffer: vi.fn(),
    };

    await expect(extractImportText(file)).resolves.toBe(
      "# Heading\n\nArticle body.",
    );
    expect(file.arrayBuffer).not.toHaveBeenCalled();
  });

  it("extracts text from a docx file", async () => {
    const extractor = vi.fn(async () => ({ value: "Word article body." }));
    const file = {
      name: "article.docx",
      text: vi.fn(),
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8)),
    };

    await expect(extractImportText(file, extractor)).resolves.toBe(
      "Word article body.",
    );
    expect(extractor).toHaveBeenCalledOnce();
  });

  it("explains unsupported legacy Word files", async () => {
    const file = {
      name: "article.doc",
      text: vi.fn(),
      arrayBuffer: vi.fn(),
    };

    await expect(extractImportText(file)).rejects.toThrow(
      "暂不支持旧版 .doc 或 PDF",
    );
  });
});
