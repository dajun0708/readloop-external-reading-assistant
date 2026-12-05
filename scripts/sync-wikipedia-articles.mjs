import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const outputRoot = path.join(projectRoot, "public", "content", "articles");
const apiEndpoint = "https://simple.wikipedia.org/w/api.php";
const userAgent = "ReadLoop-2026/1.0 educational article catalog";
const articlesPerCategory = 25;
const sourceMetadata = {
  name: "Simple English Wikipedia",
  url: "https://simple.wikipedia.org",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
};

const categories = [
  {
    id: "science",
    label: "科普与自然",
    description: "科学、生命、物理与地球知识",
    queries: ["science", "biology", "physics"],
    keywords: [
      { label: "科学", terms: ["science", "scientific"] },
      { label: "生物", terms: ["biology", "organism", "species"] },
      { label: "物理", terms: ["physics", "energy", "force"] },
      { label: "宇宙", terms: ["space", "planet", "star", "universe"] },
      { label: "地球", terms: ["earth", "geology", "ocean"] },
    ],
  },
  {
    id: "technology",
    label: "科技与 AI",
    description: "数字技术、计算机与人工智能",
    queries: ["technology", "computer", "artificial intelligence"],
    keywords: [
      { label: "人工智能", terms: ["artificial intelligence", "machine learning", "algorithm"] },
      { label: "计算机", terms: ["computer", "software", "program"] },
      { label: "互联网", terms: ["internet", "website", "network"] },
      { label: "创新", terms: ["invention", "innovation", "engineering"] },
      { label: "数字生活", terms: ["digital", "robot", "data"] },
    ],
  },
  {
    id: "culture",
    label: "文化与语言",
    description: "语言、文学、艺术与媒体",
    queries: ["culture", "language", "literature"],
    keywords: [
      { label: "文化", terms: ["culture", "tradition", "society"] },
      { label: "语言", terms: ["language", "grammar", "word"] },
      { label: "文学", terms: ["literature", "novel", "poem"] },
      { label: "艺术", terms: ["art", "painting", "design"] },
      { label: "音乐", terms: ["music", "song", "instrument"] },
    ],
  },
  {
    id: "society",
    label: "教育与成长",
    description: "教育、学习、心理与社会生活",
    queries: ["education", "society", "psychology"],
    keywords: [
      { label: "教育", terms: ["education", "school", "teacher"] },
      { label: "学习", terms: ["learning", "student", "study"] },
      { label: "心理", terms: ["psychology", "behavior", "memory"] },
      { label: "社会", terms: ["society", "community", "people"] },
      { label: "大学", terms: ["university", "college", "research"] },
    ],
  },
  {
    id: "business",
    label: "商业与经济",
    description: "商业、经济、金融与职业",
    queries: ["business", "economics", "money"],
    keywords: [
      { label: "经济", terms: ["economy", "economic", "market"] },
      { label: "商业", terms: ["business", "company", "trade"] },
      { label: "金融", terms: ["money", "bank", "finance"] },
      { label: "工作", terms: ["work", "job", "employment"] },
      { label: "创业", terms: ["startup", "entrepreneur", "industry"] },
    ],
  },
  {
    id: "health",
    label: "健康与生活",
    description: "医学、营养、运动与心理健康",
    queries: ["health", "medicine", "nutrition"],
    keywords: [
      { label: "健康", terms: ["health", "healthy", "disease"] },
      { label: "医学", terms: ["medicine", "medical", "doctor"] },
      { label: "营养", terms: ["nutrition", "food", "diet"] },
      { label: "心理", terms: ["mental", "psychology", "stress"] },
      { label: "运动", terms: ["exercise", "sport", "fitness"] },
    ],
  },
  {
    id: "environment",
    label: "环境与自然",
    description: "气候、能源、动物与生态",
    queries: ["environment", "climate change", "animals"],
    keywords: [
      { label: "气候", terms: ["climate", "temperature", "weather"] },
      { label: "环境", terms: ["environment", "pollution", "ecosystem"] },
      { label: "动物", terms: ["animal", "species", "wildlife"] },
      { label: "植物", terms: ["plant", "tree", "forest"] },
      { label: "能源", terms: ["energy", "solar", "electricity"] },
    ],
  },
  {
    id: "world",
    label: "世界与人物",
    description: "历史、地理、城市与人物",
    queries: ["history", "geography", "world"],
    keywords: [
      { label: "历史", terms: ["history", "century", "ancient"] },
      { label: "地理", terms: ["geography", "country", "continent"] },
      { label: "世界", terms: ["world", "international", "global"] },
      { label: "城市", terms: ["city", "town", "capital"] },
      { label: "人物", terms: ["leader", "writer", "scientist"] },
    ],
  },
];

function sleep(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

async function fetchJson(url) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": userAgent },
      });
      if (response.status === 429) {
        const retryAfter = Number(response.headers.get("retry-after"));
        const delay = Number.isFinite(retryAfter)
          ? retryAfter * 1000
          : 1800 * (attempt + 1);
        await sleep(delay);
        continue;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      if (attempt === 5) {
        throw error;
      }
      await sleep(500 * (attempt + 1));
    }
  }
}

function normalizeBody(value) {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function trimExtract(value) {
  const stopHeadings = new Set([
    "references",
    "other websites",
    "further reading",
    "related pages",
    "external links",
    "notes",
    "bibliography",
  ]);
  const paragraphs = [];
  let wordCount = 0;

  for (const rawLine of value.split(/\n+/)) {
    const line = rawLine.trim().replace(/\s+/g, " ");
    if (!line) {
      continue;
    }

    const headingKey = line.toLocaleLowerCase().replace(/[^a-z ]/g, "").trim();
    if (stopHeadings.has(headingKey)) {
      break;
    }

    const words = line.match(/[A-Za-z]+(?:[’'][A-Za-z]+)*/g) ?? [];
    if (
      words.length < 12 ||
      !/[.!?]["')\]]?$/.test(line) ||
      /^(see also|from simple english wikipedia)/i.test(line)
    ) {
      continue;
    }

    paragraphs.push(line);
    wordCount += words.length;
    if (wordCount >= 760 || paragraphs.length >= 7) {
      break;
    }
  }

  return normalizeBody(paragraphs.join("\n\n"));
}

function assessDifficulty(body) {
  const sentences = body
    .split(/[.!?]+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  const words =
    body.match(/[A-Za-z]+(?:[’'][A-Za-z]+)*/g)?.map((word) =>
      word.toLocaleLowerCase(),
    ) ?? [];
  const sentenceCount = Math.max(1, sentences.length);
  const wordCount = Math.max(1, words.length);
  const averageSentenceLength = wordCount / sentenceCount;
  const longWordRatio =
    words.filter((word) => word.length >= 9).length / wordCount;
  const score = averageSentenceLength + longWordRatio * 20;
  return score < 9 ? "初级" : score < 16 ? "中级" : "高级";
}

function buildExcerpt(body) {
  const firstParagraph = body.split("\n\n")[0].trim();
  if (firstParagraph.length <= 220) {
    return firstParagraph;
  }

  const shortened = firstParagraph.slice(0, 220);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, Math.max(80, lastSpace)).trim()}…`;
}

function isLowQualityArticle(title, body) {
  const opening = body.slice(0, 360);
  return (
    /\b(movie|film|album|song|band|tv series|tv channel|video game|footballer|actor|actress|disambiguation)\b/i.test(
      title,
    ) ||
    /^(list|timeline) of\b/i.test(title) ||
    /\b(19|20)\d{2}\b.{0,80}\b(movie|film|video game|album|television series)\b/i.test(
      opening,
    )
  );
}

function keywordsFor(category, query, content) {
  const searchable = content.toLocaleLowerCase();
  const matched = category.keywords
    .filter((keyword) =>
      keyword.terms.some((term) => searchable.includes(term)),
    )
    .map((keyword) => keyword.label);

  return [...new Set([category.label, ...matched])].slice(0, 5);
}

async function collectCategoryArticles(category, usedTitles, usedBodies) {
  const articles = [];
  const seenPages = new Set();

  for (const query of category.queries) {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      generator: "search",
      gsrsearch: query,
      gsrnamespace: "0",
      gsrlimit: "20",
      prop: "extracts|info",
      inprop: "url",
      exintro: "1",
      explaintext: "1",
      exlimit: "20",
    });
    const payload = await fetchJson(`${apiEndpoint}?${params}`);

    for (const page of payload.query?.pages ?? []) {
      if (!page.pageid || seenPages.has(page.pageid)) {
        continue;
      }
      seenPages.add(page.pageid);

      const body = trimExtract(page.extract ?? "");
      const wordCount =
        body.match(/[A-Za-z]+(?:[’'][A-Za-z]+)*/g)?.length ?? 0;
      if (wordCount < 80 || wordCount > 950) {
        continue;
      }
      if (isLowQualityArticle(page.title, body)) {
        continue;
      }

      const titleKey = page.title.toLocaleLowerCase();
      const bodyKey = body
        .toLocaleLowerCase()
        .replace(/\s+/g, " ")
        .slice(0, 300);
      if (usedTitles.has(titleKey) || usedBodies.has(bodyKey)) {
        continue;
      }
      usedTitles.add(titleKey);
      usedBodies.add(bodyKey);

      const id = `wikipedia-${page.pageid}`;
      const difficulty = assessDifficulty(body);
      const excerpt = buildExcerpt(body);
      const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));
      const keywords = keywordsFor(
        category,
        query,
        `${page.title} ${body}`,
      );
      const licenseNote =
        "Introductory excerpt from Simple English Wikipedia, licensed under CC BY-SA 4.0.";

      articles.push({
        full: {
          id,
          title: page.title,
          source: sourceMetadata.name,
          sourceUrl: page.fullurl,
          licenseNote,
          body,
          category: category.label,
          categoryId: category.id,
          keywords,
          wordCount,
          readingMinutes,
        },
        summary: {
          id,
          title: page.title,
          source: sourceMetadata.name,
          sourceUrl: page.fullurl,
          licenseNote,
          excerpt,
          category: category.label,
          categoryId: category.id,
          keywords,
          difficulty,
          wordCount,
          readingMinutes,
          contentPath: `/content/articles/${category.id}/${id}.json`,
        },
      });

      if (articles.length >= articlesPerCategory) {
        return articles;
      }
    }
    await sleep(250);
  }

  return articles;
}

async function main() {
  await rm(outputRoot, { recursive: true, force: true });
  await mkdir(outputRoot, { recursive: true });

  const summaries = [];
  const usedTitles = new Set();
  const usedBodies = new Set();

  for (const category of categories) {
    console.log(`Collecting ${category.label}...`);
    const accepted = await collectCategoryArticles(
      category,
      usedTitles,
      usedBodies,
    );

    await mkdir(path.join(outputRoot, category.id), { recursive: true });
    for (const article of accepted) {
      await writeFile(
        path.join(outputRoot, category.id, `${article.summary.id}.json`),
        `${JSON.stringify(article.full, null, 2)}\n`,
        "utf8",
      );
      summaries.push(article.summary);
    }
    console.log(`  kept ${accepted.length} articles`);
  }

  summaries.sort((left, right) =>
    left.categoryId.localeCompare(right.categoryId) ||
    left.title.localeCompare(right.title),
  );

  const index = {
    version: 1,
    generatedAt: new Date().toISOString(),
    source: sourceMetadata,
    categories: categories.map(({ id, label, description }) => ({
      id,
      label,
      description,
    })),
    articles: summaries,
  };

  await writeFile(
    path.join(outputRoot, "index.json"),
    `${JSON.stringify(index, null, 2)}\n`,
    "utf8",
  );
  console.log(`Wrote ${summaries.length} articles to ${outputRoot}`);
}

await main();
