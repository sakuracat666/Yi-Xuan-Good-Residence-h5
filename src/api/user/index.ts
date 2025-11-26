import http from "@/utils/http";
import type {
  loginQueryInterface,
  SmsCodeQueryInterface,
  UserInfoInterface
} from "@/api/user/types";

/**
 * @description 登录
 * @param params
 */
export function login(params: loginQueryInterface) {
  return http.post<string>(`/app/login`, params);
}

/**
 * @description 获取短信验证码
 * @param params
 */
export function getSmsCode(params: SmsCodeQueryInterface) {
  return http.get(`/app/login/getCode`, params);
}

/**
 * @description 获取用户信息
 */
export function getUserInfo() {
  return http.get<UserInfoInterface>(`/app/info`);
}

/**
 * @description 更新用户基础资料（昵称、性别、个性签名）
 */
export function updateUserProfile(data: {
  nickname: string;
  gender: number;
  signature?: string;
  avatarUrl?: string;
}) {
  return http.post<UserInfoInterface>(`/app/user/updateProfile`, data);
}

/**
 * @description 上传头像文件，返回头像访问地址
 */
export function uploadAvatar(formData: FormData) {
  return http.post<string>(`/app/file/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
}
