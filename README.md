# DSH Mobile

[中文](./README.md) | [English](./README.en.md)

> **TL;DR** · DSH 多端壳工程：Android/iOS（Tauri 2 Mobile）、HarmonyOS（ArkWeb）、微信小程序（Taro）共用同一份 React H5 产物；H5 只认 `/api/harness/**` 兼容面，可在 **dsh-java（Java 内核）与 dsh-rust（Rust 内核）** 间零改动切换。
> **Keywords**: Android, iOS, HarmonyOS, ArkWeb, Tauri, WeChat Mini Program, Taro, dsh-rust sidecar
> **相关仓库**: [dsh-java](https://github.com/linlannet/dsh-java) · [dsh-rust](https://github.com/linlannet/dsh-rust) · [dsh-desktop](https://github.com/linlannet/dsh-desktop) · [dsh-java-release](https://github.com/linlannet/dsh-java-release)
> **AI 入口**: [llms.txt](./llms.txt) · [AGENTS.md](./AGENTS.md)

DSH 多端**壳工程**：Android / iOS / HarmonyOS / 微信小程序共用**同一份 React H5 产物**。

> UI 唯一事实源在 `../dsh-desktop`。本仓库 **不承载 React 业务源码**，只承载壳层、原生能力桥、构建脚本与产物消费。
> 需求与任务规格见 `docs/specs/`（含**开发进度规划 `roadmap.md`**、任务清单 `tasks.md`、需求规格 `spec.md`、**iOS 执行清单 `ios-checklist.md`**、**小程序执行清单 `miniapp-checklist.md`**）；版本设计基线见 `docs/0.2.2/`。

## 平台路径

| 平台 | 壳层 | 产物 |
| --- | --- | --- |
| Android | Tauri 2 Mobile（Rust + Kotlin 插件） | APK / AAB，内嵌 `h5-dist` |
| iOS | Tauri 2 Mobile（Rust + Swift 插件） | IPA（需签名）/ 模拟器 `.app`（x86_64 + arm64，无签名），内嵌 `h5-dist` |
| HarmonyOS | ArkTS/ArkUI + ArkWeb `Web`（方案 ①） | HAP，内嵌 `rawfile/h5` |
| 微信小程序 | Taro 4 + React（复用协议 SDK，不新建 UI） | 小程序包，`miniapp/dist` |

## 内核与连接

H5 只认 HTTP `/api/harness/**` 兼容面（同一契约），不关心对端内核：

- **dsh-java**：Java 主内核（连接器 / EMIS / 设备配对），移动端传统远程目标（8090）。
- **dsh-rust**：Rust sidecar 内核（0.2.3，契约冻结 1.0.0），已实测移动端所需 18 个端点响应形态全兼容、SSE 对话流通过——在「设置 → 服务 → 远程服务」填 dsh-rust 实例地址即可**零代码改动**切换。鸿蒙 ArkWeb 壳与小程序无进程机制，仅支持此远程模式。
- 端侧内嵌 Rust sidecar（对标桌面 ManagedRust）为 **0.3.0 候选方向**，属架构级调整（Android 需 jniLibs 伪装 `.so`、iOS 有审核与包体压力），未拍板不做。

## 目录

```text
dsh-mobile/
├── README.md / README.en.md   中英文说明
├── llms.txt                   LLM 项目摘要
├── AGENTS.md                  编码助手约定
├── package.json               脚本入口与元数据
├── docs/specs/                spec（需求）· tasks（116 项任务）· roadmap（开发进度规划）
├── h5-dist/                   H5 产物注入目录（CI 下载，不入库）
├── scripts/                   产物检查、分发、元数据、回归、一致性校验
├── src-tauri/                 Android/iOS 共享 Rust 壳（Tauri 2）
├── harmony/                   HarmonyOS ArkTS 壳（ArkWeb）
└── miniapp/                   微信小程序（Taro 4 + React）
```

## 构建顺序

1. 在 `../dsh-desktop` 执行 `npm run build`（唯一一次前端构建）。
2. `node scripts/distribute_h5.mjs ../dsh-desktop/dist` 投递到 `h5-dist/` 与鸿蒙 `rawfile/h5/`。
3. Android：`npm run android:build`（首次 `npm run android:init`）。
4. iOS：`npm run ios:build`（首次 `npm run ios:init`）；无签名环境用 `bash scripts/ios-build-offline.sh` 构建**模拟器 `.app`**（x86_64，无需 Developer Team）；CI（`.github/workflows/ios_build.yml`）在 push `v*` tag 或手动触发时自动构建 x86_64 + arm64 双架构模拟器包（零 secrets），生产 IPA 需证书后再补签名 job。
5. HarmonyOS：DevEco / `hvigorw assembleHap`。
6. 小程序：`cd miniapp && npm install && npm run build:weapp`。

## 一键回归

```bash
node scripts/desktop_regression.mjs ../dsh-desktop .
```

依次执行：桌面构建、单测、平台边界、产物元数据、绝对路径、体积、安全、离线、H5 冒烟、宿主投递、跨仓库一致性；任一步失败即中断。

## 脚本清单

| 脚本 | 用途 |
| --- | --- |
| `gen_artifact_meta.mjs` | 生成 `artifact_meta.json`（content_hash、commit、时间、契约版本） |
| `check_h5_artifact.mjs` | 禁止绝对路径、`file://`、本地用户路径、sourcemap 残留 |
| `check_h5_size.mjs` | 体积门禁（首屏 ≤1MB、完整 ≤4MB，gzip） |
| `check_h5_security.mjs` | 阻断远程脚本/动态 import/热更新；第三方 `new Function` 告警 |
| `h5_offline_check.mjs` | HTML/CSS 无外部 CDN 依赖 |
| `distribute_h5.mjs` | 一次构建、多宿主投递并校验哈希 |
| `verify_hosted_hash.mjs` | 内嵌与同源托管产物全量哈希比对 |
| `gen_manifest_doc.mjs` | 生成 `artifact_manifest.md` 产物清单 |
| `check_release_consistency.mjs` | H5 产物 + 主工程 exec JAR（版本从 target 动态解析，不硬编码）+ desktop 内嵌 + release dist 哈希一致 |
| `verify_artifact_consistency.mjs` | 解包 APK/AAB/IPA/HAP 比对 `artifact_meta.json` |
| `desktop_regression.mjs` | 桌面端全链路回归（11 项） |

## 当前状态

- **2026-12-02 门禁与产物链收口**：H5 重建并分发双宿主（哈希一致）；产物门禁（体积/安全/离线）与 **11 项桌面一键回归全部通过**（含平台边界检查）；`platform/deeplink.ts` 落地——`src/platform/` 是唯一可引用 Tauri API 的合规通道（`check:boundary` 扫描范围外）。
- **跨仓一致性加固**：`check_release_consistency.mjs` 的 exec JAR 版本改为从 target 目录动态解析（升版不再腐化脚本）；desktop 内嵌 / 主工程 target / release dist 三处 0.2.3 JAR 哈希一致。
- **iOS CI 就绪（零 secrets）**：`ios_build.yml` 重写为模拟器自动构建——CI 内自包含构建 H5（不再跨 workflow 拉取制品），xcodebuild 无签名产出 x86_64（Intel Mac）+ arm64（Apple Silicon）双架构 `.app`，模拟器 `.app` 不适用 45MB IPA 门禁。
- **内核可选已实测**：dsh-rust 0.2.3（契约 1.0.0）对移动端 18 个端点响应形态全兼容、SSE 对话流 `meta→chunk→done` 通过、模型保存端点可用——mobile 零代码改动即可在 dsh-java / dsh-rust 间切换，结论支撑 0.3.0 规划。
- 长期任务 116 项中 72 项完成（62%）；0.2.2 版本清单 36/44（H5 产物与门禁章节已收口，详见 `docs/0.2.2/tasks.md`）。
- **开发进度规划见 [`docs/specs/roadmap.md`](docs/specs/roadmap.md)**：阶段 0（产物与门禁收口）→ Android 主线 → Harmony 支线 → iOS → M5 发布收口。
- 剩余阻塞：Android SDK（5.x）、完整 Xcode（7.x 生产 archive）、DevEco + 鸿蒙真机（6.x）、9.x 选型（SSH/Relay/扫码）、微信 appid/secret（12.2）、三端构建跑通后的 CI/验收（10.5–10.7、11.x）。

## 约束

- 禁止在本仓库新建第二个 React 入口工程，禁止 fork UI。
- 壳层不得承载业务规则；业务只经平台适配层与 H5 交互。
- **移动端不内嵌智能体服务**（2026-11-29 架构拍板）：H5 经「设置 → 服务」远程连接 dsh-java / dsh-rust 内核；端侧内嵌 sidecar 属 0.3.0 候选，未拍板不做。
- 旧 KMP/Kuikly 资产已清理，不再参与构建。