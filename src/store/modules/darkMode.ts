import { defineStore } from "pinia";
import { store } from "@/store";

const darkModeKey = "__dark_mode__";

/**
 * 获取初始暗黑模式状态
 * 优先从localStorage读取用户设置，否则使用系统偏好
 */
const getInitialDarkMode = (): boolean => {
  const stored = window.localStorage.getItem(darkModeKey);
  if (stored !== null) {
    return stored === "true";
  }
  // 没有用户设置时，使用系统偏好
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

/**
 * 应用暗黑模式到DOM
 */
const applyDarkModeToDOM = (isDark: boolean) => {
  const root = document.documentElement;
  if (isDark) {
    root.classList.add("dark");
    root.classList.remove("light-mode-forced");
  } else {
    root.classList.remove("dark");
    root.classList.add("light-mode-forced");
  }
};

export const useDarkModeStore = defineStore({
  id: "dark-mode",
  state: () => ({
    darkMode: getInitialDarkMode()
  }),
  actions: {
    /**
     * 设置暗黑模式开关
     * 确保 DOM 类名与本地存储一致
     */
    setDarkMode(value: boolean) {
      this.darkMode = value;
      applyDarkModeToDOM(value);
      window.localStorage.setItem(darkModeKey, String(value));
    },
    /**
     * 取反切换暗黑模式
     */
    toggleDarkMode() {
      this.setDarkMode(!this.darkMode);
    },
    /**
     * 初始化时同步DOM状态
     * 确保页面加载时DOM与store状态一致
     */
    initDarkMode() {
      applyDarkModeToDOM(this.darkMode);
    },
    /**
     * 启动时同步一次 DOM 与状态，避免偶发不一致
     */
    syncWithDOM() {
      applyDarkModeToDOM(this.darkMode);
    }
  }
});

export function useDarkModeStoreHook() {
  return useDarkModeStore(store);
}
