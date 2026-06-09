<template>
  <van-skeleton :row="20" :loading="!agreementList">
    <div class="p-[10px] my-agreement-page">
      <van-card
        class="rounded-xl shadow"
        v-for="item in agreementList"
        :key="item.id"
        @click="goAgreementDetail(item)"
      >
        <!--      title-->
        <template #title>
          <h2 class="text-[15px] font-bold">
            {{ `${item.apartmentName} ${item.roomNumber}房间` }}
          </h2>
        </template>
        <!--      desc-->
        <template #desc>
          <div>
            <span class="text-[12px] --van-gray-6">{{
              `${item.leaseStartDate} 至 ${item.leaseEndDate}`
            }}</span>
          </div>
          <div
            v-if="item.paymentStatus === PaymentStatus.WAITING"
            class="payment-hint"
            @click.stop="goPayRemainingRent(item)"
          >
            <span class="payment-hint-text">{{
              getPaymentHintText(item)
            }}</span>
            <van-icon name="arrow" />
          </div>
        </template>
        <!--      tag-->
        <template #tag>
          <van-tag type="primary" size="medium" class="translate-y-[-3px]">{{
            getLabelByValue(AgreementSourceMap, item.sourceType)
          }}</van-tag>
        </template>
        <!--    thumb-->
        <template #thumb>
          <van-image
            class="w-full h-full object-cover"
            :src="item.roomGraphVoList?.[0]?.url || '失败'"
          >
            <template v-slot:error>加载失败</template>
            <template v-slot:loading>
              <van-loading type="spinner" size="20" />
            </template>
          </van-image>
        </template>
        <!--      tags-->
        <template #tags>
          <van-tag
            v-if="item.leaseStatus === AgreementStatus.WAITING"
            class="mt-[5px]"
            type="primary"
            size="medium"
            >{{
              getLabelByValue(AgreementStatusMap, item.leaseStatus)
            }}</van-tag
          >
          <van-tag
            v-else-if="
              item.leaseStatus === AgreementStatus.RENEW_TO_BE_CONFIRMED
            "
            class="mt-[5px]"
            type="primary"
            size="medium"
            >{{
              getLabelByValue(AgreementStatusMap, item.leaseStatus)
            }}</van-tag
          >
          <van-tag
            v-else-if="item.leaseStatus === AgreementStatus.SIGNED"
            class="mt-[5px]"
            type="success"
            size="medium"
            >{{
              getLabelByValue(AgreementStatusMap, item.leaseStatus)
            }}</van-tag
          >
          <van-tag
            v-else-if="item.leaseStatus === AgreementStatus.TO_BE_CONFIRMED"
            class="mt-[5px]"
            type="danger"
            size="medium"
            >{{
              getLabelByValue(AgreementStatusMap, item.leaseStatus)
            }}</van-tag
          >
          <van-tag v-else class="mt-[5px]" type="default" size="medium">{{
            getLabelByValue(AgreementStatusMap, item.leaseStatus)
          }}</van-tag>
        </template>
        <!--      price-->
        <template #price>
          <!--      价格-->
          <div>
            <span class="text-red-500 text-[14px]">￥</span>
            <span class="text-red-500 text-[16px]">{{ item.rent }}/月</span>
          </div>
        </template>
        <template #footer>
          <div class="absolute bottom-[7px] right-[15px]" @click.stop>
            <div class="footer-actions">
              <van-button
                v-if="
                  item.sourceType === AgreementSource.NEW &&
                  item.leaseStatus === AgreementStatus.SIGNED &&
                  item.paymentStatus === PaymentStatus.WAITING
                "
                size="mini"
                type="primary"
                round
                @click="goPayRemainingRent(item)"
                >支付剩余租金</van-button
              >

              <van-button
                v-if="item.leaseStatus === AgreementStatus.SIGNED"
                size="mini"
                plain
                type="primary"
                round
                @click="
                  goAgreementDetail(item, {
                    isEdit: true,
                    isRenew: true,
                    isAdd: true
                  })
                "
                >续约</van-button
              >
              <van-button
                v-if="
                  item.leaseStatus === AgreementStatus.RENEW_TO_BE_CONFIRMED
                "
                size="mini"
                type="primary"
                plain
                round
                @click="
                  goAgreementDetail(item, {
                    isRenew: true,
                    isEdit: true,
                    isAdd: false
                  })
                "
                >修改</van-button
              >
              <van-button
                v-if="item.leaseStatus === AgreementStatus.WAITING"
                size="mini"
                type="primary"
                plain
                round
                @click="
                  goAgreementDetail(item, { isEdit: true, isConfirm: true })
                "
                >确认</van-button
              >
              <van-button
                v-if="item.leaseStatus === AgreementStatus.SIGNED"
                size="mini"
                plain
                type="danger"
                round
                @click="rentRefundHandle(item)"
                >提前退租</van-button
              >
            </div>
          </div>
        </template>
      </van-card>
    </div>

    <van-empty
      v-if="(agreementList?.length || 0) <= 0"
      description="搜索不到"
    />
  </van-skeleton>
</template>
<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import type { AgreementItemInterface } from "@/api/search/types";
import { getMyAgreementList, saveOrUpdateAgreement } from "@/api/search";
import { showConfirmDialog, showToast } from "vant";
import {
  AgreementSourceMap,
  AgreementSource,
  AgreementStatus,
  AgreementStatusMap,
  getLabelByValue
} from "@/enums/constEnums";
import { PaymentStatus } from "@/enums/constEnums";

const router = useRouter();
// 租约列表
const agreementList = ref<AgreementItemInterface[]>();
// 获取租约列表
const getAgreementListHandle = async () => {
  const { data } = await getMyAgreementList();
  agreementList.value = data;
};
// 跳转到租约详情
const goAgreementDetail = (
  item: AgreementItemInterface,
  query: object = {}
) => {
  router.push({
    path: "/agreement",
    query: { id: item.id, ...query }
  });
};

const goPayRemainingRent = (item: AgreementItemInterface) => {
  router.push({
    path: "/agreement",
    query: { id: item.id, autoPay: true }
  });
};

const getPaymentHintText = (item: AgreementItemInterface) => {
  if (item.paymentStatus !== PaymentStatus.WAITING) {
    return "";
  }
  if (item.sourceType === AgreementSource.RENEW) {
    return "续约房租未支付，点击立即支付";
  }
  if (item.leaseStatus === AgreementStatus.SIGNED) {
    return "该房间尾款未支付，点击立即支付";
  }
  if (item.leaseStatus === AgreementStatus.WAITING) {
    return "押金尚未支付，点击立即支付";
  }
  return "当前仍有未支付金额，点击立即支付";
};
// 提前退租
const rentRefundHandle = (item: AgreementItemInterface) => {
  showConfirmDialog({
    title: "提前退租",
    message: "确定要提前退租吗？",
    cancelButtonText: "取消",
    confirmButtonText: "确定"
  })
    .then(async () => {
      await saveOrUpdateAgreement({
        id: item.id,
        status: AgreementStatus.TO_BE_CONFIRMED
      });
      //   操作成功
      showToast({
        type: "success",
        message: "操作成功"
      });
      //   修改当前租约状态
      item.leaseStatus = AgreementStatus.TO_BE_CONFIRMED;
    })
    .catch(() => {});
};
onMounted(async () => {
  await getAgreementListHandle();
});
</script>

<style scoped lang="less">
.my-agreement-page {
  min-height: 100vh;
  background: var(--gradient-bg-light);
  padding-bottom: var(--spacing-xl);
}

.footer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
  align-items: center;
}

.payment-hint {
  margin-top: 6px;
  padding: 6px 8px;
  border-radius: 10px;
  background: rgba(255, 250, 235, 1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #b26a00;
}

.payment-hint-text {
  flex: 1;
  font-size: 12px;
  line-height: 16px;
}

:global(.dark) {
  .my-agreement-page {
    background: var(--gradient-bg-dark);
  }
}

// 确认签约按钮样式优化
::v-deep .van-button--mini.van-button--primary.van-button--plain {
  font-size: 14px;
  color: #ffffff;
  min-width: 70px;
  font-weight: bold;
  border-width: 2px;
}
</style>
