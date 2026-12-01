# AI Studio 同步自检

唯一活跃连接为 `zzw131/fenbi-app-studio` 的 `main` 分支。使用现有项目的 **Settings → GitHub** 检查仓库、分支和同步状态。 AI Studio 的项目保存用于当前预览，GitHub 上的代码在 Push 后更新。

## 交接顺序

1. 开始下一轮代码前，先确认 GitHub 有没有新提交。有更新就在现有项目点 **Pull changes to Google AI Studio**，再打开 `reference/README.md`，确认本轮要用的核对资料已出现。
2. AI Studio 改代码期间，外部的截图和说明先在本地或单独的分支准备。当前轮代码确认并 **Push** 成功后，再集中提交或合并资料更新到 `main`。
3. 下一轮修改代码前再 Pull 一次。资料提交只改 `reference/`，代码提交只改本轮需要的应用文件。仓库入口和同步规则需要调整时，单独提交。

目录分开可以减少同文件冲突。GitHub 与 AI Studio 仍共享 `main`，双方同时有未同步改动时，AI Studio 仍可能需要先 Pull。看到双方有改动时，先在 **Code → Export options → Download as .zip file** 备份，再检查同步或冲突面板里的文件差异。发生冲突时逐件核对，保留截图和说明的整理结果以及已经确认的网页实现。

## 判断拿到了哪个版本

- **代码版本**以 GitHub `main` 的提交和实际预览为准。核对提交后，打开本轮改动的页面实测。
- **轻量参考目录**可以用 `reference/ASSET-ARCHIVE.md` 和 `reference/qa/2026-12-01/README.md` 核对。截图 v3 的 17 张核心图和 63 张补充图在[离线归档](ASSET-ARCHIVE.md)。每轮只带入需要的图片，复验后先留存结论和关键对照。

相关操作见 [Google AI Studio GitHub 同步文档](https://aistudio.google.com/docs/aistudio-build-mode#github-integration)。
