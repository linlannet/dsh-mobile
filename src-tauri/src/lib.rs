mod credential;
mod mobile_compat;
mod notification;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_os::init())
        .invoke_handler(tauri::generate_handler![
            credential::save_credential,
            credential::read_credential,
            credential::delete_credential,
            credential::credential_exists,
            notification::send_notification,
            notification::notify_permission,
            notification::notify_request_permission,
            mobile_compat::agent_status,
            mobile_compat::start_agent,
            mobile_compat::stop_agent,
            mobile_compat::project_git_branches,
            mobile_compat::switch_project_git_branch,
            mobile_compat::project_git_changes,
            mobile_compat::project_file_diff,
            mobile_compat::read_local_text_file,
            mobile_compat::local_file_stamp,
            mobile_compat::existing_local_files,
            mobile_compat::local_file_metas,
            mobile_compat::local_path_kinds,
            mobile_compat::list_directory,
            mobile_compat::pick_local_directory,
            mobile_compat::pick_local_file,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}