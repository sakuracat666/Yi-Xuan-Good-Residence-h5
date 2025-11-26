import type { ReqPage, PageRes } from "@/api/types";

/**
 * @description 收藏类型枚举
 */
export enum FavoriteType {
  ROOM = 1,      // 房间
  APARTMENT = 2  // 公寓
}

/**
 * @description 添加收藏请求参数
 */
export interface AddFavoriteReq {
  targetId: number;
  targetType: FavoriteType;
}

/**
 * @description 批量检查收藏状态请求参数
 */
export interface FavoriteBatchCheckReq {
  targets: FavoriteRequestVo[];
}

/**
 * @description 收藏请求信息
 */
export interface FavoriteRequestVo {
  targetId: number;
  targetType: FavoriteType;
}

/**
 * @description 房间信息
 */
export interface RoomInfo {
  id: number;
  name: string;
  rent: number;
  apartmentInfo?: {
    id: number;
    name: string;
    addressDetail: string;
  };
  graphVoList?: Array<{
    id: number;
    url: string;
  }>;
  labelInfoList?: Array<{
    id: number;
    name: string;
  }>;
  isRelease?: boolean;
}

/**
 * @description 公寓信息
 */
export interface ApartmentInfo {
  id: number;
  name: string;
  addressDetail: string;
  minRent: number;
  maxRent: number;
  totalRoomCount?: number;
  graphVoList?: Array<{
    id: number;
    url: string;
  }>;
  labelInfoList?: Array<{
    id: number;
    name: string;
  }>;
  isRelease?: boolean;
}

/**
 * @description 收藏信息（后端返回的Favorite实体）
 */
export interface Favorite {
  id: number;
  userId: number;
  targetId: number;
  targetType: FavoriteType;
  createTime: string;
}

/**
 * @description 收藏信息查询结果（包含关联的房间或公寓信息）
 */
export interface FavoriteInfoVo {
  id: number;
  userId: number;
  targetId: number;
  targetType: FavoriteType;
  roomInfo?: RoomInfo;
  apartmentInfo?: ApartmentInfo;
  createTime: string;
}

/**
 * @description 收藏统计信息
 */
export interface FavoriteStatisticsVo {
  total: number;
  roomCount: number;
  apartmentCount: number;
}

/**
 * @description 获取收藏列表请求参数
 */
export interface GetFavoriteListReq extends ReqPage {
  targetType?: FavoriteType;
}

/**
 * @description 收藏项VO类（匹配后端CollectItemVo）
 */
export interface CollectItemVo {
  /** 收藏记录ID */
  collectId: number;
  /** 房间ID */
  roomId: number;
  /** 房间号 */
  roomNumber: string;
  /** 租金（元/月） */
  rent: number;
  /** 收藏时间 */
  collectTime: string;
  /** 房间图片列表 */
  graphVoList?: Array<{
    id: number;
    url: string;
  }>;
  /** 房间标签列表 */
  labelInfoList?: Array<{
    id: number;
    name: string;
  }>;
  /** 房间所属公寓信息 */
  apartmentInfo?: {
    id: number;
    name: string;
    addressDetail: string;
  };
}

/**
 * @description 获取收藏列表响应
 */
export interface GetFavoriteListRes extends PageRes<Favorite> { }

/**
 * @description 获取收藏项列表响应（新接口）
 */
export interface GetCollectItemListRes extends PageRes<CollectItemVo> { }