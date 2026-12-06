# ReadLoop 参赛提交信息

## 基本信息

- 活动：码力同行，实践挑战｜Vibe Coding 开源实践挑战
- 赛道：原创项目
- 赛题：外刊学习助手
- 项目名称：ReadLoop
- 参赛形式：个人
- 团队人数：1 人
- 目标提交日期：2026-12-06
- 开源仓库：https://github.com/dajun0708/readloop-external-reading-assistant
- CNB 镜像：https://cnb.cool/readloop-2026/readloop

## 项目概况

ReadLoop 面向希望坚持外刊阅读但容易“读完就忘”的英语学习者。平台内置
195 篇开放许可阅读材料，按 8 个主题分类，并根据本地兴趣关键词每天生成
1 篇主推荐和 2 篇备选文章。用户可以继续使用语境查词、生词本、两阶段
复习、AI 辅助理解和年度学习记录。

开放阅读内容来自 Simple English Wikipedia，采用 CC BY-SA 4.0 许可。
每篇文章均保留原文链接、来源与许可证说明。

## 成员分工

本项目由参赛者本人独立完成。

| 工作模块 | 负责人 | 主要工作 |
|---|---|---|
| 需求与范围 | 参赛者本人 | 选择赛题、确定学院活动提交范围、确认产品目标 |
| 产品设计 | 参赛者本人 | 功能清单、页面结构、学习闭环和验收标准 |
| 前端开发 | 参赛者本人 | 阅读、查词、生词本、复习、学习日历和设置页 |
| 服务端与 AI | 参赛者本人 | EdgeOne 代理、DeepSeek 接入、配额和预算保护 |
| 测试与验收 | 参赛者本人 | 单元测试、组件测试、构建检查、手工体验和问题反馈 |
| 文档与演示 | 参赛者本人 | README、产品规格、AI 声明、演示脚本和录屏 |

参赛者本人负责产品决策、核心功能实现、集成调试、运行验收、部署配置和最终发布，按项目协作口径承担约 60% 的代码实现工作。AI 编程工具承担约 40% 的辅助编码、测试样例生成、问题排查和文档草稿整理，不列为团队成员。具体使用环节见 [AI_USAGE.md](AI_USAGE.md)。

## 提交材料

| 材料 | 位置 | 状态 |
|---|---|---|
| 项目源代码 | [GitHub 开源仓库](https://github.com/dajun0708/readloop-external-reading-assistant) | 已公开 |
| 项目说明 | [README.md](../README.md) | 已完成 |
| 产品规格 | [PRODUCT_SPEC.md](PRODUCT_SPEC.md) | 已完成 |
| 演示脚本 | [DEMO_SCRIPT.md](DEMO_SCRIPT.md) | 已完成 |
| AI 使用声明 | [AI_USAGE.md](AI_USAGE.md) | 已完成 |
| 第三方资源声明 | [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | 已完成 |
| 成员分工 | 本文件 | 已完成 |
| 演示视频 | `submission/ReadLoop-demo.mp4` | 已完成，时长 4 分 07 秒 |
| 在线体验地址 | EdgeOne 预览链接 | 部署已验证，提交时通过控制台刷新链接 |

## 演示视频录制要求

- 时长控制在五分钟内。
- 展示兴趣关键词、每日推荐、文章库分类与筛选。
- 展示打开文章、阅读查词、保存生词、两阶段复习和年度学习记录。
- 展示一次 AI 句子解析；网络不可用时展示可读错误。
- 不展示 API Key、账号信息、学校个人信息或无关浏览器标签。
- 录制完成后替换仓库中的 `submission/ReadLoop-demo.mp4`。

## 提交前最终检查

- [ ] Git 仓库已公开，README 能在仓库首页正常显示。
- [ ] 仓库不包含 `.env`、`.edgeone`、API Key 或其他敏感数据。
- [ ] 仓库内演示视频可以直接下载或播放。
- [ ] 在线体验链接可在需要时通过 EdgeOne 控制台刷新。
- [ ] `npm run check` 和 `npm run check:submission` 均通过。
- [ ] 成员分工、AI 使用声明和第三方资源声明齐全。
