# 第三方资源与许可证

## 运行时与开发工具

| 名称 | 用途 | 许可证 |
|---|---|---|
| Node.js | JavaScript 运行环境，不随仓库分发 | MIT |
| Git | 版本控制工具，不随仓库分发 | GPL-2.0 |
| npm | 依赖管理工具，不随仓库分发 | Artistic-2.0 |

## 直接项目依赖

| 名称 | 用途 | 许可证 |
|---|---|---|
| React / React DOM | 用户界面与状态渲染 | MIT |
| Phosphor Icons for React | 导航与操作图标 | MIT |
| Mammoth | 在浏览器中提取 Word `.docx` 正文 | BSD-2-Clause |
| Vite | 开发服务器与生产构建 | MIT |
| TypeScript | 类型检查与编译 | Apache-2.0 |
| Vitest | 单元测试 | MIT |
| Testing Library | React 组件与交互测试 | MIT |
| jsdom | 测试 DOM 环境 | MIT |
| csv-parse | 将 ECDICT CSV 转换为精简 JSON | MIT |
| ESLint | 静态代码检查 | MIT |
| typescript-eslint | TypeScript ESLint 集成 | MIT |
| eslint-plugin-react-hooks | React Hook 规则检查 | MIT |
| eslint-plugin-react-refresh | Fast Refresh 规则检查 | MIT |
| globals | ESLint 全局变量定义 | MIT |

准确版本记录在 `package-lock.json`。传递依赖及其许可证以 npm 包内 `LICENSE` 文件为准。

## 内容资源

- 两篇内置英文文章为 ReadLoop 项目原创教育示例。
- 少量演示词条为项目编写；通用离线英汉释义来自 ECDICT，并按 MIT License 使用。
- Geist 可变字体来自 Vercel Geist Font，按 SIL Open Font License 1.1 使用。
- 项目未内置第三方图片、付费文章或数据集。

### ECDICT 离线词典

- 项目：ECDICT — Free English to Chinese Dictionary Database
- 作者：Linwei（skywind3000）
- 来源：https://github.com/skywind3000/ECDICT
- 许可证：MIT
- 使用方式：按词频、考试标签和核心词标记筛选后生成精简 JSON，仅保留单字词条的中文释义与音标。
- 精简脚本：`scripts/build-dictionary.mjs`
- 生成文件：`public/data/ecdict-core.json`
- 许可证原文：`public/data/ECDICT_LICENSE.txt`

### Geist Font

- 项目：Geist Font
- 作者：Vercel
- 来源：https://github.com/vercel/geist-font
- 许可证：SIL Open Font License 1.1
- 使用方式：作为全站唯一的拉丁文字体，文件和许可证位于 `public/fonts/`

## AI 服务

项目仅提供可选的 OpenAI-compatible 接口调用能力，不随仓库分发任何模型或 API Key。实际使用第三方服务时，应同时遵守该服务提供方的条款和隐私政策。

