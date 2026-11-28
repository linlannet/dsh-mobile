# dsh-mobile v0.2.2 功能调试需求规格

> 文档类型：调试需求规格（Spec）｜ 壳版本：`0.2.2` ｜ 基线：`dsh-desktop 0.2.3`、`dsh-java 0.2.3`、契约 v1、桥 v1
>
> 本文只描述“调试什么、怎样算完成”，不含业务实现。0.2.1 的构建/契约/KMP 事实基线见 `../0.2.1/debug_spec.md`；本文聚焦 2026-11-28 的图标、缓存与版本更新。

---

# 1. 组件定位

## 1.1 核心职责

1. 验证壳工程版本声明在 Tauri / HarmonyOS / 小程序三端一致（0.2.2）。
2. 验证 desktop → mobile 的图标同源与缓存刷新。
3. 验证 H5 产物清单与宿主内嵌一致。
4. 验证既有连接、配对、桥接链路不因图标/版本更新回归。

## 1.2 核心输入

1. `dsh-desktop/src-tauri/icons`（唯一图标源）与 `dsh-desktop/public/dsh-icon.png`。
2. `dsh-desktop/dist` H5 产物（由 `distribute_h5.mjs` 投递）。
3. 版本声明：`package.json`、`package-lock.json`、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json`、`harmony/AppScope/app.json5`、`miniapp/package.json`。
4. 校验脚本：`check_h5_artifact.mjs`、`check_h5_size.mjs`、`check_h5_security.mjs`、`check_release_consistency.mjs`。

## 1.3 核心输出

1. 版本一致性结论（三端均为 0.2.2）。
2. 图标一致性结论（md5 / 尺寸 / alpha / 背景色）。
3. H5 缓存与产物清单结论。
4. 阻塞项与修复建议。

## 1.4 职责边界

本版**不负责**：

1. 重写业务 UI（唯一事实源为 `dsh-desktop`）。
2. 重新实现 KMP/Kuikly（已冻结删除）。
3. 生成 store 截图与上架素材（0.2.1 已定义）。
4. 调整品牌文案（`DSH Mobile` 名称本版未改）。

---

# 2. 版本基线

| 项 | 值 | 来源 |
| --- | --- | --- |
| mobile 壳版本 | `0.2.2` | package / Cargo / tauri / Harmony / miniapp |
| Harmony versionCode | `1002000` | `harmony/AppScope/app.json5` |
| desktop 基线 | `0.2.3` | 图标与 H5 源 |
| dsh-java 基线 | `0.2.3` | Agent Runtime |
| 契约版本 | `1` | `artifact_meta.json` |
| 桥版本 | `1` | `platform/version.ts` |

> 版本规则：壳版本独立于 H5 产物版本；H5 产物版本由 `gen_artifact_meta.mjs` 写入。

---

# 3. 调试项（2026-11-28 更新）

## 3.1 版本一致性

1. `package.json`、`package-lock.json`（顶层与 `packages[""]`）、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json` 均为 `0.2.2`。
2. Harmony `versionName=0.2.2`、`versionCode=1002000`。
3. 小程序 `package.json` 为 `0.2.2`（微信后台版本独立维护）。
4. 无 `0.2.0` / `0.1.0` 残留（历史文档除外）。

**验收**：`grep` 六处版本，输出一致；`versionCode` 单调递增。

## 3.2 图标同源

1. mobile `src-tauri/icons` 与 desktop 同路径文件 md5 一致（排除 `.DS_Store`）。
2. Harmony `AppScope/.../app_icon.png`、`entry/.../app_icon.png`、`startIcon.png` 为 128×128，透明。
3. H5 `dsh-icon.png` 与 `public/dsh-icon.png` 一致（256）。
4. iOS 图标 `hasAlpha=no`；Android adaptive 背景 `#F0F0F0`、前景透明。
5. `icon.icns` 可被 `iconutil` 反向解析；`icon.ico` 含 16–256。

**验收**：`md5` 对比 + `sips`/`iconutil` 检查通过。

## 3.3 H5 缓存

1. H5 `index.html` 与入口 JS 引用 `dsh-icon.png?v=20261128`。
2. 无 `?v=20261101` 残留。
3. WebView 冷启动加载新图；如需强制刷新，清理宿主缓存。

**验收**：`grep "20261101"` 无结果；`grep "20261128"` 命中入口。

## 3.4 产物清单一致性

1. `artifact_manifest.json` 记录的文件哈希与磁盘一致。
2. 本次替换 `dsh-icon.png` 与 `index.html`（版本参数）后，旧清单哈希已过期；**必须重新生成清单**。
3. 重新生成方式：`node scripts/gen_artifact_meta.mjs <version> 1 1` → `node scripts/distribute_h5.mjs`（或 `desktop_regression.mjs` 全流程）。

**验收**：`verify_artifact_consistency.mjs` 通过；`artifact_manifest` 的 `dsh-icon.png`、`index.html` 哈希与磁盘一致。

## 3.5 构建与校验脚本

| 脚本 | 目的 | 期望 |
| --- | --- | --- |
| `check_h5_artifact.mjs` | 禁止绝对路径/file:// /sourcemap | 通过 |
| `check_h5_size.mjs` | 首屏 ≤1MB、完整 ≤4MB gzip | 通过 |
| `check_h5_security.mjs` | 禁止远程脚本/eval/热更新 | 通过 |
| `check_release_consistency.mjs` | 跨宿主哈希一致 | 通过 |
| `desktop_regression.mjs` | 桌面端一键回归 | 通过 |

**已知**：当前 `node_modules` 未安装、H5 产物为 2026-11-06 构建；脚本执行前需补齐依赖并重分发。

## 3.6 既有链路回归

1. 连接配置与六态状态机。
2. 配对码/二维码与设备凭据。
3. Harmony 桥白名单（`invoke` / `getVersion`）。
4. 通知、剪贴板、外部打开、深链。
5. 离线冷启动与 HTTPS 强制。

**验收**：三端手工回归通过；失败项进入阻塞清单。

---

# 4. 数据与安全约束

1. 图标替换不改变包名 `net.linlan.dsh`、签名与数据目录。
2. 不新增明文凭据；凭据仍走安全存储。
3. H5 产物不得引入远程脚本或热更新。
4. 版本升级不改变 bridge 版本（保持 1）。

---

# 5. 验收标准（版本级）

1. 三端版本声明均为 0.2.2，versionCode=1002000。
2. desktop ↔ mobile 图标 md5 一致；Harmony/H5/public 同源。
3. H5 缓存参数为 `20261128`，无旧参数残留。
4. `artifact_manifest` 哈希重算后与磁盘一致。
5. 构建/体积/安全/一致性脚本通过。
6. 连接、配对、桥、通知、深链、离线六项回归通过。

---

# 6. 已知阻塞

| 项 | 影响 | 处理 |
| --- | --- | --- |
| `artifact_manifest` 哈希过期 | 一致性校验失败 | 重新生成并分发 |
| H5 产物为 2026-11-06 构建 | 图标/版本参数需重打包 | 从 desktop 重新构建并分发 |
| `node_modules` 未安装 | 脚本无法执行 | `npm ci` |
| Harmony 图标 128×128 | 高分辨率设备偏糊 | 待确认升 512/1024 |
| 品牌文案未替换 | 仍显示 DSH Mobile | 待命名确认 |