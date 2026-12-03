# dsh-mobile v0.2.2 实现方案文档

> 版本：`0.2.2` | 基线：`0.2.1` | UI 基线：`dsh-desktop 0.2.3` | Runtime 基线：`dsh-java 0.2.3`
>
> 专题附录：`appendix/capability_matrix.md`、`appendix/ui_reuse_inventory.md`、`appendix/legacy_reference_mapping.md`、`appendix/spec.md`。
> 本文回答“本版怎么落地”：壳层与产物管线、图标派生、版本收口、文档结构调整与验证方式。

---

# 一、需求与存量功能关系分析

## 1.1 0.2.1 存量与 0.2.2 增量

| 0.2.1 存量 | 0.2.2 用法 | 变更类型 |
| --- | --- | --- |
| 四端壳骨架（Tauri/ArkWeb/Taro） | 不变 | 保留 |
| H5 单一产物流水线 | 刷新图标与缓存参数，待重分发 | 局部更新 |
| 能力矩阵 / UI 复用 / legacy / 调试 | 转为专题附录 | 结构迁移 |
| 17 份验收/清单文档 | 保留历史快照 | 不变 |
| 版本声明（0.2.0） | 统一升至 0.2.2 | 收口 |
| 图标资源（旧 LOGO） | 全量替换为 Harness LOGO | 替换 |

## 1.2 存量约束

1. **UI 单一事实源**：mobile 不承载 React 业务源码。
2. **壳层差异**：Android/iOS 用 Tauri，Harmony 用 ArkWeb，小程序用 Taro；同一份 H5。
3. **产物哈希**：`h5-dist` 与 `harmony/rawfile/h5` 必须一致。
4. **版本多声明**：Tauri、Harmony、小程序三套配置。
5. **图标多端**：desktop、mobile、Harmony、H5、public 五处消费。

---

# 二、总体设计

## 2.1 壳层与产物管线

```text
dsh-desktop（React 19 + Vite）
   │ build → dist
   ▼
scripts/distribute_h5.mjs
   ├─ h5-dist/                  → Android/iOS（Tauri frontendDist）
   └─ harmony/.../rawfile/h5/   → Harmony（ArkWeb $rawfile）
                                     └─ 小程序复用协议 SDK（Taro）
```

设计要点：

1. **一次构建、多处消费**：禁止在各端二次构建或 fork UI。
2. **哈希守门**：`artifact_manifest.json` + `verify_artifact_consistency.mjs`。
3. **相对基址**：H5 资源引用必须相对，适配 ArkWeb 与 `tauri://`。
4. **离线优先**：无 CDN、无远程脚本、无热更新。

## 2.2 图标派生管线

```text
dsh-desktop/resources/harness.png（1024，唯一源）
   │
   ├─ dsh-desktop/src-tauri/icons（56 文件）
   │        ├─ 32/64/128/256/512/1024
   │        ├─ Square/StoreLogo
   │        ├─ iOS 18（不透明）
   │        ├─ Android 15（adaptive，#F0F0F0）
   │        └─ ico/icns/white/tray/svg
   │
   ├─ mobile/src-tauri/icons（57 文件，全量拷贝）
   ├─ Harmony app_icon×2 + startIcon（128）
   ├─ Harmony H5 dsh-icon（256）
   └─ desktop public/dsh-icon（256）
```

规则：

1. mobile 不维护独立 LOGO。
2. iOS 合成不透明底；Android foreground 透明、背景 `#F0F0F0`。
3. 替换后刷新 `?v=20261128`。
4. 文件名与尺寸不变，避免改打包配置。

## 2.3 版本收口

| 端 | 文件 | 值 |
| --- | --- | --- |
| Tauri | `package.json` / `package-lock.json` | `0.2.2` |
| Tauri Rust | `src-tauri/Cargo.toml` | `0.2.2` |
| Tauri | `src-tauri/tauri.conf.json` | `0.2.2` |
| Harmony | `harmony/AppScope/app.json5` | `0.2.2` / `1002000` |
| 小程序 | `miniapp/package.json` | `0.2.2` |

设计约束：壳版本独立于 H5 产物版本和契约版本；版本号不用于判断产物是否为最新，产物以 `content_hash` 为准。

## 2.4 文档结构

```text
docs/
├── specs/                    长期规划（spec/tasks）
├── 0.2.0/                    历史四件套
├── 0.2.1/                    历史专题归档
└── 0.2.2/
    ├── spec.md               需求
    ├── design.md             本文
    ├── tasks.md              任务
    ├── release-v0.2.2-development-notes.md
    └── appendix/
        ├── capability_matrix.md
        ├── ui_reuse_inventory.md
        ├── legacy_reference_mapping.md
        └── spec.md
```

规则：

1. 版本目录只放四件套；横向专题放 `appendix/`。
2. 长期规划与版本交付分离。
3. 后续版本强制四件套，专题按需更新（不复制）。

---

# 三、模块级详细设计

## 3.1 `src-tauri/`

- 共享 Tauri 2 Mobile 壳；`frontendDist` 指向 `../h5-dist`。
- 仅注册移动可复用命令：文件、凭据、通知、外部打开、分享、版本、生命周期、深链、诊断。
- 不注册 `start_agent`/`stop_agent`/`agent_status` 与 Git 五件套。

## 3.2 `harmony/`

- `entry/src/main/ets/pages/Index.ets`：ArkWeb 容器。
- `entry/src/main/ets/bridge/DshBridge.ets`：单命名空间 + 白名单 + 版本。
- `entry/src/main/resources/rawfile/h5/`：同一份产物。
- 图标：`AppScope` 与 `entry` 的 `app_icon`、`startIcon`。

## 3.3 `miniapp/`

- Taro 4 + React 骨架；复用协议 SDK 与业务模型。
- 图标与名称在微信后台维护，仓库不存本地图标。
- 包体门禁：主包/分包 2MB、总量 20MB。

## 3.4 `scripts/`

| 脚本 | 职责 |
| --- | --- |
| `distribute_h5.mjs` | 将 dist 投递到两个宿主 |
| `gen_artifact_meta.mjs` | 生成产物元数据（版本/契约/桥） |
| `check_h5_artifact.mjs` | 绝对路径/file:// /sourcemap |
| `check_h5_size.mjs` | 首屏/整体体积 |
| `check_h5_security.mjs` | 远程脚本/eval/热更新 |
| `h5_offline_check.mjs` | 无 CDN、离线冷启动 |
| `verify_artifact_consistency.mjs` | 清单与磁盘一致 |
| `check_release_consistency.mjs` | 跨宿主哈希一致 |
| `desktop_regression.mjs` | 一键回归 |

## 3.5 文档

- 四件套：需求/设计/任务/发布说明。
- 附录：能力矩阵、UI 复用、legacy、调试规格。
- `docs/specs/`：长期规划，不随版本改动。

## 3.16 移动端 UI 重设计（iOS / Apple HIG）

> 完整计划见同目录 `ui-redesign-plan.md`；高保真预览见 `appendix/ui-preview.html` / `appendix/ui-preview-hig.png`（浅色 4 屏 + 深色 2 屏 + 设计规范摘录）。

- **导航**：底部 3 Tab（对话/数字人/设置）+ NavigationBar（44pt）；设置以 Tab + 二级页替代桌面侧栏入口。
- **布局壳组件**（布局层，不含业务）：`MobileTabBar`、`MobileNavBar`、`MobileListSection`、`MobileListRow`、`MobileSheet`、`MobileComposerBar`、`MobileSwipeActions`、`MobileSegmented`。
- **设计令牌**：SF Pro 动态字体、语义色（systemBackground/label/separator/systemBlue）、8pt 网格、16pt 边距、12/16pt 圆角、44×44pt 触摸目标、安全区与键盘避让。
- **切换方式**：复用 `is_mobile_shell()` + `@media (max-width: 480px)`；移动端渲染 `MobileShell`，桌面端保持现有三段式；不引入第二套 UI 栈。
- **分期**：P0 令牌+导航骨架 → P1 对话 → P2 设置 → P3 数字人/审批 → P4 深色/动态字体/VoiceOver/转场；任务见 `tasks.md` §8。

---

# 四、选型与约束

## 4.1 已确定

| 项 | 选型 | 说明 |
| --- | --- | --- |
| Android/iOS | Tauri 2 Mobile | 共享 Rust 壳 |
| HarmonyOS | ArkTS + ArkWeb | 同一 H5，独立壳 |
| 小程序 | Taro 4 + React | 复用协议 SDK |
| H5 | `dsh-desktop` Vite 构建 | 单一事实源 |
| 图标 | PNG 派生 + `iconutil` | 不引入第三方图像服务 |

## 4.2 约束

1. 不新增 React 入口；不引入第二套 UI 栈。
2. 不内嵌 JRE/JAR。
3. 桥版本保持 `1`。
4. 包名 `net.linlan.dsh` 不变。
5. 版本升级不改变签名与数据目录。

---

# 五、风险与回滚

| 风险 | 影响 | 缓解 |
| --- | --- | --- |
| 图标缓存 | 旧 LOGO 残留 | `?v=20261128` + 清 WebView 缓存 |
| 清单哈希过期 | 一致性校验失败 | 重建产物后重新生成清单 |
| 版本漂移 | 壳/产物不一致 | 六处声明一次性收口 |
| H5 产物过期 | 图标与代码不一致 | 从 desktop 重建并重分发 |
| iOS 图标 alpha | 上架被拒 | 生成时合成不透明底 |
| Harmony 128 图标 | 高分辨率偏糊 | 后续升 512/1024 |

**回滚**：回退版本声明与图标资源即可；不涉及数据库与签名变更。

---

# 六、实施与验证

| 阶段 | 内容 | 出口 |
| --- | --- | --- |
| S1 | 版本统一 0.2.2 | 六处一致 |
| S2 | 图标同步与缓存 | md5/尺寸/参数通过 |
| S3 | 专题转附录 + 四件套 | 文档结构收口 |
| S4 | H5 重分发与清单重算 | 一致性校验通过 |
| S5 | 门禁与真机回归 | 脚本/真机通过 |

验证口径：

1. 六处版本检查。
2. desktop ↔ mobile md5、Harmony/H5/public 尺寸。
3. `grep "20261101"` 无残留。
4. `verify_artifact_consistency.mjs`、体积/安全/离线脚本。
5. 三端真机与小程序真机验收（工具链就绪后）。