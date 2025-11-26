<template>
  <div 
    :class="[
      'glass-card-component',
      `glass-card--${variant}`,
      { 'glass-card--hoverable': hoverable },
      { 'glass-card--clickable': clickable }
    ]"
    @click="handleClick"
  >
    <!-- 卡片头部 -->
    <div v-if="$slots.header" class="glass-card__header">
      <slot name="header"></slot>
    </div>

    <!-- 卡片主体内容 -->
    <div class="glass-card__body">
      <slot></slot>
    </div>

    <!-- 卡片底部 -->
    <div v-if="$slots.footer" class="glass-card__footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue';

/**
 * 玻璃卡片组件属性定义
 */
interface GlassCardProps {
  // 卡片变体：light(轻量) | standard(标准) | heavy(重量)
  variant?: 'light' | 'standard' | 'heavy';
  // 是否启用悬停效果
  hoverable?: boolean;
  // 是否可点击
  clickable?: boolean;
}

const props = withDefaults(defineProps<GlassCardProps>(), {
  variant: 'standard',
  hoverable: true,
  clickable: false
});

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

/**
 * 处理点击事件
 */
const handleClick = (event: MouseEvent) => {
  if (props.clickable) {
    emit('click', event);
  }
};
</script>

<style lang="less" scoped>
.glass-card-component {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all var(--transition-normal);
}

/* 轻量玻璃效果 */
.glass-card--light {
  background: var(--glass-bg-light);
  backdrop-filter: var(--glass-blur-light);
  -webkit-backdrop-filter: var(--glass-blur-light);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: var(--shadow-sm);
}

/* 标准玻璃效果 */
.glass-card--standard {
  background: var(--glass-bg);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-md);
}

/* 重量玻璃效果 */
.glass-card--heavy {
  background: var(--glass-bg-heavy);
  backdrop-filter: var(--glass-blur-heavy);
  -webkit-backdrop-filter: var(--glass-blur-heavy);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: var(--shadow-lg);
}

/* 悬停效果 */
.glass-card--hoverable:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: rgba(191, 155, 48, 0.3);
}

/* 可点击状态 */
.glass-card--clickable {
  cursor: pointer;
}

.glass-card--clickable:active {
  transform: translateY(-2px);
}

/* 卡片头部 */
.glass-card__header {
  padding: var(--spacing-md) var(--spacing-md) var(--spacing-sm);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

/* 卡片主体 */
.glass-card__body {
  padding: var(--spacing-md);
}

/* 卡片底部 */
.glass-card__footer {
  padding: var(--spacing-sm) var(--spacing-md) var(--spacing-md);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* 深色模式适配 */
:global(.dark) {
  .glass-card--light {
    background: rgba(42, 42, 42, 0.6);
    border-color: rgba(191, 155, 48, 0.1);
  }

  .glass-card--standard {
    background: rgba(42, 42, 42, 0.8);
    border-color: rgba(191, 155, 48, 0.2);
  }

  .glass-card--heavy {
    background: rgba(42, 42, 42, 0.9);
    border-color: rgba(191, 155, 48, 0.3);
  }

  .glass-card__header,
  .glass-card__footer {
    border-color: rgba(191, 155, 48, 0.15);
  }
}
</style>
