import { Button, ScrollView, Text, Textarea, View } from "@tarojs/components";
import Taro, { useRouter } from "@tarojs/taro";
import { useEffect, useRef, useState } from "react";
import { baseUrl } from "../../config";
import { clear_session, current_session } from "../../sdk/auth";
import { list_messages, send_message, type message_view } from "../../sdk/session";
import "./index.scss";

const DRAFT_KEY = "dsh-miniapp-draft";

export default function Chat() {
  const router = useRouter();
  const session_id = router.params.sessionId ?? "";
  const agent_id = router.params.agentId ?? "";
  const [messages, set_messages] = useState<message_view[]>([]);
  const [draft, set_draft] = useState(() => (Taro.getStorageSync(DRAFT_KEY) as string) || "");
  const [error, set_error] = useState("");
  const [sending, set_sending] = useState(false);
  const poll_timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = async (): Promise<message_view[]> => {
    const session = current_session();
    if (!session) {
      set_error("登录已失效，请返回首页重新登录");
      return [];
    }
    try {
      const items = await list_messages(baseUrl, session_id, session.token);
      set_messages(items);
      return items;
    } catch (cause) {
      const text = cause instanceof Error ? cause.message : "加载消息失败";
      if (text.includes("401")) {
        clear_session();
      }
      set_error(text);
      return [];
    }
  };

  useEffect(() => {
    void load();
    return () => {
      if (poll_timer.current !== null) {
        clearTimeout(poll_timer.current);
      }
    };
  }, [session_id]);

  const poll_until_updated = (before: number, attempt = 0) => {
    if (attempt >= 15) {
      set_error("等待智能体回复超时，可下拉重试");
      set_sending(false);
      return;
    }
    poll_timer.current = setTimeout(async () => {
      const items = await load();
      if (items.length > before) {
        set_sending(false);
        return;
      }
      poll_until_updated(before, attempt + 1);
    }, 2000);
  };

  const on_send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    const session = current_session();
    if (!session) {
      set_error("登录已失效，请返回首页重新登录");
      return;
    }
    set_sending(true);
    set_error("");
    set_draft("");
    Taro.removeStorageSync(DRAFT_KEY);
    const before = messages.length;
    set_messages([...messages, { role: "user", content: text, occurredAt: new Date().toISOString() }]);
    try {
      const reply = await send_message(baseUrl, agent_id, text, session.token);
      if (reply.error) {
        set_error(reply.error);
        Taro.setStorageSync(DRAFT_KEY, text);
      }
      const items = await load();
      if (items.length <= before) {
        poll_until_updated(before);
        return;
      }
      set_sending(false);
    } catch (cause) {
      set_error(cause instanceof Error ? cause.message : "发送失败");
      Taro.setStorageSync(DRAFT_KEY, text);
      set_sending(false);
    }
  };

  return (
    <View className="chat">
      <ScrollView className="chat-scroll" scrollY scrollIntoView="chat-bottom">
        <Text className="chat-hint">降级模式：不支持流式/文件/Git/安全存储；长任务请回桌面端。</Text>
        {messages.length === 0 ? <Text className="chat-empty">暂无消息，发送一条文本开始对话</Text> : null}
        {messages.map((item, index) => (
          <View key={`${item.occurredAt}-${index}`} className={`bubble ${item.role || "assistant"}`}>
            <Text>{item.content}</Text>
          </View>
        ))}
        <View id="chat-bottom" />
      </ScrollView>
      {error ? <Text className="chat-error">{error}</Text> : null}
      <View className="chat-composer">
        <Textarea
          className="chat-input"
          value={draft}
          autoHeight
          placeholder="输入追问内容"
          onInput={(event) => {
            set_draft(event.detail.value);
            Taro.setStorageSync(DRAFT_KEY, event.detail.value);
          }}
        />
        <Button type="primary" loading={sending} disabled={sending} onClick={on_send}>
          发送
        </Button>
      </View>
    </View>
  );
}
