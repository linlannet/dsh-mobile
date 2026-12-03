# dsh-mobile v0.2.2 开发说明

> 版本：`0.2.2` | 基线：`0.2.1` | UI 基线：`dsh-desktop 0.2.3` | Runtime 基线：`dsh-java 0.2.3`
>
> 配套：`spec.md`、`design.md`、`tasks.md`，专题附录见 `appendix/`。

## 1. 版本概览

0.2.2 是移动壳工程的**版本收口与资产同步版**，交付四块：

1. **版本统一**：Tauri、HarmonyOS、小程序三端壳版本统一为 `0.2.2`。
2. **Harness LOGO 同步**：desktop → mobile 57 文件、Harmony 4 张、H5/public 256。
3. **缓存刷新**：前端引用 `dsh-icon.png?v=20261128`。
4. **文档结构收口**：版本目录回到四件套，四份横向专题移入 `appendix/`。
5. **移动端 UI 重设计（iOS / Apple HIG）**：底部 3 Tab（对话/数字人/设置）、单列设置、语义色/触摸目标等设计令牌；本版交付计划与高保真预览（编码按 P0–P4 分期，见 `tasks.md` §8）。

## 2. 交付明细

| 能力 | 关键位置 | 说明 |
| --- | --- | --- |
| 版本声明 | `package.json`、`package-lock.json`、`Cargo.toml`、`tauri.conf.json`、`app.json5`、`miniapp/package.json` | 六处统一 0.2.2 |
| Harmony 版本 | `harmony/AppScope/app.json5` | `versionName=0.2.2`、`versionCode=1002000` |
| 移动图标 | `src-tauri/icons` | 57 文件，md5 与 desktop 一致 |
| Harmony 图标 | `AppScope/.../app_icon.png`、`entry/.../app_icon.png`、`startIcon.png`、H5 `dsh-icon.png` | 128 / 128 / 128 / 256 |
| 前端缓存 | desktop `index.html`/`Sidebar`、H5 `index.html`/入口 JS | `?v=20261128` |
| 文档 | `docs/0.2.2/` | 四件套 + `appendix/` 四专题 |
| UI 重设计计划 | `ui-redesign-plan.md` | 已确认结论、IA、设计令牌、P0–P4 分期 |
| UI 高保真预览 | `appendix/ui-preview.html` / `ui-preview-hig.png` | 浅色 4 屏 + 深色 2 屏 + 设计规范摘录 |

## 3. 文档结构调整

- **之前**：0.2.1/0.2.2 以横向专题（能力矩阵、UI 复用、legacy 映射、调试规格）作为版本文件，与 dsh-java 的 SDD 四件套不一致。
- **现在**：版本目录固定为 `spec/design/tasks/release`；四份专题移入 `docs/0.2.2/appendix/` 并在四件套中引用。
- **长期规划**：仍在 `docs/specs/`，不随版本目录变化。
- **后续约束**：每个版本强制四件套；专题仅在内容变化时更新，不再每版复制。

## 4. 验证结论

| 检查 | 方式 | 结果 |
| --- | --- | --- |
| 六处版本 | grep/meta 读取 | 均为 0.2.2 |
| Harmony versionCode | `app.json5` | 1002000 |
| desktop ↔ mobile 图标 | md5 对比 | 一致（57 文件） |
| Harmony/H5/public 图标 | `sips` 尺寸/alpha | 符合 |
| H5 缓存参数 | `grep 20261101` | 无残留；仅 20261128 |
| 四件套 + 附录 | 目录检查 | 齐全 |
| `check_h5_*` 脚本 | node 执行 | **未执行**（`node_modules` 未安装） |
| 跨宿主一致性 | `check_release_consistency` | **未执行**（需重建产物） |
| 三端真机 | 手工 | **未执行**（缺 Android SDK / Xcode / DevEco） |

> 未执行项不计为通过；需在依赖与工具链就绪后复跑。

## 5. 已知限制

1. **H5 产物未重分发**：当前 `artifact_manifest.json` 仍为 2026-11-06 构建，`dsh-icon.png` 与 `index.html` 哈希已过期。
2. **门禁脚本未跑**：`node_modules` 未安装，体积/安全/离线/一致性脚本未执行。
3. **真机未验证**：三端壳与小程序仍需真机回归。
4. **Harmony 图标 128×128**：高分辨率设备可能偏糊。
5. **品牌文案未替换**：仍显示 `DSH Mobile`。
6. **小程序登录**：服务端与客户端已具备，但缺微信 AppID/AppSecret，返回 50300。
7. **UI 重设计进行中**：P0（导航骨架/Tab）与 P2（设置单列）已完成并在模拟器验证；P1 残项（下拉刷新/右滑/Composer 重排）、P3（审批/产物 Sheet）、P4 待做。

## 6. 升级与回滚

- 壳版本独立于 H5 产物版本与契约版本；升级壳不要求同步产物，但替换图标必须重分发。
- 回滚只需还原版本声明与图标资源；不涉及数据库、签名与数据目录。
- 应用标识 `net.linlan.dsh` 不变。

## 7. 后续建议

| 优先级 | 建议 |
| --- | --- |
| P0 | `npm ci` 后执行门禁脚本；从 desktop 重建 H5 并重分发、重算清单 |
| P1 | 工具链就绪后完成三端真机回归 |
| P1 | 配置微信 AppID/AppSecret，完成小程序登录与订阅消息验收 |
| P2 | 确认品牌命名后替换文案；Harmony 图标升 512/1024 |
| P2 | 完善应用商店合规材料与 CI 三端构建 |