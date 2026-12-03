import { request } from "./http";

export interface session_summary {
  sessionId: string;
  title: string;
  preview: string;
  status: string;
  createdAt: string;
  agentId: string;
  workspaceId: string;
  lastMessage: string;
  modelCode?: string;
  updatedAt?: string;
}

export interface message_view {
  role: string;
  content: string;
  blocks?: unknown[];
  occurredAt: string;
}

export interface send_reply {
  agentId?: string;
  sessionId?: string;
  status?: string;
  messages?: unknown[];
  artifacts?: string[];
  error?: string;
}

/** 会话列表：复用 Web 控制台查询契约。 */
export function list_sessions(
  base_url: string,
  token: string,
  limit = 20,
): Promise<session_summary[]> {
  return request<session_summary[]>(
    base_url,
    `/api/harness/console/sessions?limit=${limit}&offset=0`,
    { token },
  );
}

/** 会话消息。 */
export function list_messages(
  base_url: string,
  session_id: string,
  token: string,
): Promise<message_view[]> {
  return request<message_view[]>(
    base_url,
    `/api/harness/console/sessions/${encodeURIComponent(session_id)}/messages`,
    { token },
  );
}

/** 文本追问：小程序不支持 SSE，使用同步消息接口。 */
export function send_message(
  base_url: string,
  agent_id: string,
  message: string,
  token: string,
): Promise<send_reply> {
  return request<send_reply>(base_url, "/api/agent/message", {
    method: "POST",
    token,
    data: {
      agentId: agent_id,
      message,
      channelCode: null,
      maxTokens: null,
      cwd: null,
      images: [],
      approvalMode: null,
      reasoningEffort: null,
      sandboxRoots: [],
    },
  });
}
