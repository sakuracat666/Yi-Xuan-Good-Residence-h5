<template>
  <div class="bill-container">
    <van-skeleton :loading="isLoading" :row="6">
      <div class="summary-card">
        <div class="summary-title">已支付金额（元）</div>
        <div class="summary-amount">{{ formatCurrency(summary.totalPaidAmount) }}</div>
      </div>
      <van-empty
        v-if="!isLoading && billList.length === 0"
        description="暂无已支付账单"
        image="https://fastly.jsdelivr.net/npm/@vant/assets/empty-image-default.png"
      />
      <div v-else class="bill-list">
        <van-card
          v-for="item in billList"
          :key="item.id"
          class="bill-card"
          :title="item.subject"
          :desc="formatRoomInfo(item)"
          @click="goToAgreement(item)"
        >
          <template #tags>
            <div class="time-text">{{ formatDatetime(item.successTime) }}</div>
          </template>
          <template #price>
            <div class="price-text">￥{{ formatCurrency(item.amountTotal) }}</div>
          </template>
        </van-card>
      </div>
    </van-skeleton>
  </div>
</template>

<script setup lang="ts" name="MyBill">
import { computed, onMounted, reactive, ref } from "vue";
import dayjs from "dayjs";
import { showToast } from "vant";
import { getPaidPaymentHistory } from "@/api/payment";
import type {
  PaymentHistoryItem,
  PaymentHistorySummary
} from "@/api/payment/types";
import { useRouter } from "vue-router";

const isLoading = ref(false);
const summary = reactive<PaymentHistorySummary>({
  totalPaidAmount: 0,
  items: []
});
const billList = computed(() => summary.items || []);
const router = useRouter();

/**
 * 格式化金额为两位小数文本
 *
 * @param amount 金额数字
 */
const formatCurrency = (amount: number = 0) => amount.toFixed(2);

/**
 * 格式化支付时间
 *
 * @param value 时间字符串
 */
const formatDatetime = (value?: string) => {
  if (!value) {
    return "--";
  }
  return dayjs(value).format("YYYY-MM-DD HH:mm");
};

/**
 * 组装公寓与房间信息
 *
 * @param item 账单条目
 */
const formatRoomInfo = (item: PaymentHistoryItem) => {
  const parts: string[] = [];
  if (item.apartmentName) {
    parts.push(item.apartmentName);
  }
  if (item.roomNumber) {
    parts.push(`${item.roomNumber}房间`);
  }
  return parts.join(" · ") || "-";
};

/**
 * 跳转到租约详情页
 *
 * @param item 账单条目
 */
const goToAgreement = (item: PaymentHistoryItem) => {
  if (!item.leaseAgreementId) {
    showToast({ type: "fail", message: "暂无法定位关联租约" });
    return;
  }
  router.push({
    path: "/agreement",
    query: {
      id: item.leaseAgreementId,
      isEdit: false
    }
  });
};

/**
 * 拉取已支付账单数据
 */
const fetchPaidHistory = async () => {
  isLoading.value = true;
  try {
    const { data } = await getPaidPaymentHistory();
    if (data) {
      summary.totalPaidAmount = data.totalPaidAmount || 0;
      summary.items = data.items || [];
    }
  } catch (error) {
    showToast({ type: "fail", message: "获取账单数据失败" });
  } finally {
    isLoading.value = false;
  }
};

/**
 * 初始化页面数据
 */
const initPage = async () => {
  await fetchPaidHistory();
};

onMounted(() => {
  initPage();
});
</script>

<style scoped lang="less">
.bill-container {
  min-height: 100vh;
  background: var(--gradient-bg-light);
  padding: 12px 12px 24px;
  box-sizing: border-box;
}

.summary-card {
  background: var(--gradient-primary);
  color: var(--color-text-inverse);
  border-radius: var(--radius-2xl);
  padding: 20px 24px;
  margin-bottom: 16px;
  box-shadow: var(--shadow-primary);
}

.summary-title {
  font-size: var(--font-size-sm);
  opacity: 0.85;
}

.summary-amount {
  margin-top: 10px;
  font-size: var(--font-size-4xl);
  font-weight: var(--font-weight-semibold);
}

.bill-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bill-card {
  border-radius: var(--radius-xl);
  overflow: hidden;
  background-color: var(--color-bg-elevated);
  box-shadow: var(--shadow-md);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.bill-card:active {
  transform: translateY(1px);
  box-shadow: var(--shadow-sm);
}

.price-text {
  font-size: var(--font-size-lg);
  color: var(--color-error);
  font-weight: var(--font-weight-semibold);
}

.time-text {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}

:global(.dark) {
  .bill-container {
    background: var(--gradient-bg-dark);
  }

  .summary-card {
    background: var(--gradient-primary);
    box-shadow: var(--shadow-primary-lg);
  }

  .bill-card {
    background-color: var(--color-bg-elevated);
    box-shadow: var(--shadow-lg);
  }

  .time-text {
    color: var(--color-text-secondary);
  }
}
</style>
