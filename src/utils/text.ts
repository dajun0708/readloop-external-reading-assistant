export interface TextToken {
  type: "word" | "text";
  value: string;
  offset: number;
}

export interface ParagraphWithOffset {
  text: string;
  offset: number;
}

export interface SentenceWithOffset {
  text: string;
  offset: number;
}

const wordPattern = /[A-Za-z]+(?:[’'][A-Za-z]+)*/g;

export function tokenizeEnglishText(text: string): TextToken[] {
  const tokens: TextToken[] = [];
  let cursor = 0;

  for (const match of text.matchAll(wordPattern)) {
    const offset = match.index ?? 0;
    if (offset > cursor) {
      tokens.push({
        type: "text",
        value: text.slice(cursor, offset),
        offset: cursor,
      });
    }

    tokens.push({
      type: "word",
      value: match[0],
      offset,
    });
    cursor = offset + match[0].length;
  }

  if (cursor < text.length) {
    tokens.push({
      type: "text",
      value: text.slice(cursor),
      offset: cursor,
    });
  }

  return tokens;
}

export function splitParagraphsWithOffset(text: string): ParagraphWithOffset[] {
  const paragraphs: ParagraphWithOffset[] = [];
  const separator = /\n{2,}/g;
  let start = 0;

  for (const match of text.matchAll(separator)) {
    const end = match.index ?? 0;
    const paragraph = text.slice(start, end).trim();
    if (paragraph) {
      const leadingSpace = text.slice(start, end).search(/\S/);
      paragraphs.push({
        text: paragraph,
        offset: start + Math.max(0, leadingSpace),
      });
    }
    start = (match.index ?? 0) + match[0].length;
  }

  const finalParagraph = text.slice(start).trim();
  if (finalParagraph) {
    const leadingSpace = text.slice(start).search(/\S/);
    paragraphs.push({
      text: finalParagraph,
      offset: start + Math.max(0, leadingSpace),
    });
  }

  return paragraphs;
}

export function findSentenceAtOffset(text: string, targetOffset: number): string {
  const offset = Math.max(0, Math.min(targetOffset, text.length));
  const paragraphs = splitParagraphsWithOffset(text);
  const paragraph =
    paragraphs.find(
      (item) =>
        offset >= item.offset && offset <= item.offset + item.text.length,
    ) ?? paragraphs.find((item) => item.offset > offset);

  if (!paragraph) {
    return text.trim();
  }

  const localOffset = Math.max(
    0,
    Math.min(offset - paragraph.offset, paragraph.text.length),
  );
  const before = paragraph.text.slice(0, localOffset);
  const after = paragraph.text.slice(localOffset);
  const previousBoundary = Math.max(
    before.lastIndexOf("."),
    before.lastIndexOf("?"),
    before.lastIndexOf("!"),
  );
  const candidateEnd = after.search(/[.!?]/);
  const nextBoundary =
    candidateEnd >= 0 ? localOffset + candidateEnd + 1 : paragraph.text.length;

  let start = previousBoundary + 1;
  while (start < nextBoundary && /\s/.test(paragraph.text[start] ?? "")) {
    start += 1;
  }

  return paragraph.text.slice(start, nextBoundary).trim();
}

export function splitSentencesWithOffset(
  text: string,
  baseOffset = 0,
): SentenceWithOffset[] {
  const sentences: SentenceWithOffset[] = [];
  const pattern = /[^.!?]+[.!?]+(?:["'”’)\]]*)?|[^.!?]+$/g;

  for (const match of text.matchAll(pattern)) {
    const raw = match[0];
    const sentence = raw.trim();
    if (!sentence) {
      continue;
    }

    const leadingSpace = raw.search(/\S/);
    sentences.push({
      text: sentence,
      offset: baseOffset + (match.index ?? 0) + Math.max(0, leadingSpace),
    });
  }

  return sentences;
}
