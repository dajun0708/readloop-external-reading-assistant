# ReadLoop：外刊阅读与复习助手

ReadLoop 是一个本地优先的外刊学习工具，把开放文章发现、每日推荐、语境查词、生词积累和间隔复习连接成一个完整学习闭环。

> 当前状态：学院活动 MVP 已完成，可运行、可测试、可离线保存学习数据。

开源仓库：https://github.com/dajun0708/readloop-external-reading-assistant

镜像仓库：https://cnb.cool/readloop-2026/readloop

## 项目演示

[![点击观看 ReadLoop 演示视频](docs/images/demo-video-preview.png)](submission/ReadLoop-demo.mp4)

点击预览图观看 4 分 07 秒完整演示。

## 解决的问题

许多学习者读英文文章时会频繁查词，但查过的单词没有进入后续复习，最终变成“读了很多，记住很少”。ReadLoop 不让阅读停在一次性理解，而是把值得记住的表达沉淀为可复习的学习资产：

```text
选择兴趣关键词 → 每日文章推荐 → 调整阅读体验 → 原文查词
                → 加入生词本 → 到期复习 → 阅读与打卡记录
```

## 产品截图

### 学习仪表盘

![ReadLoop 学习仪表盘桌面端](docs/images/dashboard-desktop.png)

### 开放文章库与分类筛选

![ReadLoop 开放文章库](docs/images/content-library.png)

### 阅读与语境查词

![ReadLoop 阅读与单词卡桌面端](docs/images/reader-word-card-desktop.png)

### 两阶段复习

![ReadLoop 两阶段复习](docs/images/review-complete.png)

### 年度学习日历

![ReadLoop 年度学习日历](docs/images/learning-calendar.png)

## 已实现功能

- 两篇原创内置英文示例文章。
- 内置 195 篇开放许可英语阅读材料，分为 8 个主题分类。
- 首页每日推荐 1 篇主文章和 2 篇备选文章；选择兴趣关键词后会即时调整推荐。
- 文章库支持分类、关键词、全文搜索和分批加载。
- 文章目录与正文分离，正文按需加载，便于后续扩展至更大内容规模。
- 每篇开放文章包含难度、词数、预计时间、关键词、原文链接与许可证说明。
- 粘贴文本导入，以及 `.txt`、`.md`、`.docx` 文件导入。
- 文章标题和正文校验、重复文章识别。
- 手机优先的响应式阅读页。
- 根据平均句长和长词比例标注文章难度。
- 字号、行距和暖色/浅色主题设置。
- 阅读进度自动保存和恢复。
- 点击英文单词查看音标、基础中文释义与当前原句。
- 内置按需加载的 ECDICT 高频离线英汉词库，常见词形变化可回退到基础词。
- 切换到句子模式后，可点击任意英文句子请求 AI 中文翻译和结构解析。
- 将单词、原句、来源文章和加入时间保存到生词本。
- 生词搜索、掌握度筛选、掌握度修改和二次确认删除。
- 本地日期边界下计算的间隔复习：1、3、7、14、30 天。
- 两阶段复习：先在原始完整句子中判断“陌生、模糊、熟悉”，再由 AI 把本轮单词编入新语境，通过点击陌生词做迁移复查；同一个词可重复点击，在选中与取消选中之间切换。
- 已有词在新语境中被点击时回到原始句子复判；新词自动加入生词本，并以 AI 情境句作为原始语境。
- 没有到期词时可进入自由练习。
- 阅读和复习打卡、连续学习天数和 14 天活动概览。
- 点击首页“最近学习”可查看年度 12 个月记录，并按月份查看每日阅读文章、复习词数和学习分钟。
- 学习数据导出为 JSON。
- 设置页二次确认清空本地数据。
- 默认通过 EdgeOne 服务端代理使用共享 DeepSeek 额度，访问者无需填写 API Key。
- AI 语境释义和长难句解析保留自带 Key 的高级备用模式。
- AI 未配置、超时或失败时，核心阅读与复习流程仍然可用。

## 技术栈

- React 19
- TypeScript
- Vite 8
- Vitest + Testing Library
- Phosphor Icons
- Geist 可变字体
- 原生 CSS 设计令牌和响应式布局
- 浏览器 `localStorage`
- EdgeOne Edge Functions + Blob 共享 AI 代理与配额账本
- 可选 OpenAI-compatible Chat Completions 接口

首版没有账号和学习数据云同步，降低部署成本和隐私暴露面。共享 AI
代理只保存配额计数、预算估算和不可逆的访客哈希，不保存原始 IP。

## 运行环境

- Node.js 20 或更高版本
- npm 10 或更高版本
- 现代版 Chrome、Edge 或 Firefox

查看版本：

```powershell
node --version
npm --version
```

成功标志：分别显示 Node.js 与 npm 版本号。

## 安装与启动

安装依赖会从 npm 下载项目所需软件包，只写入当前项目的 `node_modules`。

```powershell
npm install
npm run dev
```

成功标志：终端显示本地地址，通常为 `http://localhost:5173`。

生产构建：

```powershell
npm run build
npm run preview
```

成功标志：构建结束显示 `built`，preview 地址能正常打开应用。

## 质量检查

```powershell
npm run check
```

该命令依次执行：

- ESLint 代码检查。
- Vitest 全部单元与组件测试。
- TypeScript 类型检查。
- Vite 生产构建。

提交前检查材料与敏感信息：

```powershell
npm run check:submission
```

## 使用方式

1. 在首页选择感兴趣的关键词，查看今天的推荐文章。
2. 也可以打开“文章库”，按分类和关键词发现文章，或导入自己的材料。
3. 在阅读页调整字号、行距和主题。
4. 点击英文单词查看当前语境，加入生词本。
5. 到“生词本”搜索、筛选或修改掌握度。
6. 到“复习”完成到期单词；没有到期词时可自由练习。
7. 回到首页查看阅读进度和连续天数；点击“最近学习”可按月份查看全年学习档案。
8. 刷新或重新打开页面后，关键词偏好和学习数据仍保存在当前浏览器。

文件导入支持 TXT、Markdown 和 Word `.docx`。旧版 `.doc`、PDF
暂不支持，可另存为 `.docx`/TXT 或直接粘贴正文。

## AI 体验

比赛版默认请求 `/api/ai` 共享代理，访问者不需要接触 API Key。

- 每位访问者每天最多 20 次 AI 请求。
- 每位访问者每分钟最多 6 次。
- 全站每天最多 100 次。
- ReadLoop 的应用侧预算估算达到 5 元后停止调用。
- DeepSeek 使用 `deepseek-flash` 非思考模式。
- Key 只配置在 EdgeOne 服务端环境变量，不进入前端构建、localStorage 或导出文件。
- 后端只接受结构化的单词或句子任务，并限制正文大小和输出长度。
- AI 结果仅作为阅读提示，不能替代基础释义和用户判断。

“设置 → AI 体验 → 高级”保留自带 OpenAI-compatible 接口的备用模式。

## 本地数据与隐私

- 文章、阅读设置、生词、复习记录和打卡数据默认保存在浏览器 `localStorage`。
- 清除浏览器站点数据或使用设置页“清空全部数据”会删除这些记录。
- 数据导出功能生成 JSON 文件，不包含 API Key。
- 共享 AI 代理以不可逆 HMAC 哈希识别访问者，Blob 不保存原始 IP。
- 只有主动请求 AI 时，当前单词、句子或复习目标词才会经过共享代理发送给 DeepSeek。
- 两篇内置示例为项目原创；195 篇开放阅读材料来自 Simple English Wikipedia，遵循 CC BY-SA 4.0 并保留原文链接。
- 项目不包含第三方付费文章正文。

详细声明见：

- [AI 工具使用声明](docs/AI_USAGE.md)
- [参赛提交信息与成员分工](docs/SUBMISSION_INFO.md)
- [第三方资源与许可证](docs/THIRD_PARTY_NOTICES.md)

## 项目结构

```text
.
├── docs/
│   ├── PRODUCT_SPEC.md
│   ├── DEMO_SCRIPT.md
│   ├── AI_USAGE.md
│   ├── SUBMISSION_INFO.md
│   ├── THIRD_PARTY_NOTICES.md
│   └── images/
├── public/
│   └── content/
│       └── articles/
│           ├── index.json
│           └── <category>/
├── submission/
│   ├── ReadLoop-demo.mp4
│   └── README.md
├── scripts/
│   ├── check-submission.mjs
│   ├── create-demo-video.ps1
│   ├── set-deepseek-secret.ps1
│   ├── sync-wikipedia-articles.mjs
│   └── visual-check.mjs
├── src/
│   ├── components/
│   ├── data/
│   ├── domain/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   ├── state/
│   ├── styles/
│   ├── test/
│   └── utils/
├── edge-functions/
│   └── api/
│       └── ai.js
├── eslint.config.js
├── edgeone.json
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## 工程说明

- 业务日期使用本地日历日计算，避免 UTC 跨日导致复习延迟。
- 单词按小写规范化后去重；重复保存会更新语境但保留掌握度和历史。
- 存储层会过滤损坏记录，异常 localStorage 不会导致应用白屏。
- AI 请求设置了超时和可读错误，不阻塞基础流程。
- 共享 AI 配额通过 EdgeOne Blob 强一致读取，支持全站、访客和分钟级限制。
- 每次 AI 调用先预留最坏成本，再按实际 tokens 结算；服务端异常时保留保守预算记录。
- 对话框支持 Escape 关闭、初始焦点、Tab 焦点循环和关闭后焦点恢复。
- 页面在 320、390、768、1440 和 1920 像素宽度下完成浏览器验证。
- 开放文章目录在首次访问时加载，正文只在打开文章时请求。

## EdgeOne 部署

生产环境由 EdgeOne Makers 同时提供静态前端和 `/api/ai` 边缘函数。

```powershell
npm run dev:edgeone
npm run deploy:edgeone
```

DeepSeek Key 通过安全脚本配置到 EdgeOne 环境变量，不写入仓库：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\set-deepseek-secret.ps1
```

成功标志：EdgeOne 输出部署域名。中国大陆网络下，默认项目域名和部署域名
需要使用控制台生成的 3 小时预览链接；源代码提交不依赖该临时链接。

## 许可证

本项目源代码采用 MIT License，详见 [LICENSE](LICENSE)。开放阅读内容采用 CC BY-SA 4.0，每篇文章保留来源和许可证说明。第三方依赖与运行工具的许可证单独记录。

## 参赛信息

- 活动：码力同行，实践挑战｜Vibe Coding 开源实践挑战
- 赛道：原创项目
- 赛题：外刊学习助手
- 参与形式：个人
- 目标提交日期：2026-12-06

