# 小程序细化执行清单（12.1–12.3）

> 文档类型：逐项执行清单（可直接按序勾选）
> 更新时间：2026-11-29
> 上游：`docs/specs/tasks.md` 12.x、`docs/specs/roadmap.md` 阶段 5
> 现状基线（`miniapp/`）：
> - Taro 4.0.9 + React 18，仅 `src/pages/index/index.tsx` 一个页面（服务器地址 + 微信登录 + 退出）
> - `src/sdk/{http,auth,device}.ts` 已有骨架：HTTPS 校验 + 信封、微信登录（依赖 `/api/miniapp/login`）、设备配对接口
> - `project.config.json`：`appid = "touristappid"`、`urlCheck = true`
> - `config/{dev,prod}.ts` 的 `defineConstants` 为空（无域名/base_url 配置）
> - 无会话列表页、无对话页、无订阅消息 UI
> 前置：微信 AppID/AppSecret（服务端 `/api/miniapp/login` 配置）、公众平台配置域名白名单与订阅消息模板。

---

## 执行约定

- 每完成一项：勾选本文件 + `docs/specs/tasks.md` 对应 `12.x`。
- 每项分开提交，提交信息前缀 `feat(miniapp):`。
- 无微信凭证时，12.2 的**代码工作**（配置结构、流程、降级）可先做，只有真机联调等凭证。

---

## A. 配置与域名白名单（12.2 前置）

- [ ] **A.1 建立 base_url 配置**
  - 文件：`miniapp/config/dev.ts`、`miniapp/config/prod.ts`
  - 改动：`defineConstants` 增加 `BASE_URL`（dev 指向本地/测试 HTTPS；prod 指向正式域名）
  - 用法：页面 `import { BASE_URL } from "@/config"` 或 Taro 全局变量
  - 验收：`grep BASE_URL config/*.ts` 有值；页面不再硬编码 `"https://"`
- [ ] **A.2 替换 touristappid**
  - 文件：`miniapp/project.config.json`
  - 改动：`appid` 改为真实小程序 AppID
  - 验收：`grep touristappid` 无结果
- [ ] **A.3 域名白名单清单**
  - 文件：`miniapp/README.md`（新增「域名白名单」小节）
  - 内容：列出需在微信公众平台 → 开发管理 → 服务器域名 配置的 request 合法域名（HTTPS）、socket 合法域名（如无 WebSocket 可留空）
  - 验收：清单与实际 `BASE_URL` 一致；文档说明"本地调试可在开发者工具关闭域名校验"
- [ ] **A.4 服务端小程序配置对齐**
  - 文件：`dsh-java` 的 `application.yml`（跨仓库）
  - 改动：`dsh.miniapp.wechat.appid/secret` 通过环境变量 `DSH_MINIAPP_WECHAT_APPID/SECRET` 注入
  - 验收：服务端 `/api/miniapp/login` 返回 `code=00000`；错误码 50300 不再出现

---

## B. 登录态与会话安全（12.2）

- [ ] **B.1 会话有效期校验**
  - 文件：`miniapp/src/sdk/auth.ts`
  - 改动：`current_session()` 增加 `expiresAt` 检查，过期自动 `clear_session()` 并返回 null
  - 验收：构造过期 session 测试返回 null
- [ ] **B.2 登录态失效恢复不丢草稿**
  - 文件：`miniapp/src/pages/index/index.tsx`（及后续对话页）
  - 改动：401/会话过期时先保存草稿到 `Taro.setStorageSync("dsh-miniapp-draft", ...)`，再重新登录，登录后恢复草稿
  - 验收：模拟过期后重登，草稿内容保留
- [ ] **B.3 不使用长期主凭据**
  - 文件：`miniapp/src/sdk/auth.ts`、`http.ts`
  - 改动：仅使用服务端签发的短期 `token`（`expiresAt`），不存储设备 Bearer Token / API Key
  - 验收：`grep -i "api_key\|device_token" miniapp/src` 无结果
- [ ] **B.4 X-API-Key 兼容开关（可选）**
  - 文件：`miniapp/src/sdk/http.ts`
  - 改动：开发环境可通过 header 注入测试 Key，生产构建剔除
  - 验收：prod 构建无 Key 注入路径

---

## C. 轻量业务页面（12.1 补齐）

> 目标：会话列表 + 消息查看 + 文本追问 + 简版审批，不复制桌面 UI。

- [ ] **C.1 会话列表页**
  - 文件：`miniapp/src/pages/sessions/index.tsx`（新建）+ `app.config.ts` 注册路由
  - 改动：调 `/api/sessions`（或后端实际路径）显示列表，点击进入对话页
  - 验收：真机预览可见会话列表；无数据有空态
- [ ] **C.2 对话页：消息展示**
  - 文件：`miniapp/src/pages/chat/index.tsx`（新建）
  - 改动：调 `/api/sessions/{id}/timeline`，显示消息列表（role/content/时间）
  - 验收：消息按序展示；长文本折叠
- [ ] **C.3 对话页：文本追问（降级为提交 + 轮询对账）**
  - 文件：同上
  - 改动：`POST /api/sessions/{id}/message` 提交；用 `setInterval` 轮询 timeline（建议 3s）对新 seq 消息；不使用 WebSocket/SSE
  - 验收：发送后 3 秒内可见回复；无重复消息（按 seq 去重）
- [ ] **C.4 简版审批/问答卡片**
  - 文件：同上
  - 改动：识别 timeline 中的 `approval`/`question` 事件，渲染"允许/拒绝"按钮，调 `/api/approvals/{id}` 提交
  - 验收：审批按钮可点；提交后状态更新；无审批权限时隐藏
- [ ] **C.5 能力降级入口**
  - 文件：各页面
  - 改动：文件/Git/插件/数字人编排入口隐藏，或显示"请在 App 中打开"引导
  - 验收：小程序端无死链；引导文案清晰

---

## D. 订阅消息（12.2）

- [ ] **D.1 申请订阅消息模板**
  - 平台：微信公众平台 → 订阅消息 → 选用模板（如"任务完成通知"）
  - 产出：模板 ID 列表
  - 验收：记录模板 ID 到 `miniapp/README.md`
- [ ] **D.2 配置模板 ID**
  - 文件：`miniapp/config/{dev,prod}.ts`
  - 改动：`defineConstants` 增加 `SUBSCRIBE_TMPL_IDS`
  - 验收：构建后页面可读取
- [ ] **D.3 订阅授权入口**
  - 文件：`miniapp/src/pages/chat/index.tsx`（或设置页）
  - 改动：点击"开启任务通知"调 `request_subscribe(SUBSCRIBE_TMPL_IDS)`（SDK 已有）
  - 验收：授权成功/拒绝各有提示；拒绝后不重复弹窗
- [ ] **D.4 服务端推送对接**
  - 文件：`dsh-java`（跨仓库，任务完成后在事件流里触发）
  - 改动：任务完成/审批到达时调用微信订阅消息 API
  - 验收：真机可收到订阅消息

---

## E. 包体与门禁（12.3）

- [ ] **E.1 运行 `npm run typecheck`**
  - 命令：`cd miniapp && npm install && npm run typecheck`
  - 验收：通过（当前 `node_modules` 未装）
- [ ] **E.2 运行 `npm run build:weapp`**
  - 命令：同上
  - 验收：`miniapp/dist/` 产出
- [ ] **E.3 包体门禁**
  - 命令：`node scripts/check_size.mjs`
  - 验收：主包 ≤2MB、总包 ≤20MB；超标时按提示裁剪
- [ ] **E.4 真机预览全流程**
  - 命令：微信开发者工具导入 `miniapp/` → 预览
  - 验收：登录 → 会话列表 → 对话 → 审批 → 订阅消息全链路通过

---

## 顺序建议

1. **无凭证先做**：A.1（配置结构）、B.1/B.3（会话安全）、C.1–C.5（页面骨架）、E.1/E.2（类型检查与构建）
2. **有 AppID/凭证后**：A.2/A.3/A.4（配置与域名）、B.2（登录恢复）、D.1–D.4（订阅消息）
3. **真机阶段**：E.3/E.4 + 12.2 勾选

> 提示：小程序是**可选交付形态**，不阻塞三端 App 发布；若优先级调整，可只完成 A/B/C 的骨架，D/E 延后。
