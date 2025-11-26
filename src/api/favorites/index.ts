import http from "@/utils/http";
import type {
  FavoriteRequestVo,
  FavoriteBatchCheckReq,
  FavoriteInfoVo,
  FavoriteStatisticsVo,
  GetFavoriteListReq,
  GetFavoriteListRes,
  GetCollectItemListRes,
  CollectItemVo,
  AddFavoriteReq,
  FavoriteType,
  Favorite
} from "./types";

/**
 * @description 添加收藏
 * @param targetId 目标ID
 * @param targetType 目标类型
 */
export function addFavorite(targetId: number, targetType: FavoriteType) {
  return http.post<boolean>("/app/collect", {
    targetId,
    targetType
  });
}

/**
 * @description 切换收藏状态（添加或取消收藏）
 * @param roomId 房间ID
 * @returns 返回收藏状态，true表示已收藏，false表示已取消收藏
 */
export function toggleCollect(roomId: number) {
  return http.post<boolean>(`/app/collect/toggle?roomId=${roomId}`);
}

/**
 * @description 取消收藏
 * @param roomId 房间ID
 */
export function removeFavorite(roomId: number) {
  return http.post<boolean>(`/app/collect/toggle?roomId=${roomId}`);
}

/**
 * @description 批量取消收藏
 * @param favoriteIds 收藏记录ID数组
 */
export function removeFavorites(favoriteIds: number[]) {
  return http.post<boolean>("/app/collect/toggle/batch", { data: favoriteIds });
}

/**
 * @description 获取收藏列表
 * @param params 查询参数
 */
export function getFavoriteList(params: GetFavoriteListReq) {
  return http.get<GetFavoriteListRes>("/app/collect", params, {
    showErrorToast: false // 禁用自动错误提示，由组合式函数处理
  });
}

/**
 * @description 检查收藏状态
 * @param targetId 目标ID
 * @param targetType 目标类型
 */
export function checkFavoriteStatus(targetId: number, targetType: FavoriteType) {
  return http.get<boolean>("/app/collect/status", {
    targetId,
    targetType
  });
}

/**
 * @description 批量检查收藏状态
 * @param roomIds 房间ID数组
 * @returns Promise<Record<string, boolean>> 收藏状态映射
 */
export function batchCheckFavoriteStatus(roomIds: number[]) {
  // 构造查询参数：POST /app/collect/status/batch?ids=1&ids=2&ids=3&status=0
  const params = new URLSearchParams();
  
  // 添加房间ID参数
  roomIds.forEach(id => {
    params.append('ids', id.toString());
  });
  
  // 添加状态参数（0表示检查收藏状态）
  params.append('status', '0');
  
  const url = `/app/collect/status/batch?${params.toString()}`;
  
  return http.post<Record<string, boolean>>(url);
}

/**
 * @description 获取收藏统计
 */
export function getFavoriteStatistics() {
  return http.get<FavoriteStatisticsVo>("/app/collect/statistics", {}, {
    showErrorToast: false // 禁用自动错误提示，由组合式函数处理
  });
}

/**
 * @description 分页查询收藏房间列表（新接口）
 * @param current 当前页码
 * @param size 每页大小
 * @param queryVo 查询条件
 */
export function getCollectItemList(current: number, size: number, queryVo?: any) {
  return http.get<GetCollectItemListRes>("/app/collect/pageItem", {
    current,
    size,
    ...queryVo
  }, {
    showErrorToast: false // 禁用自动错误提示，由组合式函数处理
  });
}