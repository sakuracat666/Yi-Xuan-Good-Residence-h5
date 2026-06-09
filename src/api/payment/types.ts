import type { PaymentStatus, PayMethodCombination, RefundStatus } from "@/enums/constEnums";

export interface PaymentOrderInfo {
  orderNo: string;
  leaseAgreementId: number | string;
  subject: string;
  amountTotal: number;
  status: PaymentStatus;
  payChannel: string;
  h5Url: string;
  codeUrl: string;
  successTime?: string;
  createTime?: string;
}

export interface PaymentCreatePayload {
  leaseAgreementId: number | string;
  scene?: string;
}

// 支付预览信息
export type PaymentStage = "DEPOSIT" | "RENT" | "NONE" | "RENT_OVERDUE";

export interface PaymentPreviewVo {
  leaseAgreementId: number | string;
  totalAmount: number;
  depositAmount: number;
  rentAmount: number;
  depositOffset?: number;
  stage: PaymentStage;
  canPay: boolean;
  payDeadline?: string;
}

// 统一支付请求参数
export interface UnifiedPayRequest {
  leaseAgreementId: number | string;
  scene?: string;
  useAlipay: boolean;
  alipayAmount?: number;
  useWechat: boolean;
  wechatAmount?: number;
}

// 统一支付响应
export interface UnifiedPayResponse {
  paymentOrderId: number | string;
  orderNo: string;
  amountTotal: number;
  alipayAmount: number;
  wechatAmount: number;
  payMethod: PayMethodCombination;
  status: PaymentStatus;
  alipayPaid: boolean;
  needAlipayPay: boolean;
  alipayH5Url?: string;
  alipayCodeUrl?: string;
  needWechatPay: boolean;
  wechatH5Url?: string;
  wechatCodeUrl?: string;
  message?: string;
}

// 退款请求参数
export interface RefundRequest {
  leaseAgreementId: number | string;
  reason?: string;
}

// 退款响应
export interface RefundResponse {
  refundNo: string;
  originalOrderNo: string;
  refundAmount: number;
  alipayRefund: number;
  wechatRefund: number;
  status: RefundStatus;
  refundTime?: string;
  message?: string;
}

export interface PaymentHistoryItem {
  id: number | string;
  orderNo: string;
  leaseAgreementId: number | string;
  subject: string;
  amountTotal: number;
  successTime?: string;
  apartmentName?: string;
  roomNumber?: string;
}

export interface PaymentHistorySummary {
  totalPaidAmount: number;
  items: PaymentHistoryItem[];
}

// 首页待支付订单提示信息
export interface HomePendingPayment {
  orderNo: string;
  leaseAgreementId: number | string;
  subject: string;
  amountTotal: number;
  apartmentName?: string;
  roomNumber?: string;
}
