<template>
  <van-popup
    v-model:show="popupVisible"
    round
    position="bottom"
    :style="{ height: '85%' }"
  >
    <div class="payment-container">
      <div class="header">
        <div class="title">租约支付</div>
        <van-icon name="close" @click.stop="close" />
      </div>
      <div class="content">
        <!-- 账单期数信息 -->
        <div v-if="billPeriodInfo" class="period-info">
          <div class="period-badge">
            第{{ billPeriodInfo.periodIndex }}期/共{{
              billPeriodInfo.totalPeriods
            }}期
          </div>
          <div
            v-if="
              billPeriodInfo.periodStartDate && billPeriodInfo.periodEndDate
            "
            class="period-date"
          >
            {{ billPeriodInfo.periodStartDate }} ~
            {{ billPeriodInfo.periodEndDate }}
          </div>
        </div>

        <!-- 订单信息 -->
        <div class="order-info">
          <div class="label">订单标题</div>
          <div class="value">
            {{ previewInfo?.leaseAgreementId ? "租约支付" : "-" }}
          </div>
        </div>
        <div class="order-info">
          <div class="label">{{ amountLabel }}</div>
          <div class="amount">
            ￥{{ (previewInfo?.totalAmount || 0).toFixed(2) }}
          </div>
        </div>
        <div
          v-if="
            previewInfo?.stage === 'RENT' &&
            (previewInfo?.depositOffset || 0) > 0
          "
          class="deadline-text"
        >
          已抵扣押金：￥{{ (previewInfo?.depositOffset || 0).toFixed(2) }}
        </div>
        <div v-if="deadlineText" class="deadline-text">{{ deadlineText }}</div>

        <!-- 支付方式选择（未支付时显示） -->
        <div v-if="!payResult && previewInfo" class="pay-method-section">
          <div class="section-title">选择支付方式</div>

          <!-- 支付宝支付 -->
          <div class="pay-option" @click="selectAlipay">
            <van-checkbox v-model="useAlipay">
              <div class="option-content">
                <span class="option-label">支付宝支付</span>
                <span class="option-desc">扫码或跳转支付宝完成支付</span>
              </div>
            </van-checkbox>
            <div v-if="useAlipay" class="wechat-amount">
              <span>支付金额: ￥{{ totalAmount.toFixed(2) }}</span>
            </div>
          </div>

          <!-- 微信支付 -->
          <div class="pay-option" @click="selectWechat">
            <van-checkbox v-model="useWechat">
              <div class="option-content">
                <span class="option-label">微信支付</span>
                <span class="option-desc">扫码或跳转微信完成支付</span>
              </div>
            </van-checkbox>
            <div v-if="useWechat" class="wechat-amount">
              <span>支付金额: ￥{{ totalAmount.toFixed(2) }}</span>
            </div>
          </div>

          <!-- 提交支付按钮 -->
          <van-button
            class="pay-btn"
            type="primary"
            block
            round
            :loading="payLoading"
            :disabled="!canPay"
            @click="handlePay"
          >
            {{ payButtonText }}
          </van-button>
        </div>

        <!-- 支付结果展示 -->
        <div v-if="payResult" class="pay-result-section">
          <div class="result-info">
            <div class="info-row">
              <span class="label">订单号:</span>
              <span class="value">{{ payResult.orderNo }}</span>
            </div>
            <div class="info-row">
              <span class="label">支付状态:</span>
              <van-tag
                :type="
                  payResult.status === PaymentStatus.SUCCESS
                    ? 'success'
                    : 'primary'
                "
              >
                {{
                  payResult.status === PaymentStatus.SUCCESS
                    ? "已支付"
                    : "待支付"
                }}
              </van-tag>
            </div>
            <div v-if="payResult.alipayAmount > 0" class="info-row">
              <span class="label">支付宝支付:</span>
              <span class="value"
                >￥{{ payResult.alipayAmount.toFixed(2) }}</span
              >
            </div>
            <div v-if="payResult.wechatAmount > 0" class="info-row">
              <span class="label">微信支付:</span>
              <span class="value"
                >￥{{ payResult.wechatAmount.toFixed(2) }}</span
              >
            </div>
          </div>

          <!-- 支付二维码 -->
          <div
            v-if="payResult.status !== PaymentStatus.SUCCESS"
            class="qr-section"
          >
            <div class="tips">{{ payResult.message || "请完成支付" }}</div>

            <div v-if="payResult.needAlipayPay" class="qr-block">
              <div class="qr-title">支付宝支付</div>
              <van-image
                :src="payResult.alipayCodeUrl"
                fit="contain"
                class="qr-image"
              >
                <template #error>
                  <div class="qr-placeholder">二维码加载失败</div>
                </template>
              </van-image>
              <van-button
                class="mock-btn"
                type="primary"
                block
                round
                :loading="mockLoading"
                :disabled="mockAlipayConfirmed"
                @click="handleMockAlipayPay"
              >
                {{
                  mockAlipayConfirmed ? "支付宝已确认" : "我已完成支付宝支付"
                }}
              </van-button>
            </div>

            <div v-if="payResult.needWechatPay" class="qr-block">
              <div class="qr-title">微信支付</div>
              <van-image
                :src="payResult.wechatCodeUrl"
                fit="contain"
                class="qr-image"
              >
                <template #error>
                  <div class="qr-placeholder">二维码加载失败</div>
                </template>
              </van-image>
              <van-button
                class="mock-btn"
                type="primary"
                block
                round
                :loading="mockLoading"
                :disabled="mockWechatConfirmed"
                @click="handleMockWechatPay"
              >
                {{ mockWechatConfirmed ? "微信已确认" : "我已完成微信支付" }}
              </van-button>
            </div>
          </div>

          <!-- 支付成功 -->
          <div
            v-if="payResult.status === PaymentStatus.SUCCESS"
            class="success-section"
          >
            <van-icon name="checked" color="#07c160" size="60" />
            <div class="success-text">支付成功</div>
          </div>
        </div>

        <!-- 加载中 -->
        <div v-if="!previewInfo && !payResult" class="loading-area">
          <van-loading size="24" vertical>加载中...</van-loading>
        </div>
      </div>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { showToast } from "vant";
import type { PaymentPreviewVo, UnifiedPayResponse } from "@/api/payment/types";
import { PaymentStatus } from "@/enums/constEnums";

interface PaymentDialogProps {
  modelValue: boolean;
  previewInfo?: PaymentPreviewVo;
  payResult?: UnifiedPayResponse;
  payLoading?: boolean;
  mockLoading?: boolean;
  /** 账单期数信息 */
  billPeriodInfo?: {
    periodIndex: number;
    totalPeriods: number;
    periodStartDate?: string;
    periodEndDate?: string;
  };
}

interface PaymentDialogEmits {
  (e: "update:modelValue", value: boolean): void;
  (
    e: "pay",
    payload: {
      useAlipay: boolean;
      alipayAmount: number;
      useWechat: boolean;
      wechatAmount: number;
    }
  ): void;
  (e: "mock-alipay-pay"): void;
  (e: "mock-wechat-pay"): void;
}

const props = defineProps<PaymentDialogProps>();
const emit = defineEmits<PaymentDialogEmits>();

// 支付方式选择
const useAlipay = ref(true);
const useWechat = ref(false);
const mockAlipayConfirmed = ref(false);
const mockWechatConfirmed = ref(false);

const popupVisible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
});

const totalAmount = computed(() => props.previewInfo?.totalAmount ?? 0);

const amountLabel = computed(() => {
  if (!props.previewInfo) return "需支付金额";
  if (props.previewInfo.stage === "DEPOSIT") return "应付押金";
  if (props.previewInfo.stage === "RENT") return "应付租金";
  if (props.previewInfo.stage === "RENT_OVERDUE") return "应付租金";
  return "需支付金额";
});

const payButtonText = computed(() => {
  if (!props.previewInfo) return "确认支付";
  if (props.previewInfo.stage === "DEPOSIT") return "支付押金";
  if (props.previewInfo.stage === "RENT") return "支付租金";
  if (props.previewInfo.stage === "RENT_OVERDUE") return "租金已逾期";
  return "确认支付";
});

const deadlineText = computed(() => {
  if (!props.previewInfo) return "";
  if (!props.previewInfo.payDeadline) return "";
  if (
    props.previewInfo.stage === "RENT" ||
    props.previewInfo.stage === "RENT_OVERDUE"
  ) {
    return `请在 ${props.previewInfo.payDeadline} 前完成租金支付`;
  }
  return "";
});

// 是否可以支付
const canPay = computed(() => {
  if (!props.previewInfo) return false;
  if (!props.previewInfo.canPay) return false;
  if ((props.previewInfo.totalAmount || 0) <= 0) return false;
  return useAlipay.value || useWechat.value;
});

// 关闭弹窗
const close = () => {
  popupVisible.value = false;
};

const selectAlipay = () => {
  useAlipay.value = true;
};

const selectWechat = () => {
  useWechat.value = true;
};

// 提交支付
const handlePay = () => {
  if (!props.previewInfo) {
    showToast({ type: "fail", message: "订单信息加载中，请稍后" });
    return;
  }
  if (!props.previewInfo.canPay) {
    showToast({ type: "fail", message: "当前暂不可支付" });
    return;
  }
  if ((props.previewInfo.totalAmount || 0) <= 0) {
    showToast({ type: "success", message: "当前暂无应付费用" });
    return;
  }
  if (!canPay.value) {
    showToast({ type: "fail", message: "请选择正确的支付方式和金额" });
    return;
  }

  const amountTotal = props.previewInfo.totalAmount;
  emit("pay", {
    useAlipay: useAlipay.value,
    alipayAmount: useAlipay.value ? amountTotal : 0,
    useWechat: useWechat.value,
    wechatAmount: useWechat.value ? amountTotal : 0
  });
};

// 模拟支付宝支付成功
const handleMockAlipayPay = () => {
  mockAlipayConfirmed.value = true;
  emit("mock-alipay-pay");
};

// 模拟微信支付成功
const handleMockWechatPay = () => {
  mockWechatConfirmed.value = true;
  emit("mock-wechat-pay");
};

// 监听弹窗显示，初始化支付方式
watch(popupVisible, visible => {
  if (visible && props.previewInfo) {
    mockAlipayConfirmed.value = false;
    mockWechatConfirmed.value = false;

    useAlipay.value = true;
    useWechat.value = false;
  }
});

watch(useAlipay, value => {
  if (value) {
    useWechat.value = false;
    return;
  }
  if (!useWechat.value) {
    useWechat.value = true;
  }
});

// 监听微信支付选择变化
watch(useWechat, value => {
  if (value) {
    useAlipay.value = false;
    return;
  }
  if (!useAlipay.value) {
    useAlipay.value = true;
  }
});
</script>

<style scoped lang="less">
.payment-container {
  padding: 20px 20px 30px;
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 16px;
  }

  .content {
    flex: 1;
    overflow-y: auto;
  }

  .period-info {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 16px;
    color: #fff;

    .period-badge {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .period-date {
      font-size: 13px;
      opacity: 0.85;
    }
  }

  .order-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #f5f5f5;

    .label {
      font-size: 14px;
      color: #666;
    }

    .value {
      font-size: 15px;
      font-weight: 500;
      color: #333;
    }

    .amount {
      font-size: 20px;
      color: #1989fa;
      font-weight: 600;
    }
  }

  .deadline-text {
    margin-top: 8px;
    font-size: 13px;
    color: #ff976a;
  }

  .pay-method-section {
    margin-top: 20px;

    .section-title {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 16px;
      color: #333;
    }

    .pay-option {
      background: #f7f8fa;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 12px;

      .option-content {
        display: flex;
        flex-direction: column;
        margin-left: 8px;

        .option-label {
          font-size: 15px;
          font-weight: 500;
          color: #333;
        }

        .option-balance,
        .option-desc {
          font-size: 12px;
          color: #999;
          margin-top: 4px;
        }
      }

      .amount-input,
      .wechat-amount {
        margin-top: 12px;
        padding-left: 28px;
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;
        color: #666;
      }
    }

    .pay-summary {
      background: #fff;
      border: 1px solid #eee;
      border-radius: 12px;
      padding: 16px;
      margin-top: 16px;

      .summary-row {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        font-size: 14px;
        color: #666;

        &.total {
          border-top: 1px solid #eee;
          margin-top: 8px;
          padding-top: 12px;
          font-size: 16px;
          font-weight: 600;
          color: #1989fa;
        }
      }
    }

    .pay-btn {
      margin-top: 24px;
    }
  }

  .pay-result-section {
    margin-top: 20px;

    .result-info {
      background: #f7f8fa;
      border-radius: 12px;
      padding: 16px;

      .info-row {
        display: flex;
        align-items: center;
        padding: 8px 0;
        gap: 8px;

        .label {
          font-size: 14px;
          color: #666;
          min-width: 80px;
        }

        .value {
          font-size: 14px;
          color: #333;
        }
      }
    }
  }

  .qr-section {
    margin-top: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;

    .tips {
      font-size: 14px;
      color: #666;
      margin-bottom: 16px;
    }

    .qr-block {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .qr-block + .qr-block {
      margin-top: 24px;
    }

    .qr-title {
      font-size: 15px;
      font-weight: 600;
      color: #333;
      margin-bottom: 12px;
    }

    .qr-image {
      width: 200px;
      height: 200px;
      border: 1px solid #f2f2f2;
      border-radius: 12px;
      padding: 10px;
      box-sizing: border-box;
      background: #fff;
    }

    .qr-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #999;
    }

    .mock-btn {
      margin-top: 20px;
      width: 100%;
    }
  }

  .success-section {
    margin-top: 40px;
    display: flex;
    flex-direction: column;
    align-items: center;

    .success-text {
      margin-top: 16px;
      font-size: 18px;
      font-weight: 600;
      color: #07c160;
    }
  }

  .loading-area {
    margin-top: 40px;
    display: flex;
    justify-content: center;
  }
}
</style>
