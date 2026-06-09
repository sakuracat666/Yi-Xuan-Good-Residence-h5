import http from "@/utils/http";
import type { ReqPage, PageRes } from "@/api/types";
import type {
  RepairSubmitPayload,
  RepairItem,
  RepairDetail,
  RepairStatus,
  RepairPriority,
  RepairRoomInfo
} from "./repair/types";

/**
 * @description 提交报修
 * @param params 报修提交参数
 */
export function submitRepair(params: RepairSubmitPayload) {
  return http.post<void>(`/app/repair`, params);
}

/**
 * @description 分页查询报修列表
 * @param params 查询参数
 */
export function getRepairPage(params: ReqPage & { status?: RepairStatus }) {
  return http.get<PageRes<RepairItem>>(`/app/repair/page`, params);
}

/**
 * @description 查询报修详情
 * @param id 报修单ID
 */
export function getRepairDetail(id: number) {
  return http.get<RepairDetail>(`/app/repair/${id}`);
}

/**
 * @description 撤销报修
 * @param id 报修单ID
 */
export function cancelRepair(id: number) {
  return http.post<void>(`/app/repair/${id}/cancel`);
}

/**
 * @description 获取所有房间信息
 */
export function getAllRooms() {
  return http.get<RepairRoomInfo[]>(`/app/repair/rooms`);
}

export function uploadRepairAttachment(formData: FormData) {
  return http.post<string>(`/app/file/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
}
