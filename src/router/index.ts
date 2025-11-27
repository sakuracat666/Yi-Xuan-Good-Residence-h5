import {
  createRouter,
  createWebHashHistory,
  type RouteLocationNormalized
} from "vue-router";
import routes from "./routes";
import { useCachedViewStoreHook } from "@/store/modules/cachedView";
import NProgress from "@/utils/progress";
import setPageTitle from "@/utils/set-page-title";
import { useDarkModeStoreHook } from "@/store/modules/darkMode";
import { getToken } from "@/utils/token";

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

export interface toRouteType extends RouteLocationNormalized {
  meta: {
    title?: string;
    noCache?: boolean;
  };
}

// 不需要登录的白名单路由
const whiteList = ["/login"];

router.beforeEach((to: toRouteType, from, next) => {
  NProgress.start();

  const token = getToken();

  // 如果已登录且访问登录页，重定向到首页
  if (token && to.path === "/login") {
    next("/home");
    return;
  }

  // 如果未登录且不在白名单中，重定向到登录页
  if (!token && !whiteList.includes(to.path)) {
    next(`/login?redirect=${encodeURIComponent(to.fullPath)}`);
    return;
  }

  // 解决路由缓存导致的 keep-alive 组件不刷新的问题
  if (to.name === "Login") {
    useCachedViewStoreHook().delAllCachedViews();
  }
  // 路由缓存
  useCachedViewStoreHook().addCachedView(to);
  // 页面 title
  setPageTitle(to.meta.title);
  next();
});

router.afterEach(() => {
  NProgress.done();
  // 每次路由切换后同步一次主题状态与 DOM，避免跨页面偶发不同步
  try {
    useDarkModeStoreHook().syncWithDOM();
  } catch { }
});

export default router;
