<template>
  <button
    :class="[
      'modern-button',
      `modern-button--${type}`,
      `modern-button--${size}`,
      {
        'modern-button--block': block,
        'modern-button--round': round,
        'modern-button--loading': loading,
        'modern-button--disabled': disabled
      }
    ]"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <!-- 加载状态 -->
    <span v-if="loading" class="modern-button__loading">
      <van-loading size="16" color="currentColor" />
    </span>

    <!-- 图标 -->
    <span v-if="icon && !loading" class="modern-button__icon">
      <van-icon :name="icon" :size="iconSize" />
    </span>

    <!-- 按钮文字 -->
    <span v-if="$slots.default" class="modern-button__text">
      <slot></slot>
    </span>

    <!-- 涟漪效果 -->
    <span class="modern-button__ripple"></span>
  </button>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, computed } from 'vue';

/**
 * 现代化按钮组件属性定义
 */
interface ModernButtonProps {
  // 按钮类型：primary | secondary | text | danger
  type?: 'primary' | 'secondary' | 'text' | 'danger';
  // 按钮尺寸：small | medium | large
  size?: 'small' | 'medium' | 'large';
  // 是否为块级按钮
  block?: boolean;
  // 是否为圆角按钮
  round?: boolean;
  // 是否加载中
  loading?: boolean;
  // 是否禁用
  disabled?: boolean;
  // 图标名称
  icon?: string;
}

const props = withDefaults(defineProps<ModernButtonProps>(), {
  type: 'primary',
  size: 'medium',
  block: false,
  round: false,
  loading: false,
  disabled: false
});

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

/**
 * 计算图标尺寸
 */
const iconSize = computed(() => {
  const sizeMap = {
    small: '14',
    medium: '16',
    large: '18'
  };
  return sizeMap[props.size];
});

/**
 * 处理点击事件
 */
const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading) {
    emit('click', event);
    
    // 创建涟漪效果
    createRipple(event);
  }
};

/**
 * 创建涟漪效果
 */
const createRipple = (event: MouseEvent) => {
  const button = event.currentTarget as HTMLElement;
  const ripple = button.querySelector('.modern-button__ripple') as HTMLElement;
  
  if (!ripple) return;
  
  // 移除之前的涟漪
  ripple.classList.remove('active');
  
  // 计算涟漪位置
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;
  
  // 设置涟漪样式
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  
  // 触发涟漪动画
  ripple.classList.add('active');
};
</script>

<style lang="less" scoped>
.modern-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
  padding: 12px 24px;
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  line-height: 1.5;
  cursor: pointer;
  overflow: hidden;
  transition: all var(--transition-normal);
  user-select: none;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--primary-500);
    outline-offset: 2px;
  }
}

/* 主要按钮 */
.modern-button--primary {
  background: var(--gradient-primary);
  color: #fff;
  box-shadow: var(--shadow-primary);

  &:hover:not(.modern-button--disabled) {
    transform: translateY(-2px);
    box-shadow: var(--shadow-primary-lg);
  }

  &:active:not(.modern-button--disabled) {
    transform: translateY(0);
    box-shadow: var(--shadow-primary);
  }
}

/* 次要按钮 */
.modern-button--secondary {
  background: transparent;
  color: var(--primary-500);
  border: 1px solid var(--primary-500);
  box-shadow: none;

  &:hover:not(.modern-button--disabled) {
    background: rgba(191, 155, 48, 0.1);
    transform: translateY(-2px);
    box-shadow: var(--shadow-sm);
  }

  &:active:not(.modern-button--disabled) {
    transform: translateY(0);
  }
}

/* 文字按钮 */
.modern-button--text {
  background: transparent;
  color: var(--primary-500);
  box-shadow: none;

  &:hover:not(.modern-button--disabled) {
    background: rgba(191, 155, 48, 0.1);
  }

  &:active:not(.modern-button--disabled) {
    background: rgba(191, 155, 48, 0.15);
  }
}

/* 危险按钮 */
.modern-button--danger {
  background: var(--color-error);
  color: #fff;
  box-shadow: 0 4px 16px rgba(255, 77, 79, 0.3);

  &:hover:not(.modern-button--disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(255, 77, 79, 0.4);
  }

  &:active:not(.modern-button--disabled) {
    transform: translateY(0);
  }
}

/* 尺寸变体 */
.modern-button--small {
  padding: 8px 16px;
  font-size: var(--font-size-sm);
  border-radius: var(--radius-sm);
}

.modern-button--medium {
  padding: 12px 24px;
  font-size: var(--font-size-base);
}

.modern-button--large {
  padding: 16px 32px;
  font-size: var(--font-size-lg);
  border-radius: var(--radius-lg);
}

/* 块级按钮 */
.modern-button--block {
  width: 100%;
  display: flex;
}

/* 圆角按钮 */
.modern-button--round {
  border-radius: var(--radius-full);
}

/* 加载状态 */
.modern-button--loading {
  cursor: not-allowed;
  opacity: 0.7;
}

/* 禁用状态 */
.modern-button--disabled {
  cursor: not-allowed;
  opacity: 0.5;
  transform: none !important;
}

/* 按钮元素 */
.modern-button__loading,
.modern-button__icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.modern-button__text {
  flex: 1;
}

/* 涟漪效果 */
.modern-button__ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: scale(0);
  pointer-events: none;

  &.active {
    animation: ripple 0.6s ease-out;
  }
}

@keyframes ripple {
  to {
    transform: scale(2);
    opacity: 0;
  }
}

/* 深色模式适配 */
:global(.dark) {
  .modern-button--secondary {
    border-color: var(--primary-500);
    
    &:hover:not(.modern-button--disabled) {
      background: rgba(191, 155, 48, 0.15);
    }
  }

  .modern-button--text {
    &:hover:not(.modern-button--disabled) {
      background: rgba(191, 155, 48, 0.15);
    }
  }
}
</style>
