# 粉笔项目参考资料

在现有 AI Studio 原型上处理本轮指定的问题。练习首页是已改版页面，只有本轮明确要求改首页时才修改它。原版截图用来核对其余相关页面与状态。

## 先读哪一份

| 要做的事 | 入口 |
| --- | --- |
| 看网页与真实 App 最新已核对的差异 | [2026-12-01 差异核对](qa/2026-12-01/README.md) |
| 查原版页面、交互和截图 | [开发简报](docs/AI-STUDIO-BRIEF.md)、[页面结构 JSON](docs/app-structure.json) |
| 找启动、游客态和一级界面 | [核心截图](screenshots/) 与 [核心截图索引](docs/界面截图索引与跳转说明.md) |
| 找登录态、二级页和答题过程 | [补充截图与核查索引](screenshots-extra/页面索引与核查报告.md) |
| 查页面跳转总图 | [XMind 文件](mindmap/) |
| 查 GitHub 和 AI Studio 同步步骤 | [同步自检](SYNC-CHECK.md) |

`app-structure.json` 中带目录的截图路径以 `reference/` 为起点。核心索引只列文件名时，在 `reference/screenshots/` 查找。原版截图和核对证据留在这里。网页运行需要的图片放在 `public/` 或 `src/assets/`，由代码使用这些运行资源。

## 给 AI Studio 的任务开头

> 先读 `reference/README.md`，再打开与这次任务有关的核对说明和截图。基于现有代码，只实现我本次指定的内容。练习首页是已改版页面，仅在我明确要求时修改。把 `reference/` 当作只读参考，完成后列出修改的代码文件和实测结果。

补采或新增核对时，单独提交 `reference/`，在这里更新相应的入口。代码迭代和资料更新按 [同步自检](SYNC-CHECK.md) 的顺序交接。
