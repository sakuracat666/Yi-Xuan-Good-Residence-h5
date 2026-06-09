import type { BillStatus } from "@/enums/constEnums";

/**
 * 账单项类型
 */
export interface BillItem {
  id: number | string;
  periodIndex: number;
  totalPeriods: number;
  periodStartDate: string;
  periodEndDate: string;
  rentMonths: number;
  rentAmount: number;
  depositAmount: number;
  totalAmount: number;
  dueDate: string;
  status: BillStatus;
  paidTime?: string;
}

/**
 * 账单列表类型
 */
export interface BillList {
  leaseAgreementId: number | string;
  totalPeriods: number;
  currentPeriod: number;
  totalRentAmount: number;
  totalDepositAmount: number;
  totalPaidAmount: number;
  bills: BillItem[];
}

/**
 * 当前应付账单类型
 */
export interface CurrentBill {
  bill: BillItem | null;
  canPay: boolean;
  message: string;
  payDeadline?: string;
}

/**
 * 账单详情类型
 */
export interface BillDetail {
  id: number | string;
  leaseAgreementId: number | string;
  periodIndex: number;
  totalPeriods: number;
  periodStartDate: string;
  periodEndDate: string;
  rentMonths: number;
  rentAmount: number;
  depositAmount: number;
  totalAmount: number;
  dueDate: string;
  status: BillStatus;
  paidTime?: string;
  paymentOrderId?: number | string;
  apartmentName?: string;
  roomNumber?: string;
  tenantName?: string;
}
