import http from "@/utils/http";

// AI 对话请求接口
export interface AiChatRequest {
  userMessage: string;
  sessionId?: string;
  userLocation?: string;
}

// AI 对话响应接口
export interface AiChatResponse {
  content: string;
  timestamp?: number;
}

// 用户位置信息接口（用于AI对话）
export interface UserLocationInfo {
  latitude?: number;
  longitude?: number;
  province?: string;
  city?: string;
  district?: string;
  address?: string;
}

/**
 * @description AI 对话助手 - 流式响应
 * @param userMessage 用户消息
 * @param sessionId 会话ID
 * @param signal 中断信号
 * @param userLocation 用户位置信息（可选）
 * @returns Promise<Response> 返回原始的 Response 对象以支持流式处理
 */
export function callAiChatStream(
  userMessage: string,
  sessionId: string,
  signal?: AbortSignal,
  userLocation?: UserLocationInfo
): Promise<Response> {
  const baseURL = import.meta.env.PROD ? import.meta.env.VITE_APP_BASE_URL : "";

  // 构建请求体，包含sessionId和位置参数
  let body = `userMessage=${encodeURIComponent(userMessage)}&sessionId=${encodeURIComponent(sessionId)}`;

  // 如果有位置信息，添加到请求中
  if (userLocation) {
    // 将位置信息序列化为JSON字符串
    body += `&userLocation=${encodeURIComponent(JSON.stringify(userLocation))}`;
  }

  return fetch(`${baseURL}/app/ai/test/function`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "text/html;charset=UTF-8, text/plain, */*",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Requested-With": "fetch"
    },
    body,
    signal
  });
}

/**
 * @description AI 对话助手 - 普通请求（备用方案）
 * @param params 请求参数
 */
export function callAiChat(params: AiChatRequest) {
  return http.post<AiChatResponse>("/app/ai/test/function", params, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    showErrorToast: true,
    showNProgress: true
  });
}