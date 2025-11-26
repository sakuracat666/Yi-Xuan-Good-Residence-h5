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
export interface PaymentPreviewVo {
  leaseAgreementId: number | string;
  totalAmount: number;
  userBalance: number;
  canUseBalance: boolean;
  suggestBalanceAmount: number;
  suggestWechatAmount: number;
  canFullBalancePay: boolean;
}

// 统一支付请求参数
export interface UnifiedPayRequest {
  leaseAgreementId: number | string;
  scene?: string;
  useBalance: boolean;
  balanceAmount?: number;
  useWechat: boolean;
  wechatAmount?: number;
}

// 统一支付响应
export interface UnifiedPayResponse {
  paymentOrderId: number | string;
  orderNo: string;
  amountTotal: number;
  balanceAmount: number;
  wechatAmount: number;
  payMethod: PayMethodCombination;
  status: PaymentStatus;
  balancePaid: boolean;
  needWechatPay: boolean;
  wechatH5Url?: string;
  wechatCodeUrl?: string;
  message?: string;
}

// 用户余额信息
export interface UserBalanceVo {
  userId: number | string;
  balance: number;
  frozenAmount: number;
  totalRecharge: number;
  totalConsume: number;
  totalRefund: number;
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
  balanceRefund: number;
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
