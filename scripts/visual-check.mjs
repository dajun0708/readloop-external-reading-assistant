import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const edgePath =
  process.env.EDGE_PATH ??
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const appUrl = process.env.APP_URL ?? "http://127.0.0.1:5173/";
const width = Number(process.env.VIEWPORT_WIDTH ?? 390);
const height = Number(process.env.VIEWPORT_HEIGHT ?? 844);
const clickText = process.env.CLICK_TEXT ?? "";
const clickTextAfter = process.env.CLICK_TEXT_AFTER ?? "";
const clickTextAfter2 = process.env.CLICK_TEXT_AFTER_2 ?? "";
const clickTextAfter3 = process.env.CLICK_TEXT_AFTER_3 ?? "";
const clickTexts = process.env.CLICK_TEXTS
  ? process.env.CLICK_TEXTS.split("|||").filter(Boolean)
  : [clickText, clickTextAfter, clickTextAfter2, clickTextAfter3].filter(
      Boolean,
    );
const clickAriaLabel = process.env.CLICK_ARIA_LABEL ?? "";
const waitAfterClicks = Number(process.env.WAIT_AFTER_CLICKS_MS ?? 400);
const scrollY = Number(process.env.SCROLL_Y ?? 0);
const screenshotName =
  process.env.SCREENSHOT_NAME ?? `home-${width}x${height}.png`;
const seedStateFile = process.env.SEED_STATE_FILE ?? "";
const seedRoute = process.env.SEED_ROUTE ?? "";
const debugPort = 9300 + Math.floor(Math.random() * 400);
const profileDir = path.join(
  tmpdir(),
  `readloop-visual-check-${process.pid}-${Date.now()}`,
);

const browser = spawn(
  edgePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profileDir}`,
    "about:blank",
  ],
  { stdio: "ignore", windowsHide: true },
);

const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

async function waitForDebugTarget() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(
        `http://127.0.0.1:${debugPort}/json/new`,
        { method: "PUT" },
      );

      if (response.ok) {
        return response.json();
      }
    } catch {
      // Edge is still starting.
    }

    await sleep(100);
  }

  throw new Error("Edge DevTools endpoint did not become ready.");
}

function connect(webSocketUrl) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(webSocketUrl);
    const pending = new Map();
    const runtimeErrors = [];
    let requestId = 0;

    socket.addEventListener("open", () => {
      resolve({
        send(method, params = {}) {
          requestId += 1;
          const id = requestId;

          return new Promise((requestResolve, requestReject) => {
            pending.set(id, { resolve: requestResolve, reject: requestReject });
            socket.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          socket.close();
        },
        getRuntimeErrors() {
          return runtimeErrors;
        },
      });
    });

    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data.toString());

      if (message.method === "Runtime.exceptionThrown") {
        runtimeErrors.push(
          message.params?.exceptionDetails?.text ?? "Unhandled exception",
        );
      }

      if (
        message.method === "Runtime.consoleAPICalled" &&
        message.params?.type === "error"
      ) {
        runtimeErrors.push("console.error");
      }

      if (
        message.method === "Log.entryAdded" &&
        message.params?.entry?.level === "error"
      ) {
        runtimeErrors.push(message.params.entry.text ?? "Browser log error");
      }

      const callback = pending.get(message.id);

      if (!callback) {
        return;
      }

      pending.delete(message.id);
      if (message.error) {
        callback.reject(new Error(message.error.message));
      } else {
        callback.resolve(message.result);
      }
    });

    socket.addEventListener("error", () => {
      reject(new Error("Could not connect to Edge DevTools."));
    });
  });
}

async function waitForApp(client) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const result = await client.send("Runtime.evaluate", {
      expression:
        "document.readyState === 'complete' && Boolean(document.querySelector('.app-shell'))",
      returnByValue: true,
    });

    if (result.result.value === true) {
      return;
    }

    await sleep(100);
  }

  throw new Error("Application did not render in the browser.");
}

let client;

try {
  const target = await waitForDebugTarget();
  client = await connect(target.webSocketDebuggerUrl);
  await client.send("Page.enable");
  await client.send("Runtime.enable");
  await client.send("Log.enable");
  await client.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await client.send("Page.navigate", { url: appUrl });
  await waitForApp(client);

  if (seedStateFile) {
    const seededState = await readFile(path.resolve(seedStateFile), "utf8");
    await client.send("Runtime.evaluate", {
      expression: `(() => {
        localStorage.setItem("readloop:state:v1", ${JSON.stringify(seededState)});
        ${seedRoute ? `window.location.hash = ${JSON.stringify(seedRoute)};` : ""}
        window.location.reload();
      })()`,
      awaitPromise: true,
    });
    await sleep(500);
    await waitForApp(client);
  }

  for (const label of clickTexts) {
    await client.send("Runtime.evaluate", {
      expression: `(() => {
        const button = Array.from(document.querySelectorAll("button")).find(
          (item) => item.textContent?.includes(${JSON.stringify(label)})
        );
        if (!button) throw new Error("Button not found: ${label}");
        button.click();
      })()`,
      awaitPromise: true,
    });
    await sleep(waitAfterClicks);
  }

  if (clickAriaLabel) {
    await client.send("Runtime.evaluate", {
      expression: `(() => {
        const button = Array.from(document.querySelectorAll("button")).find(
          (item) => item.getAttribute("aria-label") === ${JSON.stringify(clickAriaLabel)}
        );
        if (!button) throw new Error("Button not found: ${clickAriaLabel}");
        button.click();
      })()`,
      awaitPromise: true,
    });
    await sleep(waitAfterClicks);
  }

  if (process.env.UPLOAD_FILE) {
    await client.send("DOM.enable");
    const documentNode = await client.send("DOM.getDocument");
    const inputNode = await client.send("DOM.querySelector", {
      nodeId: documentNode.root.nodeId,
      selector: 'input[type="file"]',
    });
    if (!inputNode.nodeId) {
      throw new Error("File input was not found.");
    }
    await client.send("DOM.setFileInputFiles", {
      nodeId: inputNode.nodeId,
      files: [path.resolve(process.env.UPLOAD_FILE)],
    });
    await sleep(1200);
  }

  if (process.env.RELOAD_AFTER_CLICKS === "true") {
    await client.send("Page.reload");
    await waitForApp(client);
    await sleep(250);
  }

  if (scrollY > 0) {
    await client.send("Runtime.evaluate", {
      expression: `window.scrollTo({ top: ${scrollY}, behavior: "instant" })`,
      awaitPromise: true,
    });
    await sleep(250);
  }

  const metrics = await client.send("Runtime.evaluate", {
    expression: `JSON.stringify({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      hasOverflow: document.documentElement.scrollWidth > window.innerWidth,
      heading: document.querySelector("h1")?.innerText,
      status: document.querySelector('[role="status"]')?.innerText,
      location: window.location.hash,
      selectedWord: document.querySelector('.word-drawer h2')?.innerText ?? null,
      wordMeanings: Array.from(document.querySelectorAll('.word-meanings li')).map((item) => item.textContent),
      selectedSentence: document.querySelector('.selected-sentence')?.textContent ?? null,
      saveButton: document.querySelector('.word-save-button')?.textContent ?? null,
      aiFeedback: document.querySelector('.ai-feedback')?.textContent ?? null,
      readerBackground: document.querySelector('.reader-page') ? getComputedStyle(document.querySelector('.reader-page')).backgroundColor : null,
      importedTitle: document.querySelector('input[data-autofocus]')?.value ?? null,
      importedBodyLength: document.querySelector('textarea')?.value?.length ?? 0,
      reviewWord: document.querySelector('.review-card h2')?.innerText ?? null,
      reviewCounter: document.querySelector('.review-counter')?.innerText ?? null,
      reviewComplete: document.querySelector('.review-complete h2')?.innerText ?? null,
      persistedArticles: JSON.parse(localStorage.getItem("readloop:state:v1") || "{}")?.articles?.length ?? 0,
      persistedWords: JSON.parse(localStorage.getItem("readloop:state:v1") || "{}")?.words?.length ?? 0,
      todayReviews: JSON.parse(localStorage.getItem("readloop:state:v1") || "{}")?.records?.[0]?.reviewedWordCount ?? 0
    })`,
    returnByValue: true,
  });

  await mkdir("artifacts", { recursive: true });
  const screenshot = await client.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
  });
  const screenshotPath = path.resolve("artifacts", screenshotName);
  await writeFile(screenshotPath, Buffer.from(screenshot.data, "base64"));

  const parsedMetrics = JSON.parse(metrics.result.value);
  const runtimeErrors = client.getRuntimeErrors();
  console.log(
    JSON.stringify(
      { ...parsedMetrics, runtimeErrors, screenshotPath },
      null,
      2,
    ),
  );

  if (parsedMetrics.hasOverflow || runtimeErrors.length > 0) {
    process.exitCode = 1;
  }
} finally {
  client?.close();
  browser.kill();
}
