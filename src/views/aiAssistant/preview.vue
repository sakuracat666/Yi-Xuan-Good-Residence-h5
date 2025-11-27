<template>
  <div class="ai-assistant-container">
    <div class="top-decoration"></div>

    <div class="chat-history">
      <div class="chat-controls">
        <van-switch v-model="darkMode" size="20px" @change="handleToggleDark" />
        <van-button size="small" type="primary" plain @click="resetDemo">重置预览</van-button>
      </div>

      <div v-if="chatMessages.length === 0" class="welcome-message">
        <div class="welcome-icon">
          <van-icon name="chat-o" size="40" color="#fff" />
          <div class="icon-sparkle"></div>
        </div>
        <h1 class="welcome-title">AI智能助手（预览）</h1>
        <p class="welcome-subtitle">用于演示视觉与交互效果，非真实接口。</p>
        <div class="feature-tags">
          <span class="feature-tag">简约扁平化</span>
          <span class="feature-tag">柔和渐变</span>
          <span class="feature-tag">圆角与层次</span>
          <span class="feature-tag">微交互</span>
        </div>
      </div>

      <div v-for="(message, index) in chatMessages" :key="index" class="message-item fade-in">
        <div v-if="message.role === 'user'" class="user-message">
          <div class="user-content">
            <div class="message-text">{{ message.content }}</div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>
          </div>
          <div class="user-avatar">
            <van-icon name="user-o" size="20" />
          </div>
        </div>

        <div v-else class="ai-message">
          <div class="ai-avatar" :class="{ loading: message.isStreaming }">
            <van-icon name="service-o" size="20" color="#fff" />
            <div v-if="message.isStreaming" class="avatar-pulse"></div>
          </div>
          <div class="ai-content">
            <div class="message-content">
              <div class="streaming-text" aria-live="polite" aria-atomic="true">
                <span v-html="message.content"></span>
                <span v-if="message.isStreaming" class="cursor">|</span>
              </div>
            </div>
            <div v-if="!message.isStreaming" class="message-time">{{ formatTime(message.timestamp) }}</div>
          </div>
        </div>
      </div>

      <div v-if="isLoading && !isStreaming" class="loading-message">
        <div class="ai-avatar">
          <van-icon name="service-o" size="20" color="#fff" />
        </div>
        <div class="ai-content">
          <div class="loading-container">
            <span class="loading-text">演示：AI正在检索中~</span>
            <div class="loading-dots"><span></span><span></span><span></span></div>
          </div>
        </div>
      </div>
    </div>

    <div class="input-area">
      <div v-if="isLoading || isStreaming" class="ai-status-tip" role="status" aria-live="polite">
        <div class="status-indicator">
          <div class="indicator-dot"></div>
          <span class="status-text">{{ isStreaming ? "演示：AI正在回答中..." : "演示：AI正在思考中..." }}</span>
        </div>
        <span class="wait-tip">完成后可继续演示</span>
      </div>

      <div class="quick-actions" aria-label="常用功能快捷入口">
        <van-button size="small" type="primary" plain @click="handleQuickAsk('推荐房源')">推荐房源</van-button>
        <van-button size="small" type="primary" plain @click="handleQuickAsk('附近房价')">附近房价</van-button>
        <van-button size="small" type="primary" plain @click="handleQuickAsk('预约看房')">预约看房</van-button>
      </div>

      <div class="input-container">
        <div class="input-wrapper" :class="{ disabled: isLoading || isStreaming }">
          <div class="input-decoration"></div>
          <van-field
            v-model="inputMessage"
            class="input-field"
            type="textarea"
            placeholder="请输入演示问题..."
            rows="1"
            autosize
            maxlength="200"
            show-word-limit
            :disabled="isLoading || isStreaming"
            @keyup.enter="simulateSend"
          />

          <button v-if="!isLoading && !isStreaming" class="send-button" :disabled="!inputMessage.trim()" @click="simulateSend" aria-label="发送消息">
            <van-icon name="send" size="16" />
            <span class="send-text">发送</span>
          </button>

          <button v-else class="stop-button" @click="simulateStop" aria-label="停止生成">
            <van-icon name="pause" size="16" />
            <span class="stop-text">停止</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from "vue";
import { setThemeMode } from "@/hooks/useToggleDarkMode";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

const chatMessages = ref<ChatMessage[]>([]);
const inputMessage = ref("");
const isLoading = ref(false);
const isStreaming = ref(false);
const darkMode = ref(false);

/**
 * @description 格式化时间（预览）
 * @param timestamp 时间戳
 * @returns HH:mm 格式
 */
const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
};

/**
 * @description 预设快捷问题填充
 * @param text 预设问题
 */
const handleQuickAsk = (text: string) => {
  inputMessage.value = text;
};

/**
 * @description 模拟发送消息并展示流式效果
 */
const simulateSend = async () => {
  const message = inputMessage.value.trim();
  if (!message) return;

  chatMessages.value.push({ role: "user", content: message, timestamp: Date.now() });
  inputMessage.value = "";

  const aiIndex = chatMessages.value.length;
  chatMessages.value.push({ role: "assistant", content: "", timestamp: Date.now(), isStreaming: true });
  isLoading.value = true;
  isStreaming.value = true;

  const chunks = [
    "您好，我是小易，正在为您处理请求…",
    "已分析您的需求，以下是初步建议：",
    "1. 推荐两套符合预算的房源；",
    "2. 可预约本周末看房。"
  ];

  for (const c of chunks) {
    chatMessages.value[aiIndex].content += (chatMessages.value[aiIndex].content ? "<br>" : "") + c;
    await nextTick();
    await new Promise(r => setTimeout(r, 400));
  }

  chatMessages.value[aiIndex].isStreaming = false;
  chatMessages.value[aiIndex].timestamp = Date.now();
  isLoading.value = false;
  isStreaming.value = false;
};

/**
 * @description 停止演示流式
 */
const simulateStop = () => {
  isLoading.value = false;
  isStreaming.value = false;
  const last = chatMessages.value[chatMessages.value.length - 1];
  if (last && last.role === "assistant" && last.isStreaming) {
    last.isStreaming = false;
    last.content += "<br>对话已停止。";
    last.timestamp = Date.now();
  }
};

/**
 * @description 切换深色模式（预览）
 */
const handleToggleDark = (val: boolean) => {
  setThemeMode(val);
};

/**
 * @description 重置预览页面
 */
const resetDemo = () => {
  chatMessages.value = [];
  inputMessage.value = "";
  isLoading.value = false;
  isStreaming.value = false;
};
</script>

<style scoped lang="less">
.ai-assistant-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(135deg, var(--bg-gradient-start) 0%, var(--bg-gradient-end) 100%);
}
.top-decoration {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--brand-gradient-start) 0%, var(--brand-gradient-end) 50%, var(--brand-gradient-start) 100%);
  background-size: 200% 100%;
  animation: gradient-flow 3s ease-in-out infinite;
}
.chat-history { flex: 1; overflow-y: auto; padding: 20px 16px 120px; }
.message-item { margin-bottom: 24px; }
.user-message, .ai-message { display: flex; align-items: flex-end; gap: 12px; }
.user-message { justify-content: flex-end; }
.user-content {
  background: linear-gradient(135deg, var(--brand-gradient-start) 0%, var(--brand-gradient-end) 100%);
  color: #2c2c2c; border-radius: 16px 16px 8px 16px; max-width: 75%; box-shadow: var(--shadow-md);
}
.ai-content {
  background: linear-gradient(135deg, var(--color-background-3) 0%, var(--color-block-background) 100%);
  color: #2c2c2c; border-radius: 16px 16px 16px 8px; max-width: 80%; box-shadow: var(--shadow-sm);
}
.message-text { padding: 16px 20px 8px; font-size: 15px; line-height: 1.6; }
.message-time { padding: 0 20px 12px; font-size: 11px; opacity: 0.7; }
.user-avatar, .ai-avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.ai-avatar.loading { animation: pulse 2s ease-in-out infinite; }

.input-area {
  position: fixed; bottom: 0; left: 0; right: 0;
  background: linear-gradient(180deg, var(--bg-gradient-start) 0%, var(--bg-gradient-end) 100%);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(191, 155, 48, 0.2);
  padding: 16px 20px; padding-bottom: calc(16px + env(safe-area-inset-bottom));
}
.ai-status-tip { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; padding: 12px 16px; border-radius: 16px; background: rgba(191,155,48,0.08); border: 1px solid rgba(191,155,48,0.2); }
.status-indicator { display: flex; align-items: center; gap: 8px; }
.indicator-dot { width: 8px; height: 8px; border-radius: 50%; background: linear-gradient(135deg, var(--brand-gradient-end), var(--brand-gradient-start)); animation: statusPulse 1.5s ease-in-out infinite; }
.quick-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.input-container .input-wrapper { position: relative; border-radius: 28px; box-shadow: var(--shadow-sm); overflow: hidden; }
.input-decoration { position: absolute; inset: -2px; border-radius: 28px; background: linear-gradient(135deg, var(--brand-gradient-start), var(--brand-gradient-end)); opacity: 0; transition: opacity var(--transition-normal); z-index: -1; }
.input-wrapper:focus-within { transform: translateY(-2px); box-shadow: var(--shadow-md); }
.input-wrapper:focus-within .input-decoration { opacity: 1; }
.input-field :deep(.van-field__control) { padding: 18px 24px; background: transparent; }
.send-button, .stop-button { position: absolute; right: 8px; top: 35%; transform: translateY(-50%); min-width: 72px; height: 40px; border-radius: 20px; border: none; display: flex; align-items: center; justify-content: center; gap: 6px; }
.send-button { background: linear-gradient(135deg, var(--brand-gradient-start), var(--brand-gradient-end)); box-shadow: var(--shadow-md); }
.stop-button { background: linear-gradient(135deg, #ff6b6b, #ee5a52); box-shadow: var(--shadow-md); }

@keyframes gradient-flow { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
@keyframes pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.05); opacity: 0.8; } }
@keyframes statusPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.6; transform: scale(1.2); } }
</style>
