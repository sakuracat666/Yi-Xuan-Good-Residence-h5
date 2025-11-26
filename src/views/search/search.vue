<template>
  <div class="search-page">
    <div class="search-header">
      <SearchBar :confirm-callback="confirmCallback"></SearchBar>
    </div>

    <!-- 调试面板 -->
    <div
      v-if="false"
      style="
        position: fixed;
        top: 60px;
        right: 10px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 10px;
        font-size: 12px;
        z-index: 9999;
        max-width: 300px;
        border-radius: 5px;
      "
    >
      <div>房间数量: {{ roomList.length }}</div>
      <div>收藏状态: {{ JSON.stringify(favoriteStatus) }}</div>
    </div>

    <div class="search-content main-container">
      <PullDownRefreshContainer
        :request="getRoomListHandler"
        ref="pullDownRefreshContainerRef"
        class="search-refresh"
      >
        <template v-if="roomList?.length">
          <RoomCard
            v-for="item in roomList"
            :key="`${item.id}-${favoriteStatus[Number(item.id)]}`"
            :data="item"
            :is-collected="getRoomFavoriteStatus(Number(item.id))"
            @toggle-favorite="handleToggleFavorite"
          ></RoomCard>
        </template>
      </PullDownRefreshContainer>
    </div>
  </div>
</template>

<script setup lang="ts" name="Search">
import SearchBar from "@/components/SearchBar/SearchBar.vue";
import type { RoomInterface, RoomListQueryInterface } from "@/api/search/types";
import {
  ref,
  reactive,
  watch,
  nextTick,
  onMounted,
  computed,
  watchEffect
} from "vue";
import { getRoomList } from "@/api/search";
import PullDownRefreshContainer from "@/components/PullDownRefreshContainer/PullDownRefreshContainer.vue";
import type { ReqPage } from "@/api/types";
import RoomCard from "@/components/RoomCard/RoomCard.vue";
import { useRoomFavorite } from "@/hooks/useRoomFavorite";
import { useFavoriteSync } from "@/composables/useFavoriteSync";
import { useRoute } from "vue-router";

// 使用收藏功能hook
const {
  favoriteStatusCache,
  batchCheckFavoriteStatus,
  getFavoriteStatus,
  clearFavoriteCache
} = useRoomFavorite();

// 使用收藏同步功能
const {
  loading: syncLoading,
  fetchAllFavoriteRoomIds,
  batchCheckRoomFavoriteStatus,
  addToFavoriteCache,
  removeFromFavoriteCache,
  clearFavoriteCache: clearSyncCache
} = useFavoriteSync();

const route = useRoute();

// 搜索参数
const searchParams = ref<Partial<RoomListQueryInterface>>({});
const pullDownRefreshContainerRef =
  ref<InstanceType<typeof PullDownRefreshContainer>>();
// 房间列表
const roomList = ref<RoomInterface[]>([]);
// 收藏状态管理（使用hook中的缓存）
const favoriteStatus = favoriteStatusCache;

/**
 * @description 计算属性：获取房间收藏状态
 * @param roomId 房间ID
 * @returns boolean 收藏状态
 */
const getRoomFavoriteStatus = computed(() => {
  return (roomId: number) => {
    const status = favoriteStatus[roomId] || false;
    console.log(`🔍 获取房间 ${roomId} 收藏状态: ${status}`);
    return status;
  };
});

/**
 * @description 点击查找，搜索条件
 * @param params 搜索参数
 */
function confirmCallback(params: RoomListQueryInterface) {
  // 收集参数，调用接口
  let targetObi = {};
  // 去除空值
  for (let key in params) {
    if ((params as any)[key] !== "") {
      (targetObi as any)[key] = (params as any)[key];
    }
  }
  searchParams.value = targetObi;
  pullDownRefreshContainerRef.value?.onRefresh();
}

/**
 * @description 分页获取房间的信息
 * @param pageInfo 分页信息
 */
async function getRoomListHandler(pageInfo: ReqPage) {
  try {
    // 调用接口，确保分页参数正确传递
    const { data } = await getRoomList({
      ...searchParams.value,
      current: pageInfo.current,
      size: pageInfo.size
    });
    console.log("pageInfo.current", pageInfo.current);

    if (pageInfo.current === 1) {
      roomList.value = data.records;
    } else {
      roomList.value = [...roomList.value, ...data.records];
    }

    pullDownRefreshContainerRef.value?.setFinished(
      roomList.value.length >= data.total
    );

    // 批量检查收藏状态
    await loadFavoriteStatus();

    // 添加强制更新机制，确保UI正确显示收藏状态
    await nextTick();
    console.log(
      "_rooms after update:",
      roomList.value.map(r => ({
        id: r.id,
        favorite: favoriteStatus[Number(r.id)]
      }))
    );
  } catch (error) {
    console.error("获取房间列表失败:", error);

    // 如果是未登录错误，使用模拟数据进行测试
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 305
    ) {
      console.log("🧪 使用模拟数据进行收藏功能测试");

      // 创建模拟房间数据
      const mockRooms = [
        {
          id: 1,
          roomNumber: "101",
          rent: 1500,
          apartmentInfo: {
            name: "测试公寓A",
            provinceName: "北京市",
            cityName: "朝阳区",
            districtName: "三里屯"
          },
          graphVoList: [{ id: 1, url: "https://via.placeholder.com/300x200" }],
          labelInfoList: [
            { id: 1, name: "精装修" },
            { id: 2, name: "近地铁" }
          ]
        },
        {
          id: 2,
          roomNumber: "102",
          rent: 1800,
          apartmentInfo: {
            name: "测试公寓B",
            provinceName: "北京市",
            cityName: "海淀区",
            districtName: "中关村"
          },
          graphVoList: [{ id: 2, url: "https://via.placeholder.com/300x200" }],
          labelInfoList: [
            { id: 3, name: "拎包入住" },
            { id: 4, name: "WiFi" }
          ]
        }
      ];

      roomList.value = mockRooms;
      pullDownRefreshContainerRef.value?.setFinished(true);

      // 模拟一些收藏状态
      favoriteStatus[1] = true; // 房间1已收藏
      favoriteStatus[2] = false; // 房间2未收藏

      console.log("🧪 模拟数据设置完成，收藏状态:", { ...favoriteStatus });
    }
  }
}

/**
 * @description 加载收藏状态
 * 优先使用收藏同步功能获取最新的收藏状态，确保界面刷新后状态正确
 */
async function loadFavoriteStatus() {
  if (roomList.value.length === 0) return;

  try {
    const roomIds = roomList.value.map(room => Number(room.id));
    console.log("🔍 开始加载收藏状态，房间IDs:", roomIds);
    console.log("🔍 当前favoriteStatus状态:", { ...favoriteStatus });

    // 第一步：获取所有已收藏房间的ID列表（从收藏列表API）
    console.log("📋 正在获取完整收藏列表...");
    await fetchAllFavoriteRoomIds();

    // 第二步：基于收藏列表检查当前房间的收藏状态
    const syncStatusMap = batchCheckRoomFavoriteStatus(roomIds);
    console.log("📋 基于收藏列表的状态映射:", syncStatusMap);

    // 第三步：更新到favoriteStatus缓存
    Object.entries(syncStatusMap).forEach(([roomId, isCollected]) => {
      const id = Number(roomId);
      console.log(`🔄 更新房间 ${id} 收藏状态: ${isCollected}`);
      favoriteStatus[id] = Boolean(isCollected);
    });

    console.log("🔍 更新后favoriteStatus状态:", { ...favoriteStatus });

    // 强制触发响应式更新
    await nextTick();
  } catch (error) {
    console.error("❌ 收藏同步失败，尝试使用批量检查API:", error);

    // 降级方案：使用原有的批量检查API
    try {
      const roomIds = roomList.value.map(room => Number(room.id));
      const statusMap = await batchCheckFavoriteStatus(roomIds);
      console.log("✅ 批量检查API收藏状态加载完成:", statusMap);

      // 确保状态正确更新到favoriteStatus
      Object.entries(statusMap).forEach(([roomId, isCollected]) => {
        const id = Number(roomId);
        console.log(`🔄 更新房间 ${id} 收藏状态: ${isCollected}`);
        favoriteStatus[id] = Boolean(isCollected);
      });

      console.log("🔍 降级方案更新后favoriteStatus状态:", {
        ...favoriteStatus
      });
      await nextTick();
    } catch (fallbackError) {
      console.error("❌ 降级方案也失败，设置默认状态:", fallbackError);
      // 设置默认状态
      roomList.value.forEach(room => {
        const id = Number(room.id);
        if (!(id in favoriteStatus)) {
          console.log(`🔄 设置房间 ${id} 默认收藏状态: false`);
          favoriteStatus[id] = false;
        }
      });
    }
  }
}

/**
 * @description 处理收藏切换
 * @param roomId 房间ID
 * @param isCollected 是否已收藏
 */
function handleToggleFavorite(roomId: number, isCollected: boolean) {
  // 更新收藏状态缓存，确保UI能正确反映变化
  favoriteStatus[roomId] = isCollected;

  // 同步更新收藏同步缓存
  if (isCollected) {
    addToFavoriteCache(roomId);
  } else {
    removeFromFavoriteCache(roomId);
  }

  console.log(`🔄 房间 ${roomId} 收藏状态已更新为: ${isCollected}`);
}

// 监听房间列表变化，自动加载收藏状态
watch(
  () => roomList.value,
  async newRoomList => {
    if (newRoomList.length > 0) {
      await nextTick();
      await loadFavoriteStatus();
    }
  },
  { deep: true }
);

// 监听路由变化，确保每次进入页面都刷新收藏状态
watch(
  () => route.fullPath,
  async () => {
    console.log("监听页面路由变化，刷新收藏状态");
    // 清除所有收藏缓存
    clearFavoriteCache();
    clearSyncCache();
    if (roomList.value.length > 0) {
      await loadFavoriteStatus();
    }
  }
);

/**
 * @description 页面初始化
 */
onMounted(async () => {
  console.log("搜索页面已挂载，初始化收藏状态");
  // 清除所有收藏状态缓存，确保获取最新状态
  clearFavoriteCache();
  clearSyncCache();
  // 如果已有房间列表，立即加载收藏状态
  if (roomList.value.length > 0) {
    await loadFavoriteStatus();
  }
});
</script>

<style scoped lang="less">
.search-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--gradient-bg-light);
  padding-bottom: var(--spacing-xl);
}

.search-header {
  position: sticky;
  top: 0;
  z-index: 2000;
  background: var(--gradient-bg-light);
  padding: var(--spacing-sm) 0;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--color-border-secondary);
  box-shadow: var(--shadow-sm);
}

.search-content {
  flex: 1;
  width: 100%;
  padding-top: var(--spacing-sm);
}

.search-refresh {
  padding-bottom: var(--spacing-xl);

  :deep(.van-pull-refresh) {
    background: var(--color-bg-secondary);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-md);
  }

  :deep(.van-empty) {
    color: var(--color-text-secondary);
  }
}

/* 找房页内对房源卡片做紧凑化处理（仅影响本页面的 RoomCard） */
.search-refresh {
  /* 整体改为左图右文的横向布局 */
  :deep(.room-card) {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    margin: var(--spacing-xs) var(--spacing-xs) 0;
  }

  /* 图片区域固定在左侧，占比较小的宽度 */
  :deep(.room-image-container) {
    width: 38%;
    height: 90px;
    border-radius: var(--radius-lg) 0 0 var(--radius-lg);
    overflow: hidden;
  }

  :deep(.room-image) {
    height: 100%;
  }

  :deep(.room-image .van-image__img) {
    height: 100%;
    object-fit: cover;
  }

  /* 收藏按钮位置微调，避免挡住文字 */
  :deep(.favorite-btn) {
    top: var(--spacing-sm);
    right: var(--spacing-sm);
  }

  /* 文本内容区域放在右侧，垂直排布标题/位置/标签/价格 */
  :deep(.room-content) {
    flex: 1;
    padding: var(--spacing-sm) var(--spacing-sm);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  /* 标题字号略微缩小，保持两行可读 */
  :deep(.room-title .title-text) {
    font-size: var(--font-size-sm);
  }

  /* 位置信息和标签区域更紧凑 */
  :deep(.room-location) {
    margin-bottom: var(--spacing-xs);
  }

  :deep(.room-tags) {
    margin-bottom: var(--spacing-xs);
  }

  /* 价格区域靠下且略微缩小字号 */
  :deep(.room-price) {
    justify-content: flex-end;
    margin-top: var(--spacing-xs);
  }

  :deep(.room-price .price-amount) {
    font-size: var(--font-size-2xl);
  }
}

:global(.dark) {
  .search-page {
    background: var(--dark-300);
  }

  .search-header {
    background: rgba(10, 10, 10, 0.96);
    box-shadow: var(--shadow-md);
    border-bottom: 1px solid var(--color-border-focus);
  }

  .search-refresh {
    :deep(.van-pull-refresh) {
      background: rgba(26, 26, 26, 0.92);
      border: 1px solid rgba(191, 155, 48, 0.12);
      box-shadow: var(--shadow-lg);
    }
  }
}

@media (max-width: 640px) {
  .search-page {
    padding-bottom: var(--spacing-lg);
  }

  .search-refresh :deep(.van-pull-refresh) {
    border-radius: var(--radius-lg);
  }
}
</style>
