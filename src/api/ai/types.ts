// AI 对话请求接口
export interface AiChatRequest {
  userMessage: string;
}

// AI 对话响应接口
export interface AiChatResponse {
  content: string;
  timestamp?: number;
}

// 流式响应处理接口
export interface StreamResponse {
  done: boolean;
  value?: Uint8Array;
}

// AI 消息类型
export interface AiMessage {
  type: "user" | "ai";
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}