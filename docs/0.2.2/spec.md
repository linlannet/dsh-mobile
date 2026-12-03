# dsh-mobile v0.2.2 需求规格

> 版本：`0.2.2` | 基线：`0.2.1` | UI 基线：`dsh-desktop 0.2.3` | Runtime 基线：`dsh-java 0.2.3`
>
> **版本定位**：0.2.2 是移动壳工程的版本收口与资产同步版。在不改变平台矩阵与壳层架构的前提下，统一全端版本声明、同步 Harness LOGO 图标、刷新 H5 缓存，并把版本文档收口为“四件套 + 专题附录”。
>
> **范围声明**：本版不新增业务 UI、不引入第二套 React 入口；壳层能力与 0.2.1 保持一致。
>
> **文档声明**：版本目录采用 `spec / design / tasks / release` 四件套；能力矩阵、UI 复用、legacy 映射、调试规格作为专题附录存放于 `appendix/`。长期规划仍在 `docs/specs/`。

---

# 1. 组件定位

## 1.1 核心职责

1. **多端壳层**：Android/iOS（Tauri 2 Mobile）、HarmonyOS（ArkTS + ArkWeb）、微信小程序（Taro）承载同一份 React H5 产物。
2. **版本收口**：Tauri、HarmonyOS、小程序三端版本声明统一为 `0.2.2`。
3. **资产同步**：以 `dsh-desktop/src-tauri/icons` 为唯一图标源，同步 mobile / Harmony / H5 / public。
4. **缓存治理**：替换 LOGO 后刷新 `dsh-icon.png?v=20261128`，避免 WebView 旧图。
5. **产物一致性**：维护 H5 产物清单与跨宿主哈希校验。
6. **文档体系**：版本四件套 + 专题附录，长期规划与版本交付分离。

## 1.2 核心输入

1. `dsh-desktop/src-tauri/icons` 与 `dsh-desktop/public/dsh-icon.png`。
2. `dsh-desktop/dist` H5 构建产物（经 `scripts/distribute_h5.mjs` 投递）。
3. 版本声明：`package.json`、`package-lock.json`、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json`、`harmony/AppScope/app.json5`、`miniapp/package.json`。
4. 能力契约：`src/platform/contract.ts`（14+ 能力域）。
5. 桥协议：`harmony/.../bridge/DshBridge.ets`（`bridge_version=1`）。

## 1.3 核心输出

1. 三端壳产物：APK/AAB、IPA、HAP、微信小程序包。
2. 统一版本标识 `0.2.2`（Harmony `versionCode=1002000`）。
3. 同源图标：mobile 57 文件、Harmony 4 张、H5 256、public 256。
4. H5 产物与 `artifact_manifest.json`。
5. 版本四件套与专题附录。

## 1.4 职责边界

本版**不负责**：

1. **React 业务源码**：唯一事实源为 `dsh-desktop`，mobile 不新建 UI 栈。
2. **内嵌 Agent Runtime**：移动端不内嵌 JRE/JAR，只连接既有承载点。
3. **品牌文案替换**：`DSH Mobile` 等名称本版未改。
4. **Harmony 图标高清化**：沿用 128×128。
5. **真机工具链**：Android SDK / Xcode / DevEco 不在本版交付范围。

---

# 2. 领域术语

**壳工程（shell）**
:: 只承载 WebView/ArkWeb、原生能力桥与构建脚本的工程；不含 React 业务源码。

**同一份 H5 产物**
:: 由 `dsh-desktop` 构建一次，投递到 Android/iOS 内嵌目录与 Harmony `rawfile/h5`。

**产物清单（artifact_manifest）**
:: 记录 H5 产物文件、字节数与 sha256，用于跨宿主一致性校验。

**产物元数据（artifact_meta）**
:: 记录 `content_hash`、`artifact_version`、`contract_version`、`min_bridge_version`。

**桥版本（bridge_version）**
:: 原生桥协议版本，当前为 `1`；新增方法只扩白名单，不破坏旧版本。

**能力域（capability domain）**
:: `transport`/`credential`/`file`/`notify`/`branding` 等跨端统一能力；各端可 FULL/DEGRADED/NONE。

**四件套**
:: 版本目录下的 `spec.md`、`design.md`、`tasks.md`、`release-*.md`。

**专题附录**
:: 能力矩阵、UI 复用、legacy 映射、调试规格；横向设计，不随每版重写。

---

# 3. 角色与边界

## 3.1 核心角色

1. **移动端开发者**：维护壳层、桥与构建脚本。
2. **桌面端维护者**：提供 H5 产物与图标源。
3. **发布者**：打包三端产物、校验一致性与商店合规。
4. **终端用户**：通过 App/小程序连接 Agent 承载点。

## 3.2 外部系统

1. `dsh-desktop`：H5 与图标事实源。
2. `dsh-java`：Agent Runtime。
3. Android SDK、Xcode、DevEco Studio：三端构建工具链。
4. 微信开放平台：小程序 AppID/AppSecret 与后台配置。

## 3.3 交互上下文

```text
dsh-desktop ──构建──► dist ──distribute_h5──► h5-dist/ + harmony/rawfile/h5
     │                                             │
     └─ icons ──拷贝──► mobile/src-tauri/icons      ├─ Android/iOS（Tauri）
                         └─ 缩放 ──► Harmony 4 张  ├─ Harmony（ArkWeb）
                         └─ 256 ──► H5/public      └─ 小程序（Taro）
```

---

# 4. DFX 约束

## 4.1 性能

1. H5 首屏 ≤1MB、完整 ≤4MB gzip（`check_h5_size.mjs`）。
2. 图标按目标尺寸预生成，不在运行时缩放。
3. 壳层启动不阻塞 H5 首屏；桥调用有超时。

## 4.2 可靠性

1. **单一产物**：四处宿主使用同一哈希产物，禁止就地分叉。
2. **版本可追溯**：壳版本、产物版本、契约版本分别记录。
3. **缓存可控**：资源替换必须带新 `?v=`。
4. **失败可诊断**：桥未知方法/版本拒绝并审计。

## 4.3 安全性

1. H5 禁止远程脚本、`eval`、热更新。
2. 凭据只走安全存储，不进 `localStorage`。
3. 公网必须 HTTPS，局域网明文需显式确认。
4. 产物不得含绝对路径、`file://`、sourcemap。

## 4.4 可维护性

1. 图标单一源；版本单一收口点。
2. 文档四件套 + 专题附录，避免每版复制横向设计。
3. 校验脚本可独立执行，可接入 CI。
4. 应用标识（`net.linlan.dsh`）与数据目录不随版本变化。

## 4.5 兼容性

1. 桥版本保持 `1`，新增方法只扩白名单。
2. 最低支持版本由 `version_matrix` 维护。
3. 壳版本独立于 desktop 与 H5 产物版本。
4. 小程序受平台域名白名单与包体限制。

---

# 5. 核心能力

## 5.1 版本一致性

### 5.1.1 Business Rules

1. Tauri 壳：`package.json`、`package-lock.json`（顶层与根包）、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json` 均为 `0.2.2`。
2. Harmony：`versionName=0.2.2`、`versionCode=1002000`。
3. 小程序：`miniapp/package.json` 为 `0.2.2`；微信后台版本独立配置。
4. 文档：四件套与专题附录内部版本均为 `0.2.2`。

### 5.1.2 Acceptance Criteria

1. [检查六处版本] → [均为 0.2.2，无 0.2.0/0.1.0 残留]
2. [检查 versionCode] → [1002000，单调递增]

## 5.2 图标同源与缓存

### 5.2.1 Business Rules

1. 唯一源：`dsh-desktop/src-tauri/icons`（由 `resources/harness.png` 派生）。
2. mobile `src-tauri/icons` 全量同步，md5 一致。
3. Harmony：`AppScope/app_icon.png`、`entry/app_icon.png`、`startIcon.png` 为 128；H5 `dsh-icon.png` 为 256。
4. `public/dsh-icon.png` 为 256，与 H5 同源。
5. 前端引用 `dsh-icon.png?v=20261128`。
6. iOS 图标无 alpha；Android adaptive 背景 `#F0F0F0`、前景透明。

### 5.2.2 Acceptance Criteria

1. [md5 对比] → [desktop ↔ mobile 一致]
2. [sips 检查] → [尺寸/alpha 符合]
3. [grep 缓存参数] → [仅 20261128]
4. [WebView 冷启动] → [显示新 LOGO]

## 5.3 H5 单一产物与清单

### 5.3.1 Business Rules

1. 一次构建：`dsh-desktop` 构建一次。
2. 双宿主投递：`h5-dist/`（Android/iOS）与 `harmony/.../rawfile/h5/`（Harmony）。
3. 清单记录：`artifact_manifest.json` 记录文件、字节数与 sha256。
4. 一致性校验：`verify_artifact_consistency.mjs` / `check_release_consistency.mjs`。
5. 资源替换后必须重新生成清单并重分发。

### 5.3.2 Acceptance Criteria

1. [跨宿主哈希] → [一致]
2. [清单与磁盘] → [逐文件一致]
3. [重分发后] → [`artifact_meta` 版本与壳版本关系正确]

## 5.4 四端壳与桥

### 5.4.1 Business Rules

1. Android/iOS 使用 Tauri 2 Mobile，`frontendDist` 指向 H5 产物。
2. Harmony 使用 ArkWeb 加载 `$rawfile('h5/index.html')`。
3. 小程序使用 Taro 4 + React，复用协议 SDK，不新建 UI。
4. 桥方法必须在白名单内；未知方法/版本拒绝并审计。
5. 移动端不注册 Agent 进程与 Git 命令。

### 5.4.2 Acceptance Criteria

1. [四端启动] → [加载同一 H5]
2. [桥未知方法] → [拒绝并记录]
3. [移动端 Git 入口] → [隐藏/置灰]

## 5.5 发布门禁

### 5.5.1 Business Rules

1. 产物检查：无绝对路径、`file://`、sourcemap。
2. 体积：首屏 ≤1MB、完整 ≤4MB gzip。
3. 安全：无远程脚本、`eval`、热更新。
4. 离线：无 CDN 依赖，可冷启动。
5. 跨仓库：desktop/H5/壳产物哈希一致。
6. 平台边界：`check_platform_boundary.mjs` 不允许业务源码进入 mobile。

### 5.5.2 Acceptance Criteria

1. [执行门禁脚本] → [全部通过]
2. [任一失败] → [CI 红灯]

## 5.6 文档体系

### 5.6.1 Business Rules

1. 版本目录：`spec.md`、`design.md`、`tasks.md`、`release-v0.2.2-development-notes.md`。
2. 专题附录：`appendix/capability_matrix.md`、`ui_reuse_inventory.md`、`legacy_reference_mapping.md`、`spec.md`。
3. 长期规划：`docs/specs/spec.md`、`docs/specs/tasks.md`。
4. 四件套引用附录，不重复横向设计。
5. 后续版本强制四件套结构。

### 5.6.2 Acceptance Criteria

1. [版本目录] → [四件套齐全]
2. [附录] → [四份专题存在且被引用]
3. [docs/specs] → [保留长期规划]

## **5.7 移动端 UI 重设计（iOS / Apple HIG）**

### **5.7.1 Business Rules**

1. **导航形态**：底部 3 Tab（对话/数字人/设置）+ 顶部 NavigationBar；设置完全用 Tab + 二级页替代桌面侧栏入口。
2. **会话**：列表保留项目分组，支持大标题、搜索、下拉刷新、右滑删除；详情为消息流 + `ComposerBar`。
3. **视觉**：跟随系统（语义色）；8pt 网格、16pt 边距、12/16pt 圆角、44×44pt 触摸目标；导航栏 44pt、Tab 49pt、安全区与键盘避让。
4. **单一 H5**：仅新增移动布局壳组件（TabBar/NavBar/ListSection/ListRow/Sheet/Composer/Swipe/Segmented），不新增依赖，禁止第二套 UI；桌面布局不受影响。
5. **本版交付**：计划与高保真预览（见 `ui-redesign-plan.md`、`appendix/ui-preview.html`、`appendix/ui-preview-hig.png`）；编码按 P0–P4 分期执行（见 `tasks.md` §8）。

### **5.7.2 Acceptance Criteria**

1. [查看计划] → [`ui-redesign-plan.md` 含已确认结论与分期]
2. [查看预览] → [浅色 4 屏 + 深色 2 屏 + 设计规范摘录]
3. [编码阶段] → [按 P0–P4 执行，桌面布局与交互不受影响]

---

# 6. 数据与安全约束

1. **不新增数据库**：移动端无本地业务库。
2. **凭据**：Keystore/Keychain/系统安全存储；`localStorage` 仅存非敏感状态。
3. **产物**：不得包含业务源码、sourcemap、绝对路径。
4. **版本**：壳版本 `0.2.2`；产物版本与契约版本由元数据记录，不强行拉平。
5. **图标**：源图 1024，派生文件不改文件名。

---

# 7. 验收标准（版本级）

1. 六处版本声明均为 `0.2.2`；Harmony `versionCode=1002000`。
2. desktop ↔ mobile 图标 md5 一致；Harmony/H5/public 同源。
3. H5 缓存参数为 `20261128`，无旧参数。
4. `artifact_manifest` 重算后与磁盘一致。
5. 门禁脚本通过（依赖安装后）。
6. 四端壳可加载同一 H5；桥白名单生效。
7. 版本目录四件套 + 四份专题附录齐全；CHANGELOG 同步。
8. 移动端 UI 重设计计划与高保真预览已归档（`ui-redesign-plan.md`、`appendix/ui-preview*`），编码按 P0–P4 分期推进。

---

# 8. 边界与后续

| 能力 | v0.2.2 | 后续 |
| --- | --- | --- |
| 品牌文案 | `DSH Mobile` 未改 | 命名确认后替换 |
| Harmony 图标 | 128×128 | 512/1024（待确认） |
| 真机闭环 | 未执行 | 工具链就绪后 |
| 小程序登录 | 客户端+后端已具备 | 微信 AppID/Secret 与真机验收 |
| 产物重分发 | 待执行 | desktop 重建后 |
| 移动 UI 重设计编码 | 计划与预览完成 | 按 P0–P4 分期编码 |

---

## 附：v0.2.2 能力清单

| 序号 | 能力 | 归属 | 状态 |
| --- | --- | --- | --- |
| 1 | 版本统一 0.2.2 | §5.1 | 已实现 |
| 2 | 图标同源与缓存 | §5.2 | 已实现 |
| 3 | H5 单一产物 | §5.3 | 已实现 |
| 4 | 四端壳与桥 | §5.4 | 已实现 |
| 5 | 发布门禁 | §5.5 | 脚本已备，未执行 |
| 6 | 文档四件套 + 附录 | §5.6 | 本版收口 |
| 27 | 移动端 UI 重设计（计划/预览） | §5.7 | 预览已归档，编码按 P0–P4 待办 |