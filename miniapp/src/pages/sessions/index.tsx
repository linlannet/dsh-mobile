import { Text, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useEffect, useState } from "react";
import { baseUrl } from "../../config";
import { clear_session, current_session } from "../../sdk/auth";
import { list_sessions, type session_summary } from "../../sdk/session";
import "./index.scss";

export default function Sessions() {
  const [sessions, set_sessions] = useState<session_summary[]>([]);
  const [message, set_message] = useState("加载中…");

  useEffect(() => {
    const session = current_session();
    if (!session) {
      set_message("未登录，请返回首页微信登录");
      return;
    }
    list_sessions(baseUrl, session.token)
      .then((items) => {
        set_sessions(items);
        set_message(items.length === 0 ? "暂无会话；在桌面端发起对话后会出现在这里" : "");
      })
      .catch((cause) => {
        const text = cause instanceof Error ? cause.message : "加载失败";
        if (text.includes("HTTP 401") || text.includes("401")) {
          clear_session();
          set_message("登录已失效，请返回首页重新登录");
        } else {
          set_message(text);
        }
      });
  }, []);

  const open_chat = (item: session_summary) => {
    Taro.navigateTo({
      url: `/pages/chat/index?sessionId=${encodeURIComponent(item.sessionId)}&agentId=${encodeURIComponent(item.agentId)}&title=${encodeURIComponent(item.title || "会话")}`,
    });
  };

  return (
    <View className="sessions">
      {message ? <Text className="sessions-empty">{message}</Text> : null}
      {sessions.map((item) => (
        <View key={item.sessionId} className="session-item" onClick={() => open_chat(item)}>
          <Text className="session-title">{item.title || "未命名会话"}</Text>
          <Text className="session-preview">{item.lastMessage || item.preview || "暂无消息"}</Text>
          <Text className="session-meta">
            {item.status || "idle"} · {item.updatedAt || item.createdAt || ""}
          </Text>
        </View>
      ))}
    </View>
  );
}
