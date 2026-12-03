# 更新日志（Changelog）

本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/) 约定。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。


> **本仓库是多端壳工程**：Android/iOS（Tauri 2 Mobile）、HarmonyOS（ArkTS/ArkUI + ArkWeb）、微信小程序（Taro）共用同一份来自 `dsh-desktop` 的 React H5 产物。**本仓库不承载 React 业务源码**，只承载壳层、原生桥、构建脚本与产物消费；UI 事实源见 `../dsh-desktop`。移动端不内嵌 JRE/JAR，H5 只认 `/api/harness/**` 兼容面，经「设置 → 服务」远程连接 **dsh-java（Java 内核）或 dsh-rust（Rust 内核）** 承载点使用智能体能力。

## [0.2.2] - 2026-12-02

### 增量收口（2026-12-02）

#### 新增
- iOS CI 零 secrets 自动构建：`.github/workflows/ios_build.yml` 重写为**模拟器 `.app`** 流水线——修复跨 workflow `download-artifact` 必失败问题（H5 改为 workflow 内自包含构建），无签名 xcodebuild 产出 x86_64（Intel Mac）+ arm64（Apple Silicon）双架构模拟器包；push `v*` tag 或手动触发；生产 IPA 需证书后另加签名 job。模拟器 `.app` 不适用 45MB IPA 门禁
- **内核可选（dsh-java / dsh-rust）已实测**：dsh-rust 0.2.3（契约冻结 1.0.0）——移动端 18 个端点响应形态全兼容、SSE 对话流 `meta→chunk→done` 通过、模型保存端点（`POST /api/harness/settings/models`）可用；mobile **零代码改动**即可在两内核间切换；鸿蒙 ArkWeb 壳与小程序无进程机制，仅支持远程内核模式；端侧内嵌 Rust sidecar（对标桌面 ManagedRust）为 **0.3.0 候选方向**（Android 需 jniLibs 伪装 `.so`、iOS 有审核与包体压力），未拍板不做
- README 中英双语刷新：双内核定位、新增「内核与连接」小节、iOS CI 与离线构建路径、约束补「移动端不内嵌智能体服务」（2026-11-29 架构拍板）

#### 修复
- 平台边界违规清理（桌面回归首次全量暴露）：`dsh-desktop/src/platform/deeplink.ts` 落地——深链监听迁入平台层合规封装（浏览器/未声明 scheme 环境降级 noop），`App.tsx` 不再直连 `@tauri-apps/plugin-deep-link`；`emis-oidc.ts` 两处注释文案修正；`check:boundary` 67 文件全过
- 跨仓一致性脚本加固：`check_release_consistency.mjs` 的 exec JAR 版本改为从 target 目录动态解析（不再硬编码版本号，升版不再腐化脚本）；desktop 内嵌 / 主工程 target / `dsh-java-release`（根 + dist）**三处 0.2.3 JAR 哈希一致**
- **11 项桌面一键回归首次全量跑通（全绿）**：桌面构建（含 tsc）、单测/契约测试、平台边界、产物元数据、绝对路径、体积、安全、离线、H5 静态闭环、宿主投递、跨仓库一致性

#### 收口（解决本版已知限制）
- H5 产物重建：`dsh-desktop` 最新构建（含边界修复）重新分发双宿主（`content_hash=b395d627…` 两宿主一致），`artifact_manifest.json` 重算并核对 `dsh-icon.png` / `index.html` 哈希
- 产物门禁四项（artifact/体积/安全/离线）全部通过：首屏 1374.8KB、完整 3906.3KB（限额 1MB/4MB gzip 内），无远程脚本、无 CDN 依赖

### 修复
- iOS 离线构建（无网络 / 无 Developer Team 环境）：新增 `scripts/ios-build-offline.sh`，处理三处环境问题——Homebrew Rust 缺 iOS target（用 rustup 工具链 + 从下载缓存手动补 `x86_64-apple-ios`/`aarch64-apple-ios-sim` std）、SwiftPM `swift-rs` build script 联网 clone github 失败（把 `org.swift.swiftpm/repositories/swift-rs-*` 的 origin 指向本地自身并清 FETCH_HEAD）、archive 需签名（改为 xcodebuild 直接 build 模拟器 .app，跳过 archive/IPA）。已验证模拟器 `.app` 内嵌新版 H5（含移动端导航/设置页修复）

### 新增
- `docs/specs/roadmap.md` 开发进度规划：基于 116 子任务（72 完成 / 44 待办）与 12 条版本收口待办，按依赖与阻塞排为 阶段 0 产物收口 → M2 Android → M3 Harmony → M4 iOS → M5 发布收口 → 可选收尾；列出每阶段任务链、并行项、出口标准与阻塞解锁条件；README 中英文导航与「当前状态」接入
- UI 高保真预览 `docs/0.2.2/appendix/ui-preview.html` 改为 App Store 风格：右上角统一 `＋ / 太阳` 圆角按钮（替换原齿轮）；新增大标题 34 + 胶囊分类 chips、彩色渐变探索卡片（搜索）、彩色项目图标；整体配色对齐 Apple HIG 语义色
- `docs/specs/ios-checklist.md`：iOS 7.1–7.7 + 9.4 拆为 40+ 个可勾选项（初始化/ATS/Keychain/文件/通知/扫码/TestFlight/真机闭环），每项含具体文件、命令与验收；按"无 Xcode 可做 → 有 Xcode → 有 Apple 账号"分段
- `docs/specs/miniapp-checklist.md`：小程序 12.1–12.3 拆为 A–E 五组 20+ 项（配置白名单/会话安全/轻量页面/订阅消息/包体门禁），含当前骨架现状与按凭证解锁的顺序；roadmap/README/llms.txt 导航接入
- 0.2.2 版本文档四件套：`spec.md`、`design.md`、`tasks.md`、`release-v0.2.2-development-notes.md`
- 四份横向专题迁入 `docs/0.2.2/appendix/` 并在四件套中引用：`capability_matrix.md`（新增 branding 能力域）、`ui_reuse_inventory.md`（33 组件 + App）、`legacy_reference_mapping.md`、`spec.md`
- Harness LOGO 图标同步：`dsh-desktop/src-tauri/icons` → mobile 全量 57 文件；Harmony `app_icon`×2、`startIcon`（128）、H5 `dsh-icon`（256）、`public/dsh-icon.png`（256）
- H5 缓存刷新：`dsh-icon.png?v=20261128`（H5 `index.html`、入口 JS、desktop `index.html`/`Sidebar`）
- 移动端 UI 重设计（iOS / App Store 风格）：底部四 Tab（对话/项目/发现/搜索）+ 右上角设置齿轮（设置页含 desktop 全部设置功能与退出登录）；项目 Tab 为卡片网格 + 项目协作详情（成员含数字人）；发现/搜索 Tab 落地；计划 `docs/0.2.2/ui-redesign-plan.md` 与高保真预览 `appendix/ui-preview.*` 已归档，P1 残项/P4 分期执行

### 变更
- 文档结构收口：版本目录统一为 SDD 四件套（spec/design/tasks/release），横向专题改为 `appendix/`，后续版本强制四件套
- 壳版本统一 `0.2.2`：`package.json`、`package-lock.json`（顶层与根包）、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json`、`miniapp/package.json`；Harmony `versionName=0.2.2`、`versionCode=1002000`
- 基线指向 `dsh-desktop 0.2.3`（图标/H5）与 `dsh-java 0.2.3`（Agent Runtime）；文档统一使用 `dsh-desktop` 名称；长期规划保留在 `docs/specs/`

### 待办与已知限制
- `harmony/.../h5/artifact_manifest.json` 哈希未重算 → **已解决（2026-12-02）**：随 H5 重建重算，关键文件哈希核对一致
- H5 产物仍为 2026-11-06 构建 → **已解决（2026-12-02）**：重建并重分发双宿主
- 构建/体积/安全/一致性脚本未执行（`node_modules` 未安装）→ **已解决（2026-12-02）**：门禁四项与 11 项桌面回归全绿
- Harmony 图标沿用 128×128；品牌文案 `DSH Mobile` 本版未替换
- 剩余 0.2.2 待办：P1 对话页残项（下拉刷新/右滑删除/Composer 重排）、P4 品质（动态字体/VoiceOver/转场）、三端真机回归（待工具链）、小程序真机（待 AppID/AppSecret + 后端 `mini_` 令牌）、品牌新命名与 Harmony 图标升级（待确认）、应用商店材料（待真机）；详见 `docs/0.2.2/tasks.md`（36/44）

## [0.2.1] - 2026-11-27

### 新增
- 归档多端验收、能力矩阵、版本矩阵、桥协议与调试文档至 `docs/0.2.1/`
- 新增四份设计基线：`capability_matrix.md`、`ui_reuse_inventory.md`、`legacy_reference_mapping.md`、`spec.md`

### 说明
- 本版为文档基线；壳版本声明在 0.2.2 统一升级，避免 0.2.0 → 0.2.2 之间出现配置断层

## [0.2.0] - 2026-11-08

### 新增
- 能力对齐 dsh-java 0.2.2 基线：内嵌 H5 产物随 desktop 0.2.2 同步；连接 dsh-java 0.2.2 服务端后可使用其新增后端能力（飞书机器人、配对码/设备凭据等）。
- 多端版本矩阵与能力裁剪矩阵（`docs/0.2.1/mobile_app_evolution`、`capability_matrix.md`）作为单一事实源，覆盖 desktop / Android / iOS / HarmonyOS / 小程序 × 14 能力域的 `FULL/DEGRADED/NONE` 状态。

### 变更
- 版本声明对齐：移动壳版本统一至 `package.json`（`0.2.0`）与 `src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json` 的壳版本；H5 产物内容哈希、契约版本（`contractVersion=1`）与 dsh-java 0.2.2 对齐。
- 内嵌产物同步：由 `distribute_h5.mjs` 将 desktop 构建产物投递至 `h5-dist/`（Android/iOS 内嵌）与 `harmony/.../rawfile/h5/`（鸿蒙内嵌）；`artifact_meta.json` 记录内容哈希、提交号与契约版本，跨宿主哈希一致性由 `check_release_consistency.mjs` 校验。

## [0.1.0] - 2026-11-06（初版）

首个公开发布版本：多端壳骨架 + 单一 H5 产物流水线（壳层为骨架，三端真机闭环随后续里程碑补全）。

### 壳层
- Android/iOS：建立 Tauri 2 Mobile 共享 Rust 壳（`src-tauri/`），仅保留移动可复用命令（文件、凭据、通知、外部打开、分享、版本、生命周期、深链、诊断），**不注册** `start_agent`/`stop_agent`/`agent_status` 与 Git 五件套；不内嵌 JRE/JAR，包体仅含 WebView 资源。
- HarmonyOS：建立 ArkTS/ArkUI + ArkWeb `Web` 容器骨架，`entry/src/main/ets/pages/Index.ets` 加载 `rawfile/h5/`，`bridge/DshBridge.ets` 注入版本化白名单桥（`bridge_version=1`，未知方法/版本拒绝并审计）。
- 微信小程序：Taro 4 + React 骨架，复用协议 SDK 与模型，不新建第二套业务 UI 栈。

### 同一份 H5 产物
- 一次构建、四处消费：`dsh-desktop` 构建一次，由 `distribute_h5.mjs` 投递到 `h5-dist/`（Android/iOS 内嵌）与 `harmony/.../rawfile/h5/`（鸿蒙内嵌）。
- 产物质量门禁：`gen_artifact_meta.mjs`（内容哈希/契约版本）、`check_h5_artifact.mjs`（禁止绝对路径/`file://`/sourcemap 残留）、`check_h5_size.mjs`（首屏 ≤1MB、完整 ≤4MB gzip）、`check_h5_security.mjs`（禁止远程脚本/`eval`/热更新）、`h5_offline_check.mjs`（无 CDN 依赖、可离线冷启动）。

### 平台适配与连接
- 平台适配层契约：14 能力域 / 29 方法（`transport`/`credential`/`file`/`export_share`/`external_open`/`notify`/`clipboard`/`network`/`app_info`/`lifecycle`/`deeplink`/`diagnostics`/`storage` 等），业务层只依赖契约，各端实现可降级（如 `git` 在移动端返回 `UNSUPPORTED`）。
- 连接与设备配对：连接配置管理（新增/编辑/切换/隔离会话缓存）、六态连接状态机（未连接/连接中/已连接/重连中/鉴权失败/不可达）与退避重连；服务端配对码/二维码 + 设备凭据（Keystore/Keychain/系统安全存储），桌面端「允许移动设备连接」开关（默认关闭、开启后强制鉴权）。
- 窄屏与触控：360–430px 断点、移动单列 + 抽屉、安全区与键盘避让、44pt 触控目标、深色模式与系统字体缩放。
- 公网 HTTPS 校验与明文阻断：公网地址必须 `https://`，回环/局域网明文需用户显式确认，容器混合内容拦截给出可执行提示而非笼统「网络错误」。

### 工程与回归
- `desktop_regression.mjs` 一键回归：前端构建、单测、平台边界、产物元数据、体积、安全、离线、H5 冒烟、宿主投递、跨仓库哈希一致性；任一步失败即中断。
- legacy KMP/Kuikly 资产冻结为参考，不再进入构建；仓库边界（UI 只在 desktop，壳只在 mobile）由 `check_platform_boundary.mjs` 守门。
