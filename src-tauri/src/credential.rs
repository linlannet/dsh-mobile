//! 移动端凭据存储。
//!
//! iOS 使用系统 Keychain（Security.framework），只保存 `credentialRef -> secret`
//! 的引用与密文；业务表、事件流与日志不出现明文。
//! 其他平台暂未实现，返回明确错误，避免误用不安全存储。

#[cfg(target_os = "ios")]
mod imp {
    use security_framework::passwords::{
        delete_generic_password, get_generic_password, set_generic_password,
    };

    const SERVICE: &str = "net.linlan.dsh";

    pub fn save(credential_ref: &str, secret: &str) -> Result<(), String> {
        if credential_ref.trim().is_empty() {
            return Err("credentialRef 不能为空".to_owned());
        }
        set_generic_password(SERVICE, credential_ref, secret.as_bytes())
            .map_err(|error| format!("Keychain 写入失败：{error}"))
    }

    pub fn read(credential_ref: &str) -> Result<Option<String>, String> {
        match get_generic_password(SERVICE, credential_ref) {
            Ok(bytes) => String::from_utf8(bytes)
                .map(Some)
                .map_err(|_| "Keychain 凭据不是有效 UTF-8".to_owned()),
            Err(_) => Ok(None),
        }
    }

    pub fn delete(credential_ref: &str) -> Result<(), String> {
        match delete_generic_password(SERVICE, credential_ref) {
            Ok(()) => Ok(()),
            Err(_) => Ok(()),
        }
    }
}

#[cfg(not(target_os = "ios"))]
mod imp {
    pub fn save(_credential_ref: &str, _secret: &str) -> Result<(), String> {
        Err("当前平台尚未实现凭据存储（iOS 使用 Keychain）".to_owned())
    }

    pub fn read(_credential_ref: &str) -> Result<Option<String>, String> {
        Err("当前平台尚未实现凭据存储（iOS 使用 Keychain）".to_owned())
    }

    pub fn delete(_credential_ref: &str) -> Result<(), String> {
        Err("当前平台尚未实现凭据存储（iOS 使用 Keychain）".to_owned())
    }
}

/// 保存凭据；参数名与 desktop `save_credential` 契约一致。
#[tauri::command]
pub fn save_credential(credential_ref: String, secret: String) -> Result<(), String> {
    imp::save(&credential_ref, &secret)
}

/// 读取凭据；不存在时返回 `None`。
#[tauri::command]
pub fn read_credential(credential_ref: String) -> Result<Option<String>, String> {
    imp::read(&credential_ref)
}

/// 删除凭据；不存在时视为成功。
#[tauri::command]
pub fn delete_credential(credential_ref: String) -> Result<(), String> {
    imp::delete(&credential_ref)
}

/// 凭据是否存在；仅返回布尔值，不暴露明文。
#[tauri::command]
pub fn credential_exists(credential_ref: String) -> Result<bool, String> {
    imp::read(&credential_ref).map(|value| value.is_some())
}
