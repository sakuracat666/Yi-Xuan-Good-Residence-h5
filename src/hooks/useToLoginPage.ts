import { showDialog } from "vant";
import router from "@/router";

export const useToLoginPage = () => {
  /**
   * @description: 跳转到登录页
   * @param path 跳转后的路径
   */
  const showToLoginPageDialog = (path: string = "/login") => {
    showDialog({
      message: "登录失效，请重新登录"
    }).then(() => {
      // 获取当前路径作为重定向参数
      const currentPath = window.location.pathname + window.location.search;
      const redirect = currentPath && currentPath !== "/" && currentPath !== "/login"
        ? `?redirect=${encodeURIComponent(currentPath)}`
        : "";

      // 使用 window.location 进行跳转，确保在任何上下文中都能正常工作
      window.location.href = `${path}${redirect}`;
    });
  };
  return {
    showToLoginPageDialog
  };
};
