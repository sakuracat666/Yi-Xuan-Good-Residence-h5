<template>
  <div class="bill-list-container">
    <van-skeleton :loading="isLoading" :row="6">
      <!-- 支付进度卡片 -->
      <div v-if="billData" class="progress-card">
        <div class="progress-header">
          <span class="progress-title">支付进度</span>
          <span class="progress-text">
            第{{ billData.currentPeriod }}期/共{{ billData.totalPeriods }}期
          </span>
        </div>
        <div class="progress-info">
          <div class="info-item">
            <span class="info-label">总租金</span>
            <span class="info-value">¥{{ formatCurrency(billData.totalRentAmount) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">押金</span>
            <span class="info-value">¥{{ formatCurrency(billData.totalDepositAmount) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">已支付</span>
            <span class="info-value paid">¥{{ formatCurrency(billData.totalPaidAmount) }}</span>
          </div>
        </div>
      </div>

      <!-- 账单列表 -->
      <div v-if="billData?.bills?.length" class="bill-section">
        <div class="section-title">账单列表</div>
        <div class="bill-cards">
          <div
            v-for="bill in billData.bills"
            :key="bill.id"
            class="bill-card"
            @click="handleBillClick(bill)"
          >
            <div class="bill-header">
              <span class="bill-period">第{{ bill.periodIndex }}期/共{{ bill.totalPeriods }}期</span>
              <van-tag
                :type="getStatusTagType(bill.status)"
                size="medium"
              >
                {{ getStatusText(bill.status) }}
              </van-tag>
            </div>
            <div class="bill-period-date">
              {{ formatDate(bill.periodStartDate) }} ~ {{ formatDate(bill.periodEndDate) }}
            </div>
            <div class="bill-amount-row">
              <div class="amount-info">
                <span v-if="bill.depositAmount > 0" class="deposit-tag">
                  含押金 ¥{{ formatCurrency(bill.depositAmount) }}
                </span>
                <span class="rent-months">{{ bill.rentMonths }}个月租金</span>
              </div>
              <div class="amount-total">¥{{ formatCurrency(bill.totalAmount) }}</div>
            </div>
            <div class="bill-footer">
              <span class="due-date">
                <template v-if="bill.status === BillStatus.PAID">
                  支付时间：{{ formatDatetime(bill.paidTime) }}
                </template>
                <template v-else>
                  应付日期：{{ formatDate(bill.dueDate) }}
                </template>
              </span>
              <van-button
                v-if="bill.status === BillStatus.WAITING"
                type="primary"
                size="small"
                round
                @click.stop="handlePay(bill)"
              >
                立即支付
              </van-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <van-empty
        v-if="!isLoading && !billData?.bills?.length"
        description="暂无账单"
        image="https://fastly.jsdelivr.net/npm/@vant/assets/empty-image-default.png"
      />
    </van-skeleton>

    <!-- 支付弹窗 -->
    <PaymentDialog
      v-model="paymentDialogVisible"
      :preview-info="paymentPreviewInfo"
      :pay-result="paymentResult"
      :pay-loading="payLoading"
      :mock-loading="mockLoading"
      @pay="handlePaySubmit"
      @mock-alipay-pay="handleMockAlipayPay"
      @mock-wechat-pay="handleMockWechatPay"
    />
  </div>
</template>

<script setup lang="ts" name="BillList">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { showToast } from "vant";
import dayjs from "dayjs";
import { getBillList } from "@/api/bill";
import type { BillList as BillListType, BillItem } from "@/api/bill/types";
import { BillStatus, BillStatusMap } from "@/enums/constEnums";
import { getPaymentPreview, unifiedPay, mockAlipayPayCallback, mockWechatPayCallback } from "@/api/payment";
import type { PaymentPreviewVo, UnifiedPayResponse } from "@/api/payment/types";
import PaymentDialog from "@/views/agreement/components/PaymentDialog.vue";

const route = useRoute();
const router = useRouter();
const isLoading = ref(false);
const billData = ref<BillListType | null>(null);

const paymentDialogVisible = ref(false);
const paymentPreviewInfo = ref<PaymentPreviewVo | null>(null);
const paymentResult = ref<UnifiedPayResponse | null>(null);
const payLoading = ref(false);
const mockLoading = ref(false);
const currentBill = ref<BillItem | null>(null);

/**
 * 格式化金额
 */
const formatCurrency = (amount: number = 0) => amount.toFixed(2);

/**
 * 格式化日期
 */
const formatDate = (date: string) => {
  if (!date) return "-";
  return dayjs(date).format("YYYY-MM-DD");
};

/**
 * 格式化日期时间
 */
const formatDatetime = (date?: string) => {
  if (!date) return "-";
  return dayjs(date).format("YYYY-MM-DD HH:mm");
};

/**
 * 获取状态标签类型
 */
const getStatusTagType = (status: BillStatus) => {
  switch (status) {
    case BillStatus.WAITING:
      return "warning";
    case BillStatus.PAID:
      return "success";
    case BillStatus.OVERDUE:
      return "danger";
    case BillStatus.CANCELED:
      return "default";
    default:
      return "default";
  }
};

/**
 * 获取状态文本
 */
const getStatusText = (status: BillStatus) => {
  const item = BillStatusMap.find(item => item.value === status);
  return item ? item.label : "未知";
};

/**
 * 获取账单列表
 */
const fetchBillList = async () => {
  const leaseAgreementId = route.query.leaseAgreementId as string;
  if (!leaseAgreementId) {
    showToast({ type: "fail", message: "缺少租约ID" });
    return;
  }

  isLoading.value = true;
  try {
    const { data } = await getBillList(leaseAgreementId);
    billData.value = data;
  } catch (error) {
    showToast({ type: "fail", message: "获取账单列表失败" });
  } finally {
    isLoading.value = false;
  }
};

/**
 * 点击账单
 */
const handleBillClick = (bill: BillItem) => {
  if (bill.status === BillStatus.PAID) {
    showToast({ type: "success", message: "该账单已支付" });
  }
};

/**
 * 支付账单
 */
const handlePay = async (bill: BillItem) => {
  currentBill.value = bill;
  const leaseAgreementId = route.query.leaseAgreementId as string;

  try {
    const { data } = await getPaymentPreview(leaseAgreementId);
    paymentPreviewInfo.value = data;
    paymentResult.value = null;
    paymentDialogVisible.value = true;
  } catch (error) {
    showToast({ type: "fail", message: "获取支付信息失败" });
  }
};

/**
 * 提交支付
 */
const handlePaySubmit = async (payload: {
  useAlipay: boolean;
  alipayAmount: number;
  useWechat: boolean;
  wechatAmount: number;
}) => {
  const leaseAgreementId = route.query.leaseAgreementId as string;
  payLoading.value = true;

  try {
    const { data } = await unifiedPay({
      leaseAgreementId,
      scene: `第${currentBill.value?.periodIndex}期租金`,
      useAlipay: payload.useAlipay,
      alipayAmount: payload.alipayAmount,
      useWechat: payload.useWechat,
      wechatAmount: payload.wechatAmount
    });
    paymentResult.value = data;
  } catch (error: any) {
    showToast({ type: "fail", message: error?.message || "支付失败" });
  } finally {
    payLoading.value = false;
  }
};

/**
 * 模拟支付宝支付
 */
const handleMockAlipayPay = async () => {
  if (!paymentResult.value?.orderNo) return;
  mockLoading.value = true;

  try {
    await mockAlipayPayCallback(paymentResult.value.orderNo);
    showToast({ type: "success", message: "支付成功" });
    paymentDialogVisible.value = false;
    await fetchBillList();
  } catch (error) {
    showToast({ type: "fail", message: "支付失败" });
  } finally {
    mockLoading.value = false;
  }
};

/**
 * 模拟微信支付
 */
const handleMockWechatPay = async () => {
  if (!paymentResult.value?.orderNo) return;
  mockLoading.value = true;

  try {
    await mockWechatPayCallback(paymentResult.value.orderNo);
    showToast({ type: "success", message: "支付成功" });
    paymentDialogVisible.value = false;
    await fetchBillList();
  } catch (error) {
    showToast({ type: "fail", message: "支付失败" });
  } finally {
    mockLoading.value = false;
  }
};

onMounted(() => {
  fetchBillList();
});
</script>

<style scoped lang="less">
.bill-list-container {
  min-height: 100vh;
  background: var(--gradient-bg-light);
  padding: 12px 12px 24px;
  box-sizing: border-box;
}

.progress-card {
  background: var(--gradient-primary);
  color: var(--color-text-inverse);
  border-radius: var(--radius-2xl);
  padding: 20px 24px;
  margin-bottom: 16px;
  box-shadow: var(--shadow-primary);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.progress-title {
  font-size: var(--font-size-base);
  opacity: 0.85;
}

.progress-text {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
}

.progress-info {
  display: flex;
  justify-content: space-between;
}

.info-item {
  text-align: center;
}

.info-label {
  display: block;
  font-size: var(--font-size-xs);
  opacity: 0.75;
  margin-bottom: 4px;
}

.info-value {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
}

.info-value.paid {
  color: #a5f3fc;
}

.bill-section {
  margin-top: 16px;
}

.section-title {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
  margin-bottom: 12px;
}

.bill-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bill-card {
  background-color: var(--color-bg-elevated);
  border-radius: var(--radius-xl);
  padding: 16px;
  box-shadow: var(--shadow-md);
}

.bill-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.bill-period {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
}

.bill-period-date {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: 12px;
}

.bill-amount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid var(--color-border-light);
  border-bottom: 1px solid var(--color-border-light);
}

.amount-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.deposit-tag {
  font-size: var(--font-size-xs);
  color: var(--color-warning);
}

.rent-months {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.amount-total {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-primary);
}

.bill-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.due-date {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}

:global(.dark) {
  .bill-list-container {
    background: var(--gradient-bg-dark);
  }

  .bill-card {
    background-color: var(--color-bg-elevated);
  }
}
</style>
