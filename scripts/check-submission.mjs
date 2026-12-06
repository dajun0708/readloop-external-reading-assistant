import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const requiredFiles = [
  "README.md",
  "LICENSE",
  "package.json",
  "package-lock.json",
  "docs/PRODUCT_SPEC.md",
  "docs/DEMO_SCRIPT.md",
  "docs/AI_USAGE.md",
  "docs/SUBMISSION_INFO.md",
  "docs/THIRD_PARTY_NOTICES.md",
  "submission/ReadLoop-demo.mp4",
  "submission/README.md",
  "docs/images/dashboard-desktop.png",
  "docs/images/content-library.png",
  "docs/images/demo-video-preview.png",
  "docs/images/learning-calendar.png",
  "docs/images/reader-word-card-desktop.png",
  "docs/images/review-complete.png",
  "edge-functions/api/ai.js",
  "edgeone.json",
  "public/data/ecdict-core.json",
  "public/data/ECDICT_LICENSE.txt",
];
const requiredReadmeSections = [
  "## 解决的问题",
  "## 已实现功能",
  "## 运行环境",
  "## 安装与启动",
  "## 本地数据与隐私",
  "## 许可证",
];
const ignoredDirectories = new Set([
  ".git",
  "node_modules",
  "dist",
  "coverage",
  "artifacts",
  ".vite",
  ".edgeone",
  "dist-worker",
  "test-results",
  "playwright-report",
]);
const scannedExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".ts",
  ".tsx",
  ".txt",
  ".yml",
  ".yaml",
]);
const secretPatterns = [
  /\bsk-[A-Za-z0-9_-]{20,}\b/,
  /\bghp_[A-Za-z0-9]{20,}\b/,
  /\bAIza[A-Za-z0-9_-]{20,}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];
const failures = [];

async function exists(relativePath) {
  try {
    await stat(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (ignoredDirectories.has(entry.name)) {
      continue;
    }

    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(absolutePath)));
    } else if (entry.isFile()) {
      files.push(absolutePath);
    }
  }

  return files;
}

for (const file of requiredFiles) {
  if (!(await exists(file))) {
    failures.push(`缺少必需文件：${file}`);
  }
}

const readme = await readFile(path.join(root, "README.md"), "utf8");
for (const section of requiredReadmeSections) {
  if (!readme.includes(section)) {
    failures.push(`README 缺少章节：${section}`);
  }
}

const files = await walk(root);
for (const file of files) {
  const relativePath = path.relative(root, file);
  const basename = path.basename(file).toLocaleLowerCase();

  if (
    basename === ".env" ||
    basename.endsWith(".pem") ||
    basename.endsWith(".key")
  ) {
    failures.push(`发现敏感文件：${relativePath}`);
    continue;
  }

  if (!scannedExtensions.has(path.extname(file).toLocaleLowerCase())) {
    continue;
  }

  const content = await readFile(file, "utf8");
  for (const pattern of secretPatterns) {
    if (pattern.test(content)) {
      failures.push(`发现疑似密钥：${relativePath}`);
      break;
    }
  }
}

if (failures.length > 0) {
  console.error("Submission check failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exitCode = 1;
} else {
  console.log("Submission check passed.");
  console.log(`Checked ${files.length} project files.`);
}
