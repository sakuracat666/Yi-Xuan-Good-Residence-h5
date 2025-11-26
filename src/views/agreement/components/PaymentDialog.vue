<template>
  <van-popup v-model:show="popupVisible" round position="bottom" :style="{ height: '85%' }">
    <div class="payment-container">
      <div class="header">
        <div class="title">租约支付</div>
        <van-icon name="close" @click="close" />
      </div>
      <div class="content">
        <!-- 订单信息 -->
        <div class="order-info">
          <div class="label">订单标题</div>
          <div class="value">{{ previewInfo?.leaseAgreementId ? '租约支付' : '-' }}</div>
        </div>
        <div class="order-info">
          <div class="label">需支付金额</div>
          <div class="amount">￥{{ (previewInfo?.totalAmount || 0).toFixed(2) }}</div>
        </div>

        <!-- 支付方式选择（未支付时显示） -->
        <div v-if="!payResult && previewInfo" class="pay-method-section">
          <div class="section-title">选择支付方式</div>
          
          <!-- 余额支付 -->
          <div class="pay-option">
            <van-checkbox v-model="useBalance" :disabled="!previewInfo.canUseBalance">
              <div class="option-content">
                <span class="option-label">余额支付</span>
                <span class="option-balance">可用余额: ￥{{ previewInfo.userBalance.toFixed(2) }}</span>
              </div>
            </van-checkbox>
            <div v-if="useBalance" class="amount-input">
              <span>使用金额:</span>
              <van-stepper
                v-model="balanceAmount"
                :min="0"
                :max="maxBalanceAmount"
                :step="0.01"
                :decimal-length="2"
                input-width="80px"
              />
            </div>
          </div>

          <!-- 微信支付 -->
          <div class="pay-option">
            <van-checkbox v-model="useWechat">
              <div class="option-content">
                <span class="option-label">微信支付</span>
                <span class="option-desc">扫码或跳转微信完成支付</span>
              </div>
            </van-checkbox>
            <div v-if="useWechat" class="wechat-amount">
              <span>微信支付金额: ￥{{ wechatAmount.toFixed(2) }}</span>
            </div>
          </div>

          <!-- 支付金额汇总 -->
          <div class="pay-summary">
            <div class="summary-row">
              <span>余额支付:</span>
              <span>￥{{ (useBalance ? balanceAmount : 0).toFixed(2) }}</span>
            </div>
            <div class="summary-row">
              <span>微信支付:</span>
              <span>￥{{ (useWechat ? wechatAmount : 0).toFixed(2) }}</span>
            </div>
            <div class="summary-row total">
              <span>合计:</span>
              <span>￥{{ totalPayAmount.toFixed(2) }}</span>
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
            确认支付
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
              <van-tag :type="payResult.status === PaymentStatus.SUCCESS ? 'success' : 'primary'">
                {{ payResult.status === PaymentStatus.SUCCESS ? '已支付' : '待支付' }}
              </van-tag>
            </div>
            <div v-if="payResult.balanceAmount > 0" class="info-row">
              <span class="label">余额支付:</span>
              <span class="value">￥{{ payResult.balanceAmount.toFixed(2) }}</span>
              <van-tag v-if="payResult.balancePaid" type="success" size="small">已扣款</van-tag>
            </div>
            <div v-if="payResult.wechatAmount > 0" class="info-row">
              <span class="label">微信支付:</span>
              <span class="value">￥{{ payResult.wechatAmount.toFixed(2) }}</span>
            </div>
          </div>

          <!-- 微信支付二维码 -->
          <div v-if="payResult.needWechatPay && payResult.status !== PaymentStatus.SUCCESS" class="qr-section">
            <div class="tips">{{ payResult.message || '请使用微信扫码完成支付' }}</div>
            <van-image :src="payResult.wechatCodeUrl" fit="contain" class="qr-image">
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
              @click="handleMockWechatPay"
            >
              我已完成微信支付
            </van-button>
          </div>

          <!-- 纯余额支付成功 -->
          <div v-if="payResult.status === PaymentStatus.SUCCESS" class="success-section">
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
}

interface PaymentDialogEmits {
  (e: "update:modelValue", value: boolean): void;
  (e: "pay", payload: { useBalance: boolean; balanceAmount: number; useWechat: boolean; wechatAmount: number }): void;
  (e: "mock-wechat-pay"): void;
}

const props = defineProps<PaymentDialogProps>();
const emit = defineEmits<PaymentDialogEmits>();

// 支付方式选择
const useBalance = ref(false);
const useWechat = ref(true);
const balanceAmount = ref(0);

const popupVisible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
});

// 最大可用余额（不超过订单金额和用户余额）
const maxBalanceAmount = computed(() => {
  if (!props.previewInfo) return 0;
  return Math.min(props.previewInfo.userBalance, props.previewInfo.totalAmount);
});

// 微信支付金额（订单总额减去余额支付金额）
const wechatAmount = computed(() => {
  if (!props.previewInfo) return 0;
  const total = props.previewInfo.totalAmount;
  const balance = useBalance.value ? balanceAmount.value : 0;
  return Math.max(0, total - balance);
});

// 总支付金额
const totalPayAmount = computed(() => {
  const balance = useBalance.value ? balanceAmount.value : 0;
  const wechat = useWechat.value ? wechatAmount.value : 0;
  return balance + wechat;
});

// 是否可以支付
const canPay = computed(() => {
  if (!props.previewInfo) return false;
  // 至少选择一种支付方式
  if (!useBalance.value && !useWechat.value) return false;
  // 支付金额必须等于订单金额
  return Math.abs(totalPayAmount.value - props.previewInfo.totalAmount) < 0.01;
});

// 关闭弹窗
const close = () => {
  emit("update:modelValue", false);
};

// 提交支付
const handlePay = () => {
  if (!props.previewInfo) {
    showToast({ type: "fail", message: "订单信息加载中，请稍后" });
    return;
  }
  if (!canPay.value) {
    showToast({ type: "fail", message: "请选择正确的支付方式和金额" });
    return;
  }
  emit("pay", {
    useBalance: useBalance.value,
    balanceAmount: useBalance.value ? balanceAmount.value : 0,
    useWechat: useWechat.value,
    wechatAmount: useWechat.value ? wechatAmount.value : 0
  });
};

// 模拟微信支付成功
const handleMockWechatPay = () => {
  emit("mock-wechat-pay");
};

// 监听弹窗显示，初始化支付方式
watch(popupVisible, visible => {
  if (visible && props.previewInfo) {
    // 根据预览信息初始化支付方式
    if (props.previewInfo.canFullBalancePay) {
      // 余额充足，默认使用余额支付
      useBalance.value = true;
      useWechat.value = false;
      balanceAmount.value = props.previewInfo.totalAmount;
    } else if (props.previewInfo.canUseBalance && props.previewInfo.userBalance > 0) {
      // 余额不足但有余额，默认混合支付
      useBalance.value = true;
      useWechat.value = true;
      balanceAmount.value = props.previewInfo.userBalance;
    } else {
      // 无余额，默认微信支付
      useBalance.value = false;
      useWechat.value = true;
      balanceAmount.value = 0;
    }
  }
});

// 监听余额选择变化
watch(useBalance, value => {
  if (!value) {
    balanceAmount.value = 0;
    // 如果取消余额支付，自动选择微信支付
    if (!useWechat.value) {
      useWechat.value = true;
    }
  } else if (props.previewInfo) {
    // 选择余额支付时，默认使用建议金额
    balanceAmount.value = props.previewInfo.suggestBalanceAmount;
  }
});

// 监听微信支付选择变化
watch(useWechat, value => {
  if (!value && !useBalance.value) {
    // 如果取消微信支付且没有选择余额，自动选择余额支付
    if (props.previewInfo?.canUseBalance) {
      useBalance.value = true;
    } else {
      // 如果不能使用余额，恢复微信支付
      useWechat.value = true;
    }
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
