import { tokenizeEnglishText } from "../utils/text";
import {
  normalizeWord,
  wordFormCandidates,
} from "./vocabularyService";

export interface ReviewPassageParagraph {
  text: string;
  targetTerms: string[];
}

export interface ReviewPassage {
  paragraphs: ReviewPassageParagraph[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractJsonObject(content: string): string {
  const withoutFence = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  const start = withoutFence.indexOf("{");
  const end = withoutFence.lastIndexOf("}");

  if (start < 0 || end <= start) {
    throw new Error("复习短文格式不正确，请稍后重试");
  }

  return withoutFence.slice(start, end + 1);
}

export function parseReviewPassage(
  content: string,
  targetTerms: string[],
): ReviewPassage {
  const normalizedTargets = new Set(
    targetTerms.map((term) => normalizeWord(term)).filter(Boolean),
  );
  let parsed: unknown;

  try {
    parsed = JSON.parse(extractJsonObject(content)) as unknown;
  } catch (error) {
    if (error instanceof Error && error.message.includes("复习短文")) {
      throw error;
    }
    throw new Error("复习短文格式不正确，请稍后重试", { cause: error });
  }

  if (!isRecord(parsed) || !Array.isArray(parsed.paragraphs)) {
    throw new Error("复习短文格式不正确，请稍后重试");
  }

  if (parsed.paragraphs.length === 0 || parsed.paragraphs.length > 6) {
    throw new Error("复习短文段落数量不正确，请稍后重试");
  }

  const coveredTerms = new Set<string>();
  const paragraphs = parsed.paragraphs.map((paragraph) => {
    if (!isRecord(paragraph) || typeof paragraph.text !== "string") {
      throw new Error("复习短文格式不正确，请稍后重试");
    }

    const text = paragraph.text.trim();
    if (!text || text.length > 1_800) {
      throw new Error("复习短文段落长度不正确，请稍后重试");
    }

    if (!Array.isArray(paragraph.targetTerms)) {
      throw new Error("复习短文格式不正确，请稍后重试");
    }

    const targetTermsInParagraph = [
      ...new Set(
        paragraph.targetTerms
          .filter((term): term is string => typeof term === "string")
          .map((term) => normalizeWord(term))
          .filter((term) => normalizedTargets.has(term)),
      ),
    ];
    const usedForms = new Set(
      tokenizeEnglishText(text)
        .filter((token) => token.type === "word")
        .flatMap((token) => wordFormCandidates(token.value)),
    );
    if (targetTermsInParagraph.some((term) => !usedForms.has(term))) {
      throw new Error("复习短文没有实际使用目标词，请重新生成");
    }

    targetTermsInParagraph.forEach((term) => coveredTerms.add(term));
    return { text, targetTerms: targetTermsInParagraph };
  });

  if ([...normalizedTargets].some((term) => !coveredTerms.has(term))) {
    throw new Error("复习短文没有覆盖全部目标词，请重新生成");
  }

  return { paragraphs };
}
