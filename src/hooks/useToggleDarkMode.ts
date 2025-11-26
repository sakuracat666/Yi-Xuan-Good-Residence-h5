import { useDarkModeStoreHook } from "@/store/modules/darkMode";

/**
 * 平滑切换暗黑模式
 * 为 html 元素临时添加主题过渡类，提升视觉切换体验
 */
export function smoothToggleDark() {
  const root = document.documentElement;
  root.classList.add("theme-transition");
  window.setTimeout(() => {
    root.classList.remove("theme-transition");
  }, 300);
}

/**
 * 切换暗黑模式
 */
export function useToggleDarkMode() {
  smoothToggleDark();
  useDarkModeStoreHook().toggleDarkMode();
}

/**
 * 显式设置主题模式
 * @param dark 是否为暗黑模式
 */
export function setThemeMode(dark: boolean) {
  smoothToggleDark();
  useDarkModeStoreHook().setDarkMode(dark);
}
