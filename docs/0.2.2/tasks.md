# dsh-mobile v0.2.2 编码任务清单

> 版本：`0.2.2` | 基线：`0.2.1` | 状态：`[x]` 已完成；`[ ]` 待办/待验证
>
> 覆盖：`spec.md` §5.1–§5.6、`design.md` 第二/三章；专题细节见 `appendix/`。

---

## 1. 版本收口

- [x] `package.json` 升至 0.2.2；验收：读取 version —— `package.json`
- [x] `package-lock.json` 顶层与根包同步 0.2.2；验收：两处一致
- [x] `src-tauri/Cargo.toml` 0.2.2；验收：`cargo metadata`（工具链就绪时）
- [x] `src-tauri/tauri.conf.json` 0.2.2；验收：版本字段一致
- [x] Harmony `versionName=0.2.2`、`versionCode=1002000`；验收：app.json5 —— `harmony/AppScope/app.json5`
- [x] `miniapp/package.json` 0.2.2；验收：版本字段一致

## 2. 图标与缓存

- [x] desktop → mobile `src-tauri/icons` 全量同步；验收：md5 一致（57 文件）
- [x] Harmony `AppScope/app_icon.png`、`entry/app_icon.png`、`startIcon.png` 更新（128）；验收：`sips` 尺寸
- [x] Harmony H5 `dsh-icon.png`（256）；验收：与 `128x128@2x` 同源
- [x] `public/dsh-icon.png`（256）同步；验收：与 H5 一致
- [x] 前端引用刷新 `dsh-icon.png?v=20261128`；验收：无 `20261101` 残留
- [x] iOS 图标无 alpha；验收：`sips -g hasAlpha`
- [x] Android adaptive 背景 `#F0F0F0`、前景透明；验收：mipmap 全量更新

## 3. H5 产物与清单

- [ ] 从 `dsh-desktop` 重建 H5 并 `distribute_h5.mjs` 重分发；状态：待执行（当前产物为 2026-11-06 构建）
- [ ] `gen_artifact_meta.mjs` 重算元数据；状态：待执行
- [ ] `artifact_manifest.json` 重算并验证 `dsh-icon.png`/`index.html` 哈希；状态：待执行
- [ ] `verify_artifact_consistency.mjs` 通过；状态：待执行

## 4. 四端壳与桥

- [x] Android/iOS 共享 Tauri 壳与 `h5-dist` 入口；验收：配置未变 —— `src-tauri/tauri.conf.json`
- [x] Harmony ArkWeb 加载 `rawfile/h5/index.html`；验收：配置未变 —— `harmony/entry/.../Index.ets`
- [x] Harmony 桥白名单 `invoke`/`getVersion`；验收：未知方法拒绝 —— `DshBridge.ets`
- [x] 小程序 Taro 4 骨架与协议 SDK 复用；验收：无第二套 UI
- [ ] 三端真机启动与桥回归；状态：待工具链（Android SDK / Xcode / DevEco）

## 5. 文档结构

- [x] `docs/0.2.2/spec.md` 需求规格；验收：§5 能力与验收齐全
- [x] `docs/0.2.2/design.md` 实现方案；验收：管线/收口/风险齐全
- [x] `docs/0.2.2/tasks.md` 任务清单；验收：状态与验收项明确
- [x] `docs/0.2.2/release-v0.2.2-development-notes.md` 开发说明；验收：验证结论真实
- [x] 四份专题移入 `appendix/` 并在四件套引用；验收：目录结构一致
- [x] `docs/specs/` 保留长期规划；验收：未被版本目录覆盖

## 6. 验证与门禁

- [x] 六处版本一致性检查；验收：均为 0.2.2
- [x] desktop ↔ mobile 图标 md5 检查；验收：一致
- [x] H5 缓存参数检查；验收：`20261128` 唯一
- [ ] `check_h5_artifact/size/security/offline`；状态：`node_modules` 未安装
- [ ] `check_release_consistency` / `desktop_regression`；状态：同上
- [ ] 小程序真机登录与订阅消息；状态：待微信 AppID/AppSecret

## 7. 后续与阻塞

- [ ] 品牌文案 `DSH Mobile` → 新命名；状态：待确认
- [ ] Harmony 图标升 512/1024；状态：待确认
- [ ] 应用商店合规材料与截图；状态：待真机
- [ ] 三端 CI（10.5–10.7）跑通；状态：待构建链

---

## 附：统计与阻塞

- 已完成：26 条
- 待办/待验证：12 条

| 阻塞 | 影响 | 解锁条件 |
| --- | --- | --- |
| H5 未重分发 | 产物与图标/版本不一致 | 从 desktop 重建 |
| 清单哈希过期 | 一致性校验失败 | 重算 manifest |
| `node_modules` 未装 | 门禁脚本不可跑 | `npm ci` |
| 无 Android SDK / Xcode / DevEco | 真机不可验证 | 安装工具链 |
| 微信 AppID/Secret 未配 | 小程序登录 50300 | 配置凭证 |
| 品牌命名未定 | 文案未替换 | 用户确认 |