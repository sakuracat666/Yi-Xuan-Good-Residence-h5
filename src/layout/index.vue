<script setup lang="ts">
import tabbar from "@/components/Tabbar/index.vue";
import NavBar from "@/components/NavBar/index.vue";
import { useCachedViewStoreHook } from "@/store/modules/cachedView";
import { useDarkModeStoreHook } from "@/store/modules/darkMode";
import { computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useTabbarDiagnostics } from "@/hooks/useTabbarDiagnostics";

/**
 * 获取缓存的视图列表
 * 使用computed确保响应式更新
 */
const cachedViews = computed(() => {
  return useCachedViewStoreHook().cachedViewList;
});

/**
 * 获取当前主题模式（响应式）
 * 使用storeToRefs确保响应式正确
 */
const darkModeStore = useDarkModeStoreHook();
const { darkMode: isDarkMode } = storeToRefs(darkModeStore);

/**
 * 性能优化：预加载关键资源
 */
onMounted(() => {
  // 预加载字体
  if ("fonts" in document) {
    document.fonts.load("16px PingFang SC");
  }

  // 优化滚动性能
  if ("scrollBehavior" in document.documentElement.style) {
    document.documentElement.style.scrollBehavior = "smooth";
  }

  // 移除可能影响滚动的硬件加速设置
  // document.body.style.transform = 'translateZ(0)';

  // 开发环境下启用底部导航交互诊断
  useTabbarDiagnostics();

  // 同步一次 DOM 与暗黑状态，避免偶发不一致导致无法切回
  useDarkModeStoreHook().syncWithDOM();
});
</script>

<template>
  <div class="app-wrapper">
    <van-config-provider :theme="isDarkMode ? 'dark' : 'light'">
      <nav-bar />
      <router-view v-slot="{ Component }">
        <keep-alive :include="cachedViews">
          <component :is="Component" />
        </keep-alive>
      </router-view>
      <tabbar />
    </van-config-provider>
  </div>
</template>

<style lang="less" scoped>
@import "@/styles/mixin.less";

.app-wrapper {
  .clearfix();
  position: relative;
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  background-color: var(--color-background-2);
  transition: background-color var(--transition-normal);

  /* 性能优化 - 移除可能影响滚动的contain属性 */
  will-change: background-color;
  /* contain: layout style paint; 移除这个属性，它可能影响滚动 */
  /* transform: translateZ(0); 移除硬件加速，可能影响滚动 */
  -webkit-overflow-scrolling: touch; /* iOS平滑滚动 */
}

/* 优化Tabbar样式 */
:deep(.van-tabbar--fixed) {
  background-color: var(--color-background-2);
  border-top: 1px solid var(--van-border-color);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
  z-index: 1000;
  pointer-events: auto;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      var(--van-border-color),
      transparent
    );
  }
}

:deep(.van-tabbar-item) {
  transition: all var(--transition-fast);
  pointer-events: auto;

  &:active {
    transform: scale(0.95);
  }
}

:deep(.van-tabbar-item__icon) {
  color: var(--color-text-light);
  transition: color var(--transition-fast);
}

:deep(.van-tabbar-item__text) {
  color: var(--color-text-light);
  font-size: 12px;
  font-weight: 500;
  transition: color var(--transition-fast);
}

:deep(.van-tabbar-item--active) {
  .van-tabbar-item__icon,
  .van-tabbar-item__text {
    color: var(--van-primary-color);
    font-weight: 600;
  }

  .van-tabbar-item__icon {
    transform: scale(1.1);
  }
}

/* 优化NavBar样式 */
:deep(.van-nav-bar) {
  background-color: var(--color-background-2);
  color: var(--van-text-color);
  border-bottom: 1px solid var(--van-border-color);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-normal);

  .van-nav-bar__title {
    font-weight: 600;
    font-size: 16px;
  }

  .van-nav-bar__left,
  .van-nav-bar__right {
    .van-icon {
      transition: all var(--transition-fast);

      &:active {
        transform: scale(0.9);
      }
    }
  }
}

:deep(.van-nav-bar__left),
:deep(.van-nav-bar__right),
:deep(.van-nav-bar__title) {
  color: var(--van-text-color);
}

/* 卡片样式优化 */
:deep(.van-card) {
  border-radius: 12px;
  background-color: var(--van-card-background);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.98);
  }
}

/* 按钮样式优化 */
:deep(.van-button--primary) {
  background-color: var(--van-primary-color);
  border-radius: 8px;
  transition: all 0.3s ease;

  &:active {
    opacity: 0.8;
    transform: scale(0.98);
  }
}

/* 浅色模式（白金色）的特殊样式增强 */
:not(.dark) {
  :deep(.van-card) {
    box-shadow: 0 2px 12px rgba(191, 155, 48, 0.15);
  }
}
</style>
