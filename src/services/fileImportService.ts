export type ImportFileKind = "text" | "markdown" | "docx";

export interface ImportFileLike {
  name: string;
  text: () => Promise<string>;
  arrayBuffer: () => Promise<ArrayBuffer>;
}

type DocxExtractor = (input: {
  arrayBuffer: ArrayBuffer;
}) => Promise<{ value: string }>;

export function getImportFileKind(fileName: string): ImportFileKind | null {
  const extension = fileName.split(".").pop()?.toLocaleLowerCase();

  if (extension === "txt") {
    return "text";
  }
  if (extension === "md" || extension === "markdown") {
    return "markdown";
  }
  if (extension === "docx") {
    return "docx";
  }

  return null;
}

const defaultDocxExtractor: DocxExtractor = async (input) => {
  const { default: mammoth } = await import("mammoth");
  return mammoth.extractRawText(input);
};

export async function extractImportText(
  file: ImportFileLike,
  docxExtractor: DocxExtractor = defaultDocxExtractor,
): Promise<string> {
  const kind = getImportFileKind(file.name);

  if (kind === "text" || kind === "markdown") {
    return file.text();
  }

  if (kind === "docx") {
    const result = await docxExtractor({
      arrayBuffer: await file.arrayBuffer(),
    });
    return result.value;
  }

  throw new Error(
    "暂不支持旧版 .doc 或 PDF。请另存为 .docx、.txt、.md，或直接粘贴正文。",
  );
}
