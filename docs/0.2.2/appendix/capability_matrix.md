# 能力矩阵（单一来源）· v0.2.2

> 状态口径：FULL = 完整可用；DEGRADED = 降级可用；NONE = 不支持（入口隐藏或置灰）。
> 与 `debug_spec.md` 附录逐项对齐；新增能力必须同步更新本表。
> 基线：`dsh-desktop 0.2.3` 的 H5 与图标资产；壳版本 `0.2.2`。

| 能力域 | desktop | Android | iOS | HarmonyOS | 小程序 |
| --- | --- | --- | --- | --- | --- |
| transport | FULL | FULL | FULL | FULL | DEGRADED |
| credential | FULL | FULL | FULL | FULL | NONE |
| file | FULL | FULL | FULL | DEGRADED | NONE |
| export_share | FULL | FULL | FULL | FULL | DEGRADED |
| external_open | FULL | FULL | FULL | FULL | NONE |
| notify | FULL | FULL | FULL | FULL | NONE |
| clipboard | FULL | FULL | FULL | FULL | DEGRADED |
| network | FULL | FULL | FULL | FULL | FULL |
| app_info | FULL | FULL | FULL | FULL | FULL |
| update | FULL | DEGRADED | DEGRADED | NONE | NONE |
| lifecycle | FULL | FULL | FULL | FULL | DEGRADED |
| deeplink | FULL | FULL | FULL | FULL | DEGRADED |
| git | FULL | NONE | NONE | NONE | NONE |
| diagnostics | FULL | FULL | FULL | FULL | DEGRADED |
| storage | FULL | FULL | FULL | FULL | DEGRADED |
| branding | FULL | FULL | FULL | FULL | DEGRADED |

## 降级说明

- **小程序 transport DEGRADED**：仅 HTTPS，受平台域名白名单限制。
- **小程序 credential NONE**：不使用安全存储，凭据由用户每次输入或走设备绑定。
- **HarmonyOS file DEGRADED**：文件选择/导出经 ArkWeb 桥，超大文件受限。
- **Android/iOS update DEGRADED**：仅提示跳转应用商店，不做应用内静默更新。
- **git NONE（移动端）**：移动壳不注册 Git 命令，相关入口隐藏。
- **diagnostics DEGRADED（小程序）**：仅导出精简诊断，不含本地文件信息。
- **branding DEGRADED（小程序）**：应用图标、名称与导航样式在微信后台配置，仓库不存放本地图标资源；H5 内品牌图仍来自同一产物。

## 0.2.2 能力变化

| 能力域 | 变化 | 说明 |
| --- | --- | --- |
| branding | 新增 | 以 `dsh-desktop/resources/harness.png` 为唯一图标源；desktop 派生、mobile 全量同步、Harmony 4 张、H5 256、`public` 256 |
| app_info | 版本口径 | 壳版本统一 `0.2.2`（Tauri / Harmony / 小程序）；H5 产物沿用 desktop 构建版本 |
| diagnostics | 缓存标识 | 前端 `dsh-icon.png?v=20261128`，诊断需能识别旧缓存问题 |

## 最低支持版本

| 能力域 | 最低桥版本 |
| --- | --- |
| transport | 1 |
| credential | 1 |
| file / export_share / external_open | 1 |
| notify / clipboard / network | 1 |
| app_info / update / lifecycle / deeplink | 1 |
| git / diagnostics / storage | 1 |
| branding | 1 |

## 校验口径

1. desktop ↔ mobile 的 `src-tauri/icons` 关键文件 md5 一致。
2. Harmony `app_icon`×2、`startIcon`、H5 `dsh-icon` 均来自同一参考图。
3. iOS 图标无 alpha；Android adaptive 背景为 `#F0F0F0`。
4. H5 引用带 `?v=20261128`，避免 WebView 旧图缓存。