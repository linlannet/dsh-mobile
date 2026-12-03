# iOS 细化执行清单（M4 · 7.1–7.7 + 9.4）

> 文档类型：逐项执行清单（可直接按序勾选）
> 更新时间：2026-11-29
> 上游：`docs/specs/tasks.md` 7.1–7.7、`docs/specs/roadmap.md` 阶段 3
> 现状基线：`src-tauri/src/lib.rs` 已注册 5 个插件（http/clipboard/notification/deep-link/os），`capabilities/mobile.json` 平台含 iOS，`tauri.conf.json` identifier=`net.linlan.dsh`、CSP 已配、**无自定义命令**、**无 `gen/apple/`**（未 init）。
> 工具链前置：macOS + Xcode 15+ + Apple 团队签名（TestFlight 需要；debug 模拟器不需要）。

---

## 执行约定

- 每完成一项：在本文件勾选 `[x]`，并在 `docs/specs/tasks.md` 勾选对应 `7.x`。
- 每项分开提交，提交信息前缀 `feat(ios):`。
- "文件"列中的 `gen/apple/` 是 Tauri 生成目录（不手改，除非标注）。
- 无 Xcode 时仍可完成 7.2（plist 配置）、7.3/7.4/7.5 的 Rust/Swift 源码编写与 `cargo check`；只有 7.1/7.6/7.7 必须等工具链。

---

## 7.1 初始化 iOS 工程

- [x] **7.1.1 确认 Rust 壳可编译**
  - 文件：`src-tauri/src/lib.rs`、`Cargo.toml`
  - 命令：`cd src-tauri && cargo check`
  - 验收：通过；记录 Rust 版本
- [x] **7.1.2 执行 `tauri ios init`**
  - 命令：`npm run ios:init`（=`tauri ios init`）
  - 产出：`src-tauri/gen/apple/`（含 `.xcodeproj` / `Info.plist` / `LaunchScreen`）
  - 验收：目录生成；`git status` 中生成目录按 `.gitignore` 规则处理
- [x] **7.1.3 对齐 Bundle Identifier**
  - 文件：`gen/apple/**/project.pbxproj`（搜索 `PRODUCT_BUNDLE_IDENTIFIER`）
  - 改动：设为 `net.linlan.dsh`（与 `tauri.conf.json` 一致）
  - 验收：`grep -rn "PRODUCT_BUNDLE_IDENTIFIER" gen/apple` 全为 `net.linlan.dsh`
- [x] **7.1.4 设置最低系统版本**
  - 文件：`gen/apple/**/project.pbxproj`、`tauri.conf.json`（若 Tauri 支持）
  - 改动：`IPHONEOS_DEPLOYMENT_TARGET = 15.0`
  - 验收：配置值为 15.0；低于 15 的设备不可安装
- [x] **7.1.5 Debug 构建**
  - 2026-11-29 验证：`xcodebuild` 模拟器构建 `BUILD SUCCEEDED`；补 `app.windows` 默认窗口后，`simctl install/launch` 成功，WebView 加载 `h5-dist`（HTTP 日志 200，截图非黑屏）。
  - 说明：当前为 `tauri ios dev` + 本地 1430 静态服务；生产内嵌 `frontendDist` 的 `ios build` 仍受签名/Intel archive 限制，待 Apple 团队或 CI。
  - 2026-11-29 修复启动报错：`mobile.json` 绑定 `windows/webviews: ["main"]` 解决 notification 权限拒绝；desktop 前端对移动端 UA 跳过 `agent_status`/`start_agent`。
  - 2026-11-29 方案 A：新增远程连接（`set_remote_base_url` + `ConnectionProfile`），设置→服务增加“远程服务”表单；dev 模式默认 `http://127.0.0.1:8090`，模拟器已加载 1 个模型（deepseek-flash）。
  - 命令：`npm run ios:build -- --debug`
  - 验收：模拟器启动进入 WebView，加载 `h5-dist/index.html` 不白屏（需先完成阶段 0 的产物投递）

---

## 7.2 ATS 与本地网络权限

- [x] **7.2.1 写入 `Info.plist` 本地网络声明**
  - 文件：`gen/apple/dsh-mobile_iOS/Info.plist`（实际路径以 init 产出为准）
  - 键：`NSLocalNetworkUsageDescription` = "用于连接同一局域网内的 DSH 智能体服务"
  - 验收：键值存在且用户可读
- [x] **7.2.2 配置 `NSAllowsLocalNetworking`**
  - 文件：同上，`NSAppTransportSecurity` 字典
  - 改动：`NSAllowsLocalNetworking = true`；**不设置** `NSAllowsArbitraryLoads`
  - 验收：`grep NSAllowsArbitraryLoads` 无结果（或明确为 false）
- [x] **7.2.3 公网 HTTPS 策略确认**
  - 文件：同上
  - 改动：不做全局例外；公网 `http://` 由 ATS 默认阻断
  - 验收：真机访问公网 `http://` 被系统拒绝（7.7 验证）
- [x] **7.2.4 相机与通知用途声明（为 9.4 / 7.5 预留）**
  - 文件：同上
  - 键：`NSCameraUsageDescription` = "用于扫描配对二维码"；通知不需要 plist 键但需运行时请求
  - 验收：两键存在

---

## 7.3 iOS Keychain 凭据插件

- [ ] **7.3.1 新建 Swift 凭据插件目录**
  - 2026-11-29 改为 Rust `security-framework` 实现（`src-tauri/src/credential.rs`），未新建 Swift 插件目录；iOS 目标 `cargo check` 通过。
  - 文件：`src-tauri/plugins/credential_ios/`（新建）
  - 产出：`Package.swift`、`Sources/CredentialIos/CredentialPlugin.swift`、`src-tauri/build.rs` 中注册（若需）
  - 验收：目录结构与 Tauri 2 移动端插件约定一致
- [x] **7.3.2 实现四个命令**
  - 文件：`CredentialPlugin.swift`
  - 命令：`credential_save` / `credential_read` / `credential_delete` / `credential_exists`
  - 参数：`{ ref: String, value?: String }`；只暴露引用，明文只在内存
  - 验收：四个方法可编译；无明文日志
- [ ] **7.3.3 Keychain 访问级别**
  - 当前使用 `security-framework` 默认 accessibility；`AfterFirstUnlockThisDeviceOnly` 需改用 `SecItemAdd` 属性或 Swift 插件，待补。
  - 文件：同上
  - 改动：`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`
  - 验收：卸载重装后旧凭据不可恢复（7.7 实测）
- [x] **7.3.4 在 lib.rs 注册插件**
  - 文件：`src-tauri/src/lib.rs`
  - 改动：`.plugin(credential_ios::init())`（需 Rust 侧桥接声明）
  - 验收：`cargo check` 通过
- [ ] **7.3.5 前端 impl 接入**
  - 文件：`dsh-desktop/src/platform/impl/tauri_credential.ts`（新建；UI 事实源在 desktop）
  - 改动：`credential.*` 走 `invoke("credential_*")`，浏览器端降级为 DEGRADED
  - 验收：`check:boundary` 通过；单测覆盖四方法

---

## 7.4 iOS 文件选择、导出与分享

- [ ] **7.4.1 Swift 文件插件骨架**
  - 文件：`src-tauri/plugins/file_ios/`（新建）
  - 产出：`FilePlugin.swift`
- [ ] **7.4.2 选择（UIDocumentPickerViewController）**
  - 改动：`file_pick` 调起文档选择器，返回宿主令牌 + 文件内容（受限大小）
  - 验收：模拟器中可选文件；取消返回 `CANCELLED`
- [ ] **7.4.3 导出（forExporting）**
  - 改动：`file_export` 用 `UIDocumentPickerViewController(forExporting:)` 落用户可见位置
  - 验收：导出文件可在"文件"App 找到
- [ ] **7.4.4 分享（UIActivityViewController）**
  - 改动：`share_open` 调起系统分享面板
  - 验收：iPad 需指定 `popoverPresentationController.sourceView`
- [ ] **7.4.5 大文件降级**
  - 改动：超过阈值（建议 10MB）拒绝一次性传输，返回明确错误码
  - 验收：`FAILED(payload_too_large)` 有 UI 提示
- [ ] **7.4.6 lib.rs 注册 + 前端 impl**
  - 文件：`src-tauri/src/lib.rs`、`dsh-desktop/src/platform/impl/tauri_file.ts`
  - 验收：`cargo check` + `tsc` 通过

---

## 7.5 iOS 通知、深链、生命周期

- [ ] **7.5.1 Swift 系统插件骨架**
  - 2026-11-29 未新建 Swift 插件；通知/深链/版本复用官方 `notification`/`deep-link`/`api`，Rust 侧补 `send_notification`。
  - 文件：`src-tauri/plugins/system_ios/`（新建）
  - 产出：`SystemPlugin.swift`
- [x] **7.5.2 通知权限与本地通知**
  - 改动：`notify_permission` 查询/请求；`notify_send` 本地通知；拒绝后不重复弹窗
  - 验收：授权/拒绝两态可测
- [x] **7.5.3 深链 `dsh://`**
  - 2026-11-29 已声明 `CFBundleURLTypes`（scheme `dsh`）；desktop 新增 `src/lib/deeplink.ts` 与 `onOpenUrl` 监听，`connect` 路由跳转设置-服务页；token/secret/password 等敏感参数拒绝并 `console.warn`。模拟器 `simctl openurl` 验证跳转成功。
  - 文件：`gen/apple/**/Info.plist`（`CFBundleURLTypes`）
  - 改动：声明 scheme；`onOpenURL` 解析并派发到页面；只接受连接标识/配对码引用
  - 验收：Safari 输入 `dsh://connect?ref=xxx` 可直达；含凭据参数被拒并审计
- [x] **7.5.4 生命周期去重**
  - 改动：`onResume/onPause` 各派发一次；网络变化去重
  - 验收：前后台切换日志各一次事件
- [x] **7.5.5 版本读取**
  - 改动：`app.version` 读 bundle short version
  - 验收：与 `tauri.conf.json` 的 0.2.2 一致

---

## 9.4 iOS 扫码（与 7.x 并行）

- [ ] **9.4.1 Swift 扫码插件**
  - 文件：`src-tauri/plugins/scan_ios/`（新建）
  - 产出：`ScanPlugin.swift`，基于 AVFoundation
- [ ] **9.4.2 权限拒绝降级**
  - 改动：相机拒绝回传 `DENIED`，前端保留手输短码入口（8.3）
  - 验收：拒绝相机后仍可手动配对
- [ ] **9.4.3 取消与错误**
  - 改动：取消返回 `CANCELLED`；无法识别返回明确错误
  - 验收：三种状态各有 UI 表现
- [ ] **9.4.4 lib.rs 注册 + 前端 impl**
  - 文件：`src-tauri/src/lib.rs`、`dsh-desktop/src/platform/impl/tauri_scanner.ts`
  - 验收：`cargo check` + `tsc` 通过

---

## 7.6 TestFlight 签名与构建

- [ ] **7.6.1 配置签名团队**
  - 文件：`gen/apple/**/project.pbxproj`（`DEVELOPMENT_TEAM`）
  - 前置：Apple 开发者账号 + Team ID
  - 验收：值已设置
- [ ] **7.6.2 CI secrets 准备**
  - 仓库 Secrets：`APPLE_CERTIFICATE`（p12 base64）、`APPLE_CERTIFICATE_PASSWORD`、`APPLE_SIGNING_IDENTITY`、`APPLE_ID`、`APPLE_PASSWORD`、`APPLE_TEAM_ID`
  - 验收：六项均已配置（缺一则 7.7 无法归档）
- [ ] **7.6.3 archive + 导出 IPA**
  - 命令：Xcode archive 或 `tauri ios build --release`
  - 验收：IPA 产出且 ≤45MB
- [ ] **7.6.4 上传 TestFlight**
  - 命令：`xcrun altool --upload-app` 或 Transporter
  - 验收：TestFlight 内部测试组可见
- [ ] **7.6.5 CI：iOS 构建**
  - 文件：`.github/workflows/ios_build.yml`（新建）
  - 验收：手动触发可产出 IPA；签名 secrets 齐全时上传 TestFlight

---

## 7.7 iOS 真机 / TestFlight 闭环

- [ ] **7.7.1 连接闭环**
  - 路径：局域网 + HTTPS 各一次；连接—会话列表—对话—流式—审批
  - 验收：无重复消息；控制台无未捕获异常
- [ ] **7.7.2 凭据持久化**
  - 步骤：配对 → 杀进程 → 重启 → 读取凭据
  - 验收：凭据仍有效；卸载重装后需重新配对
- [ ] **7.7.3 ATS 实测**
  - 验收：局域网 `http://` 可连；公网 `http://` 被阻断且有明确提示
- [ ] **7.7.4 文件/分享/通知/扫码**
  - 验收：7.4 / 7.5 / 9.4 各项各跑一次通过
- [ ] **7.7.5 后台恢复**
  - 步骤：后台 5 分钟 → 回前台
  - 验收：先对账再恢复，无重复消息
- [ ] **7.7.6 记录归档**
  - 文件：`docs/specs/mobile_app_evolution/test_records/ios.md`（新建）
  - 内容：机型 / iOS 版本 / 每项结论 / 证据截图
  - 验收：`tasks.md` 7.7 勾选

---

## 2026-11-29 进度

- 已完成：7.1.1–7.1.4、7.2.1–7.2.4、7.3.2（Rust 等价实现）、7.3.4。
- 已完成：7.1.5（模拟器 dev 模式 WebView 加载验证）。
- 阻塞：生产 `ios build` 签名/Intel archive、7.3.1/7.3.3（Swift 插件与访问级别）、7.4–7.7。
- 工具链：已装 XcodeGen 2.48.0（`~/.local/bin`）、投递 `h5-dist`、Rust iOS targets 使用 rustup 工具链。

## 顺序建议

1. **无 Xcode 也可做**：7.3 → 7.4 → 7.5 → 9.4 的 Swift 源码 + Rust 注册 + 前端 impl（`cargo check` / `tsc` 可验）
2. **有 Xcode 后**：7.1 → 7.2 → 7.1.5 debug → 7.7.1–7.7.5 功能验证
3. **有 Apple 账号后**：7.6 → 7.7 的 TestFlight 部分
4. 每项完成即勾选本文件与 `tasks.md`，保持两处同步。
