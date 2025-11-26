<template>
  <div class="repair-detail-container">
    <van-skeleton :row="10" :loading="loading">
      <!-- 基本信息 -->
      <van-cell-group inset class="mb-[10px]">
        <van-cell title="报修标题" :value="repairDetail?.title" />
        <van-cell title="报修状态">
          <template #value>
            <van-tag
              :type="getStatusTagType(repairDetail?.status)"
              size="medium"
            >
              {{ getLabelByValue(RepairStatusMap, repairDetail?.status) }}
            </van-tag>
          </template>
        </van-cell>
        <van-cell title="优先级">
          <template #value>
            <van-tag
              :type="getPriorityTagType(repairDetail?.priority)"
              size="medium"
            >
              {{ getLabelByValue(RepairPriorityMap, repairDetail?.priority) }}
            </van-tag>
          </template>
        </van-cell>
        <van-cell
          v-if="repairDetail?.appointmentTime"
          title="预约时间"
          :value="formatDate(repairDetail.appointmentTime)"
        />
        <van-cell
          v-if="repairDetail?.contactPhone"
          title="联系电话"
          :value="repairDetail.contactPhone"
        />
        <van-cell
          v-if="repairDetail?.finishTime"
          title="完成时间"
          :value="formatDate(repairDetail.finishTime)"
        />
        <van-cell
          title="提交时间"
          :value="formatDate(repairDetail?.createTime)"
        />
      </van-cell-group>

      <!-- 报修描述 -->
      <van-cell-group inset class="mb-[10px]">
        <van-cell title="报修描述" />
        <van-cell>
          <template #default>
            <div class="text-gray-700 p-[10px]">
              {{ repairDetail?.description }}
            </div>
          </template>
        </van-cell>
      </van-cell-group>

      <!-- 附件 -->
      <van-cell-group
        v-if="repairDetail?.attachments.length"
        inset
        class="mb-[10px]"
      >
        <van-cell title="附件" />
        <van-grid :column-num="3" :border="false" class="p-[10px]">
          <van-grid-item
            v-for="(attachment, index) in repairDetail?.attachments"
            :key="index"
            @click="previewImage(attachment.url, index)"
          >
            <van-image
              :src="attachment.url"
              fit="cover"
              class="w-full h-[80px] rounded"
            >
              <template v-slot:error>加载失败</template>
            </van-image>
          </van-grid-item>
        </van-grid>
      </van-cell-group>

      <!-- 进度时间线 -->
      <van-cell-group inset class="mb-[10px]">
        <van-cell title="处理进度" />
        <van-steps
          direction="vertical"
          :active="repairDetail?.progresses.length"
        >
          <van-step
            v-for="(progress, index) in repairDetail?.progresses"
            :key="index"
            :title="progress.content"
            :description="formatDate(progress.createTime)"
          >
            <template #icon>
              <van-tag :type="getStatusTagType(progress.status)" size="medium">
                {{ getLabelByValue(RepairStatusMap, progress.status) }}
              </van-tag>
            </template>
            <template #description>
              <div class="flex items-center">
                <span class="mr-[10px]">{{
                  formatDate(progress.createTime)
                }}</span>
                <span class="text-gray-500">{{ progress.operatorRole }}</span>
              </div>
            </template>
          </van-step>
        </van-steps>
      </van-cell-group>

      <!-- 操作按钮 -->
      <div class="p-[16px]">
        <van-button
          v-if="repairDetail?.status === RepairStatus.PENDING"
          type="danger"
          block
          @click="showCancelConfirm"
        >
          撤销报修
        </van-button>
      </div>
    </van-skeleton>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { showImagePreview, showConfirmDialog, showToast } from "vant";
import { getRepairDetail, cancelRepair } from "@/api/repair";
import {
  RepairStatus,
  RepairStatusMap,
  RepairPriority,
  RepairPriorityMap,
  type RepairDetail
} from "@/api/repair/types";
import { getLabelByValue } from "@/enums/constEnums";
import { useRepairStore } from "@/store/modules/repair";

const router = useRouter();
const route = useRoute();
const repairStore = useRepairStore();

// 报修详情
const repairDetail = ref<RepairDetail>();
// 加载状态
const loading = ref(true);
const id = ref<string | number>("");

// 获取报修详情
const fetchRepairDetail = async () => {
  loading.value = true;
  try {
    const repairId = route.query.id as string;
    id.value = repairId;

    // 先从状态管理中查找
    if (
      repairStore.currentRepair &&
      repairStore.currentRepair.id === Number(repairId)
    ) {
      repairDetail.value = repairStore.currentRepair;
      loading.value = false;
      return;
    }

    // 如果缓存中没有，则从API获取
    await repairStore.getRepairDetailAction(repairId);
    repairDetail.value = repairStore.currentRepair;
  } catch (error) {
    console.error("获取报修详情失败:", error);
    showToast("获取详情失败");
    onClickLeft();
  } finally {
    loading.value = false;
  }
};

// 返回上一页
const onClickLeft = () => {
  router.back();
};

// 预览图片
const previewImage = (url: string, index: number) => {
  if (!repairDetail.value?.attachments.length) return;

  const urls = repairDetail.value.attachments
    .filter(attachment => attachment.type === "image")
    .map(attachment => attachment.url);

  showImagePreview({
    images: urls,
    startPosition: index
  });
};

// 显示撤销确认对话框
const showCancelConfirm = () => {
  if (!repairDetail.value) return;

  showConfirmDialog({
    title: "确认撤销",
    message: "确定要撤销此报修吗？"
  })
    .then(() => {
      repairStore
        .cancelRepairAction(repairDetail.value!.id)
        .then(() => {
          showToast("撤销成功");
          // 返回列表页
          router.replace("/repair/list");
        })
        .catch(error => {
          console.error("撤销报修失败:", error);
          showToast("撤销失败");
        });
    })
    .catch(() => {
      // 用户取消操作
    });
};

// 获取状态标签类型
const getStatusTagType = (status?: RepairStatus) => {
  if (!status) return "default";

  switch (status) {
    case RepairStatus.PENDING:
      return "warning";
    case RepairStatus.IN_PROGRESS:
      return "primary";
    case RepairStatus.COMPLETED:
      return "success";
    case RepairStatus.CANCELED:
      return "danger";
    default:
      return "default";
  }
};

// 获取优先级标签类型
const getPriorityTagType = (priority?: RepairPriority) => {
  if (!priority) return "default";

  switch (priority) {
    case RepairPriority.HIGH:
      return "danger";
    case RepairPriority.MEDIUM:
      return "warning";
    case RepairPriority.LOW:
      return "success";
    default:
      return "default";
  }
};

// 格式化日期
const formatDate = (dateString?: string) => {
  if (!dateString) return "";

  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")} ${String(
    date.getHours()
  ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

onMounted(() => {
  fetchRepairDetail();
});
</script>

<style scoped lang="less">
.repair-detail-container {
  min-height: 100vh;
  background: var(--gradient-bg-light);
}

:global(.dark) {
  .repair-detail-container {
    background: var(--gradient-bg-dark);
  }
}
</style>