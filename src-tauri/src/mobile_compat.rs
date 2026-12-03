//! 移动端命令兼容层。
//!
//! 移动端不内嵌 JAR、无文件系统/Git 工作区；这里提供与 desktop 同名的命令，
//! 返回明确的移动端语义（远程服务就绪 / 功能不可用提示），
//! 避免前端收到 "Command not found" 崩溃弹窗。

use serde_json::json;

/// 移动端不内嵌 JAR；服务状态固定为"已连接远程服务"。
/// port=1 仅作占位，实际请求由前端 remote_base_url 重定向到远程地址。
#[tauri::command]
pub fn agent_status() -> Result<serde_json::Value, String> {
    Ok(json!({
        "status": "running",
        "port": 1,
        "jarPath": null,
        "message": "移动端连接远程智能体服务",
        "runtimeStatus": "ready",
        "runtimeSource": null,
        "javaPath": null,
        "javaVersion": null,
        "apiKey": null,
    }))
}

/// 移动端不允许拉起本地 JAR；提示走远程服务。
#[tauri::command]
pub fn start_agent() -> Result<serde_json::Value, String> {
    Err("移动端不内嵌智能体服务，请在设置 → 服务中配置远程地址".to_owned())
}

#[tauri::command]
pub fn stop_agent() -> Result<(), String> {
    Ok(())
}

#[tauri::command]
pub fn project_git_branches(_path: String) -> Result<serde_json::Value, String> {
    Err("移动端暂不支持 Git 操作，请在桌面端使用".to_owned())
}

#[tauri::command]
pub fn switch_project_git_branch(_path: String, _branch: String) -> Result<serde_json::Value, String> {
    Err("移动端暂不支持 Git 操作，请在桌面端使用".to_owned())
}

#[tauri::command]
pub fn project_git_changes(_path: String) -> Result<serde_json::Value, String> {
    Err("移动端暂不支持 Git 操作，请在桌面端使用".to_owned())
}

#[tauri::command]
pub fn project_file_diff(_path: String, _file_path: String) -> Result<serde_json::Value, String> {
    Err("移动端暂不支持文件差异查看，请在桌面端使用".to_owned())
}

#[tauri::command]
pub fn read_local_text_file(_path: String) -> Result<String, String> {
    Err("移动端暂不支持读取本地文件，请在桌面端使用".to_owned())
}

#[tauri::command]
pub fn local_file_stamp(_path: String) -> Option<()> {
    None
}

#[tauri::command]
pub fn existing_local_files(_paths: Vec<String>) -> Vec<String> {
    Vec::new()
}

#[tauri::command]
pub fn local_file_metas(_paths: Vec<String>) -> Vec<Option<u64>> {
    Vec::new()
}

#[tauri::command]
pub fn local_path_kinds(_paths: Vec<String>) -> Vec<Option<String>> {
    Vec::new()
}

#[tauri::command]
pub fn list_directory(_path: String, _show_hidden: bool) -> Result<serde_json::Value, String> {
    Err("移动端暂不支持浏览目录，请在桌面端使用".to_owned())
}

#[tauri::command]
pub fn pick_local_directory() -> serde_json::Value {
    serde_json::Value::Null
}

#[tauri::command]
pub fn pick_local_file() -> Option<()> {
    None
}
