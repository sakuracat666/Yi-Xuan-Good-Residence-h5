import { defineStore } from "pinia";
import type {
  loginQueryInterface,
  UserInfoInterface,
  UserStateInterface
} from "@/api/user/types";
import { getUserInfo, login, updateUserProfile } from "@/api/user";
import { removeToken, setToken } from "@/utils/token";

export const useUserStore = defineStore({
  id: "app-user",
  state: (): UserStateInterface => ({
    token: null,
    userInfo: null
  }),
  actions: {
    // setToken
    setToken(token: string) {
      this.token = token;
    },
    // login
    async LoginAction(params: loginQueryInterface) {
      const { data } = await login(params);
      setToken(data);
      await this.GetInfoAction();
    },
    // setUserInfo
    setUserInfo(userInfo: UserInfoInterface) {
      this.userInfo = userInfo;
    },
    async GetInfoAction() {
      const { data } = await getUserInfo();
      // 存储用户信息
      this.setUserInfo(data);
    },
    // 更新用户基础资料
    async UpdateProfileAction(payload: {
      nickname: string;
      gender: number;
      signature?: string;
      avatarUrl?: string;
    }) {
      const { data } = await updateUserProfile(payload);
      this.setUserInfo(data);
    },
    async Logout() {
      // await logout()
      this.resetUserStore();
      removeToken();
    },
    resetUserStore() {
      this.token = null;
      this.userInfo = null;
    }
  },
  // 设置为true，缓存state
  persist: true
});
