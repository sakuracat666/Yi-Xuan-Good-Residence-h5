import http from "@/utils/http";
import type {
  PaymentCreatePayload,
  PaymentHistorySummary,
  PaymentOrderInfo,
  HomePendingPayment,
  PaymentPreviewVo,
  UnifiedPayRequest,
  UnifiedPayResponse,
  RefundRequest,
  RefundResponse
} from "./types";
import type { ResultData } from "@/utils/http/type";

/**
 * 创建支付订单（旧接口，保留兼容）
 */
export function createPaymentOrder(payload: PaymentCreatePayload) {
  return http.post<ResultData<PaymentOrderInfo>>(
    "/app/payment/order",
    payload
  );
}

/**
 * 查询支付订单（旧接口，保留兼容）
 */
export function getPaymentOrder(orderNo: string) {
  return http.get<ResultData<PaymentOrderInfo>>(
    `/app/payment/order/${orderNo}`
  );
}

/**
 * 模拟支付成功（旧接口，保留兼容）
 */
export function mockPaySuccess(orderNo: string) {
  return http.post<ResultData>(`/app/payment/order/${orderNo}/mock-success`);
}

// ==================== 统一支付新接口 ====================

/**
 * 获取支付预览信息
 * 展示用户可选的支付方式和建议金额
 */
export function getPaymentPreview(leaseAgreementId: number | string) {
  return http.get<ResultData<PaymentPreviewVo>>(
    `/app/payment/unified/preview/${leaseAgreementId}`
  );
}

/**
 * 统一支付接口
 * 支持纯支付宝、纯微信、混合支付三种方式
 */
export function unifiedPay(payload: UnifiedPayRequest) {
  return http.post<ResultData<UnifiedPayResponse>>(
    "/app/payment/unified/pay",
    payload
  );
}

/**
 * 模拟支付宝支付成功回调
 * 用于测试，实际项目中由支付宝服务器回调
 */
export function mockAlipayPayCallback(orderNo: string) {
  return http.post<ResultData>(
    `/app/payment/unified/alipay/callback/${orderNo}`
  );
}

/**
 * 模拟微信支付成功回调
 * 用于测试，实际项目中由微信服务器回调
 */
export function mockWechatPayCallback(orderNo: string) {
  return http.post<ResultData>(
    `/app/payment/unified/wechat/callback/${orderNo}`
  );
}

/**
 * 申请退款
 * 根据支付记录原路返回退款
 */
export function applyRefund(payload: RefundRequest) {
  return http.post<ResultData<RefundResponse>>(
    "/app/payment/unified/refund",
    payload
  );
}

/**
 * 查询退款状态
 */
export function getRefundStatus(refundNo: string) {
  return http.get<ResultData<RefundResponse>>(
    `/app/payment/unified/refund/${refundNo}`
  );
}

/**
 * 获取已支付账单汇总
 */
export function getPaidPaymentHistory() {
  return http.get<ResultData<PaymentHistorySummary>>(
    "/app/payment/order/paid/history"
  );
}

/**
 * 获取首页待支付订单提示
 */
export function getHomePendingPayment() {
  return http.get<ResultData<HomePendingPayment | null>>(
    "/app/payment/order/pending/home"
  );
}
