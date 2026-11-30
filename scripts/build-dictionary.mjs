import { createReadStream } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "csv-parse";

const sourcePath = process.argv[2] ?? "artifacts/ecdict.csv";
const outputPath =
  process.argv[3] ?? "public/data/ecdict-core.json";
const maxFrequencyRank = 35_000;
const wordPattern = /^[a-z][a-z'-]*$/i;
const chinesePattern = /[\u3400-\u9fff]/;
const dictionary = {};

const parser = createReadStream(path.resolve(sourcePath)).pipe(
  parse({
    columns: true,
    skip_empty_lines: true,
    relax_quotes: true,
    relax_column_count: true,
  }),
);

for await (const row of parser) {
  const word = String(row.word ?? "").trim();
  const normalized = word.toLocaleLowerCase();
  const translation = String(row.translation ?? "").trim();

  if (
    !wordPattern.test(word) ||
    !chinesePattern.test(translation) ||
    dictionary[normalized]
  ) {
    continue;
  }

  const bnc = Number(row.bnc);
  const frequency = Number(row.frq);
  const isCommon =
    (bnc > 0 && bnc <= maxFrequencyRank) ||
    (frequency > 0 && frequency <= maxFrequencyRank) ||
    Boolean(row.oxford) ||
    Number(row.collins) > 0 ||
    Boolean(String(row.tag ?? "").trim());

  if (!isCommon) {
    continue;
  }

  const meanings = translation
    .split(/\\n|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .sort((left, right) => {
      const leftNetwork = left.startsWith("[网络]");
      const rightNetwork = right.startsWith("[网络]");
      return Number(leftNetwork) - Number(rightNetwork);
    })
    .slice(0, 2)
    .map((line) => line.slice(0, 180));

  if (meanings.length === 0) {
    continue;
  }

  dictionary[normalized] = {
    term: word,
    phonetic: String(row.phonetic ?? "").trim(),
    meanings,
  };
}

await mkdir(path.dirname(path.resolve(outputPath)), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(dictionary)}\n`);
console.log(
  JSON.stringify(
    {
      sourcePath: path.resolve(sourcePath),
      outputPath: path.resolve(outputPath),
      entries: Object.keys(dictionary).length,
    },
    null,
    2,
  ),
);
