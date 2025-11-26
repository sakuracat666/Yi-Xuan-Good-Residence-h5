<template>
  <div class="streaming-text-container">
    <div v-if="isStreaming" class="streaming-content">
      <div v-html="formattedContent"></div>
      <span class="typing-cursor">|</span>
    </div>
    <div v-else v-html="formattedContent"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

interface Props {
  content: string;
  isStreaming?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isStreaming: false
});

/**
 * 格式化AI回答内容
 * 清除多余的标记符号，采用更专业的排版方式
 */
const formattedContent = computed(() => {
  if (!props.content) return "";

  let formatted = props.content
    // 清除多余的##标记，保留标题结构
    .replace(/^#{1,6}\s*/gm, "")
    // 清除**粗体标记
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    // 清除*斜体标记
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    // 处理数字列表，保持专业格式
    .replace(
      /^(\d+)\s*[.、]\s*/gm,
      '<div class="list-item"><span class="list-number">$1.</span> '
    )
    // 处理无序列表
    .replace(
      /^[-*+]\s+/gm,
      '<div class="list-item"><span class="list-bullet">•</span> '
    )
    // 处理换行，保持段落结构
    .replace(/\n\s*\n/g, '</div><div class="paragraph">')
    .replace(/\n/g, "<br>")
    // 处理房间信息的特殊格式
    .replace(
      /(房间号|租金|公寓ID|状态)：/g,
      '<span class="info-label">$1：</span>'
    )
    // 处理推荐房间的标题
    .replace(
      /推荐.*?房间.*?列表：/g,
      '<div class="recommendation-title">$&</div>'
    )
    // 包装整个内容
    .replace(/^(.*)$/s, '<div class="paragraph">$1</div>');

  // 关闭未闭合的list-item标签
  formatted = formatted.replace(
    /<div class="list-item">([^<]*?)(?=<div class="list-item">|<div class="paragraph">|$)/g,
    '<div class="list-item">$1</div>'
  );

  return formatted;
});
</script>

<style lang="less" scoped>
.streaming-text-container {
  // 格式化内容样式
  :deep(.paragraph) {
    margin-bottom: 12px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  :deep(.list-item) {
    display: flex;
    align-items: flex-start;
    margin-bottom: 8px;
    padding-left: 4px;

    .list-number {
      color: #d4c5a9;
      font-weight: 600;
      margin-right: 8px;
      min-width: 20px;
      flex-shrink: 0;
    }

    .list-bullet {
      color: #d4c5a9;
      font-weight: bold;
      margin-right: 8px;
      min-width: 12px;
      flex-shrink: 0;
    }
  }

  :deep(.info-label) {
    color: #ffe778;
    font-weight: 600;
  }

  :deep(.recommendation-title) {
    font-weight: 600;
    color: #6b5b47;
    margin-bottom: 12px;
    padding-bottom: 6px;
    border-bottom: 2px solid #d4c5a9;
  }

  :deep(strong) {
    color: #2c2c2c;
    font-weight: 600;
  }

  :deep(em) {
    color: #555;
    font-style: italic;
  }

  .streaming-content {
    display: flex;
    align-items: flex-end;
    flex-wrap: wrap;

    .typing-cursor {
      animation: blink 1s infinite;
      color: #8b7355;
      font-weight: bold;
      margin-left: 2px;
      display: inline-block;
      height: 1.2em;
      line-height: 1.2em;
    }
  }
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}
</style>