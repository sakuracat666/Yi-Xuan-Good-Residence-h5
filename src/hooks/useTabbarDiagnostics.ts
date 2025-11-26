/**
 * 用于诊断暗黑模式切换后底部导航栏的交互是否失效
 * 仅在开发环境运行，不影响生产环境
 */
export function useTabbarDiagnostics() {
  if (!import.meta.env.DEV) return;

  const log = (...args: unknown[]) => console.log('[TabbarDiagnostics]', ...args);

  /**
   * 检查点击区域是否被覆盖
   */
  function checkHitTest() {
    const tabbar = document.querySelector('.van-tabbar');
    if (!tabbar) return;
    const rect = tabbar.getBoundingClientRect();
    const x = Math.floor(rect.left + rect.width / 2);
    const y = Math.floor(rect.top + rect.height / 2);
    const el = document.elementFromPoint(x, y);
    log('elementFromPoint center:', el?.className || el?.nodeName);
  }

  /**
   * 输出样式关键属性
   */
  function dumpStyles() {
    const tabbar = document.querySelector('.van-tabbar') as HTMLElement | null;
    const item = document.querySelector('.van-tabbar-item') as HTMLElement | null;
    if (!tabbar || !item) return;
    const s1 = getComputedStyle(tabbar);
    const s2 = getComputedStyle(item);
    log('tabbar z-index:', s1.zIndex, 'pointer-events:', s1.pointerEvents);
    log('item z-index:', s2.zIndex, 'pointer-events:', s2.pointerEvents);
  }

  /**
   * 在主题切换时做一次诊断
   */
  function onThemeToggle() {
    setTimeout(() => {
      checkHitTest();
      dumpStyles();
    }, 50);
  }

  // 初次加载与每次暗黑模式类变化时检查
  const observer = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.target === document.documentElement && m.type === 'attributes') {
        onThemeToggle();
      }
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  // 首次检查
  setTimeout(() => {
    checkHitTest();
    dumpStyles();
  }, 0);

  // 提供手动测试入口：依次点击底部 Tabbar 项并记录路由变化
  (window as any).__testTabbarRouting = async () => {
    const items = Array.from(document.querySelectorAll('.van-tabbar-item')) as HTMLElement[];
    const results: Array<{ title: string; before: string; after: string }> = [];
    for (const el of items) {
      const title = (el.querySelector('.van-tabbar-item__text')?.textContent || '').trim();
      const before = location.pathname + location.hash;
      el.click();
      await new Promise(r => setTimeout(r, 100));
      const after = location.pathname + location.hash;
      results.push({ title, before, after });
    }
    log('tabbar routing test results:', results);
    return results;
  };
}