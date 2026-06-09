<template>
  <div class="repair-list-container">
    <!-- 状态筛选标签页 -->
    <van-tabs v-model:active="activeTab" @change="onTabChange" sticky>
      <van-tab title="全部" name="">
        <template #title>
          <span>全部</span>
        </template>
      </van-tab>
      <van-tab
        v-for="status in RepairStatusMap"
        :key="status.value"
        :name="status.value"
      >
        <template #title>
          <span>{{ status.label }}</span>
        </template>
      </van-tab>
    </van-tabs>

    <!-- 报修列表 -->
    <van-pull-refresh v-model="repairStore.refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="repairStore.loading"
        :finished="repairStore.finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <div class="p-[10px]">
          <van-card
            class="rounded-xl shadow mb-[10px]"
            v-for="item in repairStore.repairList"
            :key="item.id"
            @click="goRepairDetail(item.id)"
          >
            <!-- 标题 -->
            <template #title>
              <h2 class="text-[15px] font-bold">{{ item.title }}</h2>
            </template>

            <!-- 状态标签 -->
            <template #tags>
              <van-tag
                :type="getStatusTagType(item.status)"
                class="mt-[10px]"
                size="medium"
              >
                {{ getLabelByValue(RepairStatusMap, item.status) }}
              </van-tag>
              <van-tag
                :type="getPriorityTagType(item.priority)"
                class="mt-[10px] ml-[5px]"
                size="medium"
              >
                {{ getLabelByValue(RepairPriorityMap, item.priority) }}
              </van-tag>
            </template>

            <!-- 预约时间和提交时间 -->
            <template #price>
              <div class="flex justify-between">
                <div class="text-[12px] text-gray-500">提交时间</div>
                <div class="text-[12px] text-gray-500">
                  {{ formatDate(item.createTime) }}
                </div>
              </div>
              <div
                v-if="item.appointmentTime"
                class="flex justify-between mt-[5px]"
              >
                <div class="text-[12px] text-gray-500">预约时间</div>
                <div class="text-[12px] text-gray-500">
                  {{ formatDate(item.appointmentTime) }}
                </div>
              </div>
            </template>

            <!-- 最新进度 -->
            <template #footer>
              <div v-if="item.latestProgress" class="text-[12px] text-gray-600">
                最新进度: {{ item.latestProgress }}
              </div>
              <div class="flex justify-between mt-[10px]">
                <van-button
                  size="small"
                  type="primary"
                  @click.stop="goRepairDetail(item.id)"
                >
                  查看详情
                </van-button>
                <van-button
                  v-if="item.status === RepairStatus.PENDING"
                  size="small"
                  type="danger"
                  @click.stop="showCancelConfirm(item.id)"
                >
                  撤销报修
                </van-button>
              </div>
            </template>
          </van-card>
        </div>

        <!-- 空状态 -->
        <van-empty
          v-if="
            !repairStore.loading &&
            (!repairStore.repairList || repairStore.repairList.length === 0)
          "
          description="暂无报修记录"
        />
      </van-list>
    </van-pull-refresh>

    <!-- 提交报修浮动按钮 -->
    <van-floating-bubble axis="xy" icon="plus" @click="goToSubmit" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { showToast, showConfirmDialog } from "vant";
import {
  RepairStatus,
  RepairStatusMap,
  RepairPriority,
  RepairPriorityMap,
  type RepairItem
} from "@/api/repair/types";
import { getLabelByValue } from "@/enums/constEnums";
import { useRepairStore } from "@/store/modules/repair";

const router = useRouter();
const repairStore = useRepairStore();

// 当前激活的标签页
const activeTab = ref<string | number>("");

// 获取报修列表
const fetchRepairList = async () => {
  try {
    await repairStore.getRepairListAction({
      status: activeTab.value
        ? (Number(activeTab.value) as RepairStatus)
        : undefined
    });
  } catch (error) {
    console.error("获取报修列表失败:", error);
  }
};

// 下拉刷新
const onRefresh = async () => {
  try {
    await repairStore.getRepairListAction({
      status: activeTab.value
        ? (Number(activeTab.value) as RepairStatus)
        : undefined,
      isRefresh: true
    });
  } catch (error) {
    console.error("刷新报修列表失败:", error);
  }
};

// 上拉加载更多
const onLoad = async () => {
  try {
    await repairStore.loadMoreAction();
  } catch (error) {
    console.error("加载更多失败:", error);
  }
};

// 标签页切换
const onTabChange = async () => {
  try {
    await repairStore.getRepairListAction({
      status: activeTab.value
        ? (Number(activeTab.value) as RepairStatus)
        : undefined,
      isRefresh: true
    });
  } catch (error) {
    console.error("获取报修列表失败:", error);
  }
};

// 页码切换
const onPageChange = async () => {
  try {
    await repairStore.loadMoreAction();
  } catch (error) {
    console.error("加载更多失败:", error);
  }
};

// 跳转到报修详情页
const goRepairDetail = (id: number) => {
  router.push({
    path: "/repair/detail",
    query: { id }
  });
};

// 跳转到提交报修页面
const goToSubmit = () => {
  router.push("/repair/submit");
};

// 显示撤销确认对话框
const showCancelConfirm = (id: number) => {
  showConfirmDialog({
    title: "确认撤销",
    message: "确定要撤销此报修吗？"
  })
    .then(async () => {
      try {
        await repairStore.cancelRepairAction(id);
        showToast("撤销成功");
        fetchRepairList();
      } catch (error) {
        console.error("撤销报修失败:", error);
      }
    })
    .catch(() => {
      // 用户取消操作
    });
};

// 获取状态标签类型
const getStatusTagType = (status: RepairStatus) => {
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
const getPriorityTagType = (priority: RepairPriority) => {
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
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")} ${String(
    date.getHours()
  ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

onMounted(() => {
  fetchRepairList();
});
</script>

<style scoped lang="less">
.repair-list-container {
  min-height: 100vh;
  background: var(--gradient-bg-light);

  .submit-repair-btn {
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    z-index: 100;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

:global(.dark) {
  .repair-list-container {
    background: var(--gradient-bg-dark);
  }
}
</style>
