# dsh-mobile 移动端 UI 重设计计划（iOS / Apple HIG）

> 版本：`0.2.2` UI 专项 | 基线：`dsh-desktop 0.2.3` 的 H5 产物 | 平台：iOS 优先，Android/Harmony/小程序共用同一 H5
> 文档性质：**计划（已确认）**。编码自 P0 起步，任务见 `tasks.md` §12；高保真预览见 `appendix/ui-preview.html` 与 `appendix/ui-preview-hig.png`。

## 1. 现状与差距

### 1.1 当前结构（实读）

- 桌面端 `app-shell` = 顶部三段式工具栏（左 ☰ / 中标题 / 右 DockTab）+ 左侧栏 + 主内容。
- 视图只有 `conversation` / `settings` / `digital-humans`；设置页为**双栏**（`set-nav` + 内容区）。
- 移动端目前只做了 3 处 `@media (max-width: 480px)`：侧栏抽屉、安全区内边距、顶部 toolbar 收窄。
- 组件 33 个（含 App.tsx 34），移动端复用同一份 React H5。

### 1.2 具体问题

| 问题 | 表现 | 根因 |
| --- | --- | --- |
| 界面被压缩 | 主内容窄、文字换行密 | 仍套用桌面三段式与桌面间距 |
| 按钮形状不对 | 小按钮被拉成长条/圆角不一致 | 全局 `min-height:44px` 作用于所有按钮 |
| 导航不符合 iOS 习惯 | 侧栏抽屉 + 顶部 ☰，无底部 Tab | 直接复用桌面侧栏 |
| 设置页像桌面 | 左导航 + 右内容双栏 | 未做移动单列 |
| 输入区拥挤 | 工作区/审批/模型挤在底部 | 桌面 composer 未重排 |

## 2. 设计目标与原则

### 2.1 目标

1. **像 iOS App**：底部 Tab、导航栏、分组列表、Sheet、44pt 触摸目标、安全区与键盘避让。
2. **不推翻业务**：复用桌面 L0/L1 组件与业务模型，只重写移动布局壳与交互表现。
3. **单一 UI 栈**：不引入 React Native / 第二套 UI；所有改动仍在同一份 H5。
4. **可访问性**：动态字体、VoiceOver 标签、对比度、减少动效。

### 2.2 原则（Apple HIG）

- **Clarity**：层级清晰，一屏一个主任务；内容优先，chrome 最少。
- **Deference**：导航与控件克制，使用系统语义色与材质。
- **Depth**：用导航栈与 Sheet 表达层级，不用桌面式多栏。
- **Consistency**：同一控件在会话/设置/数字人里尺寸、圆角、间距一致。

## 3. 信息架构（IA）

### 3.1 底部 Tab（3 项）

| Tab | 根页面 | 说明 |
| --- | --- | --- |
| 对话 | 会话列表（大标题） | 搜索、项目分组、下拉刷新、右滑删除、右下“新对话” |
| 数字人 | 数字人目录 | 2 列卡片，点击进详情 Sheet |
| 设置 | 设置分组列表 | 账号、模型、连接器、服务、移动设备、关于 |

> Tab Bar 固定底部，安全区下方；图标 + 文字，选中态用 `systemBlue`，未选中 `secondaryLabel`。

### 3.2 导航栈

- **会话列表 → 会话详情**：push，导航栏内联标题（会话标题），左返回、右“更多”（重命名/删除/产物）。
- **会话详情输入**：底部 `ComposerBar` 固定，键盘弹出时上移。
- **设置 → 二级页**：push 单列列表；表单用分组列表（Inset Grouped）。
- **创建/确认类**：Sheet（半屏）+ 取消/完成。

### 3.3 页面清单

| 页面 | 类型 | 关键元素 |
| --- | --- | --- |
| 会话列表 | NavigationStack 根 | 大标题“对话”、搜索、分组、行右滑操作、FAB |
| 会话详情 | Push | NavBar、消息流、ComposerBar、滚动到底部 |
| 数字人目录 | Tab 根 | 大标题、搜索、2 列卡片 |
| 数字人详情 | Sheet/Push | 头像、描述、能力、开始对话 |
| 设置 | Tab 根 | Inset Grouped 分组列表 |
| 模型设置 | Push | 列表 + 添加模型 Sheet |
| 连接器 | Push | 卡片列表 + 连接/断开/诊断 |
| 远程服务 | Push | Base URL、API Key、连接状态 |
| 账号 | Push | 登录状态、退出 |
| 关于 | Push | 版本、协议、开源许可 |

## 4. 视觉规范（Design Tokens）

### 4.1 字体（SF Pro / 动态字体）

| 语义 | 字号/字重 | 用途 |
| --- | --- | --- |
| Large Title | 34 / Bold | Tab 根页大标题 |
| Title 2 | 22 / Bold | 二级页标题 |
| Headline | 17 / Semibold | 行标题 |
| Body | 17 / Regular | 正文、消息 |
| Callout | 16 / Regular | 次要说明 |
| Subhead | 15 / Regular | 辅助信息 |
| Footnote | 13 / Regular | 时间、状态 |
| Caption | 12 / Regular | 标签、徽标 |

要求：支持 `-apple-system` 字体栈与 `font: -apple-system-body` 动态字体；不用固定 px 锁死正文。

### 4.2 颜色（语义色）

- 背景：`systemBackground` / `secondarySystemBackground`（分组列表底）。
- 文本：`label` / `secondaryLabel` / `tertiaryLabel`。
- 分隔：`separator`（1px，透明度随深浅色）。
- 强调：`systemBlue`（主按钮、选中、链接）。
- 危险：`systemRed`（删除、退出、高风险审批）。
- 深色模式跟随系统，不自定义硬编码色值。

### 4.3 布局与间距

- 8pt 网格；页面左右 16pt；分组列表 Inset 16pt；卡片圆角 12pt（大卡片 16pt）。
- 触摸目标最小 44×44pt；图标按钮 44×44，视觉图标 22pt。
- 导航栏高度 44pt + 顶部安全区；Tab Bar 49pt + 底部安全区。
- 列表行高：单行 44、双行 60–68；分隔线左对齐文本。

### 4.4 材质与层级

- 导航栏/Tab Bar：半透明 + `backdrop-filter: blur(20px)`，滚动时显示分隔线。
- Sheet：圆角 16、顶部 grabber、背景遮罩 40%。
- 卡片：`secondarySystemBackground`，无重投影；仅浮层用轻投影。

## 5. 组件规划

### 5.1 新增移动壳组件（布局层，不含业务）

| 组件 | 职责 |
| --- | --- |
| `MobileTabBar` | 3 Tab、选中态、安全区 |
| `MobileNavBar` | 返回、标题、右侧操作、大标题折叠 |
| `MobileListSection` | Inset Grouped 分组容器 |
| `MobileListRow` | 图标、标题、副标题、右侧值/箭头、44pt |
| `MobileSheet` | 半屏/全屏 Sheet、grabber、键盘避让 |
| `MobileComposerBar` | 输入、发送、附件“+”、模型/审批入口 |
| `MobileSwipeActions` | 右滑删除/重命名 |
| `MobileSegmented` | 分段控件（如消息/产物） |

### 5.2 复用与改造

- 复用：`ConversationView` 的消息渲染、`ArtifactPreview`、`ApprovalCard`、`ConnectorsSettings` 的业务逻辑。
- 改造：`SettingsView` 拆出移动单列渲染分支；`Sidebar` 在移动端不再作为主导航（保留为会话列表的“项目筛选”Sheet）。
- 禁止：复制一套业务组件形成第二套 UI。

## 6. 交互与动效

1. **导航转场**：push 从右滑入 250ms ease-out；返回反向。
2. **Sheet**：底部滑入 300ms，支持下拉关闭。
3. **下拉刷新**：会话列表/数字人目录。
4. **滑动操作**：会话行右滑“删除/重命名”。
5. **长按菜单**：消息/文件长按复制、分享、引用。
6. **Haptic**：发送、删除、审批用轻触反馈；Web 端降级为无。
7. **键盘**：Composer 跟随键盘上移，滚动到底部；收起键盘保留草稿。
8. **减少动效**：`prefers-reduced-motion` 下关闭转场。

## 7. 实现方案（不新增依赖）

### 7.1 平台判定与布局切换

- 复用 `is_mobile_shell()` 与 `@media (max-width: 480px)`；新增 `MobileShell` 条件渲染：
  - 移动端：`MobileTabBar` + `MobileNavBar` + 内容区 + 可选 `MobileComposerBar`。
  - 桌面端：保留现有 `app-toolbar` + `Sidebar` 双栏。
- 不改 `agent-client` / 业务模型；仅调整布局与导航状态。

### 7.2 状态与路由

- 不引入 react-router；用现有 `activeView` + 新增 `mobileTab`（conversation/digital-humans/settings）与 `mobileStack`（页面栈）。
- 返回手势：监听 `popstate`/触摸边缘，回退栈顶。

### 7.3 样式组织

- 新增 `src/styles/mobile.css`（或 styles.css 内 `@layer mobile`），只作用于 `max-width:480px` 与 `.mobile-shell`。
- 使用 CSS 变量：`--ios-bg`、`--ios-label`、`--ios-separator`、`--ios-blue`、`--safe-area-*`、`--keyboard-inset`。
- 深色模式用 `prefers-color-scheme`。

### 7.4 可访问性

- 所有图标按钮 `aria-label`；Tab 用 `role="tablist"`/`aria-selected`。
- 对比度 ≥ 4.5:1；动态字体不截断关键操作。
- VoiceOver 顺序：导航栏 → 内容 → 底部操作。

## 8. 分期计划

| 阶段 | 范围 | 出口 |
| --- | --- | --- |
| **P0 设计令牌与导航骨架** | Tokens、`MobileTabBar`、`MobileNavBar`、安全区/键盘、移动 Shell 切换 | 移动端出现 3 Tab + NavBar，桌面不变 |
| **P1 对话** | 会话列表（大标题/搜索/分组/滑动）、会话详情、ComposerBar | 对话全流程可用，按钮 44pt，无压缩 |
| **P2 设置** | 设置分组列表、模型/远程服务/连接器/账号二级页 | 设置单列可用，保存即时联动 |
| **P3 数字人与扩展** | 数字人目录/详情、审批卡、产物 Sheet | 主要业务页移动化 |
| **P4 品质** | 深色模式、动态字体、VoiceOver、转场、性能 | HIG 检查表通过 |

> 不给出时间估算；按阶段确认后逐项拆任务（沿用 `docs/specs/tasks.md` 编号）。

## 9. 验收清单（HIG）

1. 所有可点击目标 ≥44×44pt。
2. 导航栏/Tab Bar 半透明、滚动分隔线、安全区正确。
3. 深色/浅色均使用语义色，无硬编码白底。
4. 动态字体放大到 200% 不截断主操作。
5. 键盘弹出时 Composer 不被遮挡。
6. 会话列表支持下拉刷新与右滑删除。
7. 设置页为单列分组列表，无桌面双栏。
8. VoiceOver 可读出 Tab、返回、发送、删除。
9. 横屏（iPhone）不破版；iPad 后续单独适配。
10. 桌面端布局与交互不受影响。

## 10. 风险与边界

| 风险 | 影响 | 缓解 |
| --- | --- | --- |
| 移动壳与桌面共用组件导致条件分支膨胀 | 维护成本 | 只允许布局壳分支，业务组件不改语义 |
| `backdrop-filter` 在 WKWebView 性能 | 滚动掉帧 | 仅导航/Sheet 使用，列表不用 |
| 单一 H5 产物包体 | 启动变慢 | 不新增 UI 依赖；按需加载保留 |
| 双 UI 栈 | 违反既定约束 | 移动组件仅布局层，禁止复制业务 |
| 生产 archive 未签名 | 无法真机验收 | 先用模拟器 dev 验收，签名后回归 |

## 11. 已确认结论（2026-11-29）

1. 底部 Tab 定为 **对话 / 数字人 / 设置** 三项，不加“更多”收纳；
2. 会话“项目分组”保留为移动端分组；
3. 设置完全用 Tab + 二级页替代桌面侧栏入口；
4. 视觉跟随系统，统一使用语义色；
5. 高保真静态预览已完成并归档于 `appendix/`。
## 12. Workbuddy 形式对齐（2026-11-29）

> 用户确认按参考工程 WorkBuddy 的界面形式重排移动端（任务列表式首页 + 我的页 + 底部 Tab）。

- 底部 Tab 调整：**对话 / 数字人 / 我的**（原“设置”改名“我的”）。
- 对话列表页：保留大标题“对话”、搜索、项目分组；新增右上 ＋ 新建、置顶会话优先“置顶”分组。
- 会话详情：顶部换移动导航（返回列表 + 会话标题 + •••），去掉桌面三段式与侧栏抽屉入口。
- 会话操作浮层：置顶/取消置顶、删除会话、取消（复用 `togglePinSession`/`deleteSession`）。
- 我的页：用户卡（昵称/企业账号状态，未登录引导）+ Inset Grouped 分组设置 + 版本号。
- 待办：产物卡片与“全部产物(n)”入口（缺会话产物清单数据源，待桌面补）、“自动朗读”无对应能力跳过。
- 已在模拟器验证对话列表页；详情浮层与我的页待人工点验。

### 数字人 Tab 修复（2026-11-30 00:42）

- 根因：数字人 Tab 之前复用桌面 `standalone` 页（大 hero + 双栏 catalog），移动端样式未适配导致“样式完全乱”。
- 修复：移动 Tab 直接渲染 `DigitalHumanCatalog`（大标题“数字人”＋右上 ＋ 向导），`@media 480` 下 catalog 单列、隐藏桌面标题；`AddDigitalHumanWizard` 弹窗在移动分支内保留。
- 深链：`dsh://tab?name=digital-humans|settings|conversation` 可直达对应 Tab（调试/自动化）。
- 已验证：模拟器截图 `dsh-ios-dh-final.png`（空态 + Tab 高亮）；待人工点验 Tab 点击切换与添加向导。

### 对话列表页 WorkBuddy 化（2026-11-30 01:14）

- 按用户反馈重排对话列表页：移除大标题、搜索框、项目分组标题、头像/摘要/时间，改为顶部“新建对话”主按钮 + 置顶区 + 紧凑单行任务列表（对齐 IMG_1257）。
- 交互保持：默认进入对话详情（IMG_1256），左上角展开/返回列表；底部 Tab 不变。
- 数据：置顶区用 pinnedSessionIds；行点击 selectSession；搜索与分组逻辑保留在桌面侧栏，移动端暂移除（组件可回退）。
- 已验证：模拟器截图 dsh-ios-wb-list2.png。

### 数字人列表恢复（2026-11-30 11:31）

- 现象：添加数字人成功，但重进数字人 Tab 显示空态。
- 根因两个：① 深链刷新闭包捕获过期 `port`（null），走 `127.0.0.1:1` 失败后回退本地空缓存；② `remote_base_url` 覆盖是模块内存变量，H5 重载即丢失。
- 修复：`remote_base_url` 持久化到 localStorage（启动读回；桌面路径主动清空）；深链刷新改用 `portRef.current` 并总是刷新。
- 已验证：模拟器数字人 Tab 显示 3 个数字人卡片，选中详情纵向排列（编辑/健康检查/删除可用）。

### 四 Tab 改版：对话 / 项目 / 发现 / 搜索（2026-11-30 12:13）

> 参考 App Store（iOS）界面形式（IMG_1273–1276）：分类标签、卡片网格、Inset Grouped 账户页、顶部搜索框。

- 底部 Tab 更新为 **对话 / 项目 / 发现 / 搜索**（原"数字人/我的"并入调整）。
- **右上角设置齿轮**：四个 Tab 根页右上角齿轮 → 设置页（IMG_1274 形式）：顶部账户卡 + Inset Grouped 全部设置（desktop 全部设置功能保持一致：模型/连接器/MCP/技能/飞书 Bot/远程服务/移动设备/数字人/偏好/插件/CLI/关于）+ 退出登录；返回回原 Tab。
- **项目 Tab**：App Store 卡片网格（2 列，名称/协作数字人数），点卡片进项目协作详情（成员含数字人，切换项目 Sheet，添加数字人向导）；"我的"里的数字人配置已移除。
- **发现 Tab**：分类 chips（数字人/技能/模板）+ 数字人卡片 + 技能模板卡。
- **搜索 Tab**：App Store 式大搜索框（"搜索会话、项目、数字人"）+ 分类入口 + 按会话/项目/数字人过滤。
- **对话 Tab**：保留 WorkBuddy 任务列表式（新建按钮/置顶区/紧凑行）+ 右上齿轮。
- 深链：`dsh://settings` 打开设置页；`dsh://tab?name=projects|discover|search|conversation` 切 Tab。
- 已验证（模拟器截图）：发现页、设置页（未登录账户卡 + 全部设置分组）、项目 Tab、对话列表均正常渲染；Tab 切换逻辑 `handleMobileTab`/深链已同步。
