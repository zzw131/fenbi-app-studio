# ✅ 同步自检 — 当前版本：补充截图版 v2

> 这个文件唯一的作用：让你在 **Google AI Studio 导入本仓库后，一眼确认拿到的是不是最新版本**。
> AI Studio 的 GitHub 导入是**一次性快照**，不会自动拉取之后的提交。每次导入完，对照下面的清单检查即可。

---

## 一句话判断

如果你在文件树里能看到 **`screenshots-extra/`** 目录，并且 `docs/AI-STUDIO-BRIEF.md` 的**第 4 节标题是「⚠️ 关于"只有入口、没有二级页"的核查结论」**，那就是最新版，可以放心开发。

如果看不到 `screenshots-extra/`，或者 BRIEF 第 4 节还是「你可以做什么（建议任务）」，说明 **AI Studio 拿到的是旧快照** —— 需要断开 GitHub 连接后**重新 Import**。

---

## 版本指纹（逐项核对）

| 检查项 | 最新版应有的样子（v2） | 旧版特征（v1，不要用它） |
|---|---|---|
| 根目录 `SYNC-CHECK.md` | 存在（就是本文件） | 不存在 |
| `screenshots-extra/` 目录 | 存在，共 **51** 个文件 | 不存在 |
| `screenshots-extra/页面索引与核查报告.md` | 存在 | 不存在 |
| `screenshots-extra/待采集清单.md` | 存在 | 不存在 |
| `docs/AI-STUDIO-BRIEF.md` 第 4 节 | 「⚠️ 关于"只有入口、没有二级页"的核查结论」 | 「你可以做什么（建议任务）」 |
| `docs/AI-STUDIO-BRIEF.md` 第 5 节 | 「你可以做什么（建议任务）」 | （无 / 结构不同） |
| 远端 HEAD 提交 | `84fb40a`（Add supplementary screenshots and verification report） | `adc1548` 或更早 |

---

## `screenshots-extra/` 关键文件清单

49 张登录态二级页截图（文件名格式 `序号_页面名.png`），加 2 份文档：

- `00_练习页_登录后基准.png` … `48_视频播放页.png`（共 49 张）
- `页面索引与核查报告.md` — ⭐ **复刻二级页必读**，含「前端审查报告 vs 真实 App」逐项核查结论
- `待采集清单.md` — 仍未采集的页面（提现表单、申论作答/批改、平台资质、在线/电话客服、选岗 Tab 二级页）

---

## 重新导入步骤（当确认是旧快照时）

1. 在 AI Studio 里移除 / 断开当前的 GitHub 连接
2. 重新 **Import from GitHub** → 选 `zzw131/fenbi-app-studio`，分支 `main`
3. 导入完成后，回到本文件逐项核对上面的「版本指纹」
4. 快速验证：在文件树里搜 `页面索引与核查报告.md` 或字符串 `核查结论`，搜得到即为 v2

---

## 备注

- 本仓库地址：https://github.com/zzw131/fenbi-app-studio
- 分支：`main`
- 版本记录：v1 = 初始素材库（游客态 17 张截图）；**v2 = 补充登录态二级页 49 张截图 + 核查报告（当前）**
