export interface ArticleDifficulty {
  label: "初级" | "中级" | "高级";
  score: number;
  averageSentenceLength: number;
  longWordRatio: number;
}

export function assessArticleDifficulty(body: string): ArticleDifficulty {
  const sentences =
    body
      .split(/[.!?]+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean) || [];
  const words =
    body.match(/[A-Za-z]+(?:[’'][A-Za-z]+)*/g)?.map((word) =>
      word.toLocaleLowerCase(),
    ) ?? [];
  const sentenceCount = Math.max(1, sentences.length);
  const wordCount = Math.max(1, words.length);
  const averageSentenceLength = Number(
    (wordCount / sentenceCount).toFixed(1),
  );
  const longWords = words.filter((word) => word.length >= 9).length;
  const longWordRatio = Number((longWords / wordCount).toFixed(2));
  const score = Number(
    (averageSentenceLength + longWordRatio * 20).toFixed(1),
  );

  return {
    label: score < 9 ? "初级" : score < 16 ? "中级" : "高级",
    score,
    averageSentenceLength,
    longWordRatio,
  };
}
