import http from "@/utils/http";
import type { ResultData } from "@/utils/http/type";
import type { BillList, CurrentBill, BillDetail } from "./types";

/**
 * 获取租约的账单列表
 */
export function getBillList(leaseAgreementId: number | string) {
  return http.get<ResultData<BillList>>(
    `/app/rent-bill/list/${leaseAgreementId}`
  );
}

/**
 * 获取当前应付账单
 */
export function getCurrentBill(leaseAgreementId: number | string) {
  return http.get<ResultData<CurrentBill>>(
    `/app/rent-bill/current/${leaseAgreementId}`
  );
}

/**
 * 获取账单详情
 */
export function getBillDetail(billId: number | string) {
  return http.get<ResultData<BillDetail>>(`/app/rent-bill/${billId}`);
}
