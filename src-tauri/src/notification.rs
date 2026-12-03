//! 移动端本地通知。
//!
//! 复用已注册的 `tauri-plugin-notification`；前端沿用 desktop 的
//! `native_invoke("send_notification", { title, body })` 契约，无需分支。

use tauri_plugin_notification::NotificationExt;

/// 发送本地通知；未授权时由系统静默丢弃，不阻塞业务。
#[tauri::command]
pub fn send_notification(
    app: tauri::AppHandle,
    title: String,
    body: String,
) -> Result<(), String> {
    app.notification()
        .builder()
        .title(title)
        .body(body)
        .show()
        .map_err(|error| format!("发送通知失败：{error}"))
}

/// 查询通知授权状态（granted / denied / prompt / default）。
#[tauri::command]
pub fn notify_permission(app: tauri::AppHandle) -> Result<String, String> {
    app.notification()
        .permission_state()
        .map(|state| format!("{state:?}").to_lowercase())
        .map_err(|error| format!("读取通知权限失败：{error}"))
}

/// 请求通知授权；拒绝后不重复弹窗，由前端负责引导设置。
#[tauri::command]
pub fn notify_request_permission(app: tauri::AppHandle) -> Result<String, String> {
    app.notification()
        .request_permission()
        .map(|state| format!("{state:?}").to_lowercase())
        .map_err(|error| format!("请求通知权限失败：{error}"))
}
