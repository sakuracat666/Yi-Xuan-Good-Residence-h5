<template>
  <div class="favorites-page">
    <!-- 顶部导航栏 -->
    <NavBar title="我的收藏" />

    <!-- 搜索栏 -->
    <div class="search-section bg-white">
      <SearchBar :confirm-callback="handleSearch" :show-search-button="false" />
    </div>

    <!-- 收藏统计栏 -->
    <div class="management-section bg-white p-4 border-b border-gray-200">
      <div class="flex justify-between items-center">
        <span class="text-gray-600">共 {{ favoriteList.length }} 个收藏</span>
      </div>
    </div>

    <!-- 收藏列表 -->
    <div class="main-container">
      <PullDownRefreshContainer
        :request="getFavoriteListHandler"
        ref="pullDownRefreshContainerRef"
        class="min-h-[70vh]"
      >
        <template v-if="favoriteList?.length">
          <div
            v-for="item in favoriteList"
            :key="item.collectId"
            class="favorite-item"
          >
            <!-- 房间收藏卡片 -->
            <FavoriteRoomCard
              :key="item.collectId"
              :data="item"
              @remove="handleRemoveFavorite"
            />
          </div>
        </template>

        <!-- 空状态 -->
        <van-empty
          v-else-if="!loading"
          description="暂无收藏内容"
          image="search"
        >
          <van-button
            type="primary"
            size="small"
            @click="$router.push('/search')"
          >
            去看看房源
          </van-button>
        </van-empty>
      </PullDownRefreshContainer>
    </div>
  </div>
</template>

<script setup lang="ts" name="MyFavorites">
import { ref, onMounted } from "vue";
import { showToast, showConfirmDialog } from "vant";
import NavBar from "@/components/NavBar/index.vue";
import PullDownRefreshContainer from "@/components/PullDownRefreshContainer/PullDownRefreshContainer.vue";

// 忽略TypeScript错误，组件在模板中正确使用
type PullDownRefreshContainerType = typeof PullDownRefreshContainer;
// @ts-ignore
import FavoriteRoomCard from "./components/FavoriteRoomCard.vue";
import SearchBar from "@/components/SearchBar/SearchBar.vue";
import type { ReqPage } from "@/api/types";
import type { CollectItemVo } from "@/api/favorites/types";
import { FavoriteType } from "@/api/favorites/types";
import { useFavorites } from "@/composables/useFavorites";
import { removeFavorite } from "@/api/favorites";
import { useRoomFavorite } from "@/hooks/useRoomFavorite";

// 使用收藏功能组合式函数
const {
  loading,
  favoriteList,
  statistics,
  loadStatistics,
  loadFavoriteList,
  loadCollectItemList
} = useFavorites();

// 使用收藏状态管理hook
const { favoriteStatusCache, clearFavoriteCache } = useRoomFavorite();

// 响应式数据
const searchParams = ref<any>({});

const pullDownRefreshContainerRef =
  ref<InstanceType<typeof PullDownRefreshContainer>>();

/**
 * @description 分页获取收藏列表
 * @param pageInfo 分页信息
 */
async function getFavoriteListHandler(pageInfo: ReqPage) {
  try {
    const params = {
      current: pageInfo.current,
      size: pageInfo.size,
      ...searchParams.value
    };
    const result = await loadCollectItemList(params);
    pullDownRefreshContainerRef.value?.setFinished(!result.hasMore);
  } catch (error) {
    // 错误已在composable中处理
  }
}

/**
 * @description 处理搜索（点击查找按钮时触发）
 * @param params 搜索参数
 */
function handleSearch(params: any) {
  console.log("收藏界面搜索参数:", params);

  // 收集参数，去除空值
  let targetObj = {};
  for (let key in params) {
    if ((params as any)[key] !== "") {
      (targetObj as any)[key] = (params as any)[key];
    }
  }

  searchParams.value = targetObj;
  pullDownRefreshContainerRef.value?.onRefresh();
}

/**
 * @description 处理单个收藏删除
 * @param roomId 房间ID
 */
async function handleRemoveFavorite(roomId: number) {
  try {
    await showConfirmDialog({
      title: "确认删除",
      message: "确定要取消这个收藏吗？"
    });

    await removeFavorite(roomId);
    showToast("取消收藏成功");

    // 从本地列表中移除该项（根据roomId查找）
    const index = favoriteList.value.findIndex(item => item.roomId === roomId);
    if (index > -1) {
      favoriteList.value.splice(index, 1);
    }

    // 更新收藏状态缓存
    favoriteStatusCache[roomId] = false;

    // 刷新统计信息
    await loadStatistics();
  } catch (error) {
    if (error !== "cancel") {
      console.error("取消收藏失败:", error);
      showToast("取消收藏失败");
    }
  }
}

// 页面加载时获取统计信息
onMounted(() => {
  loadStatistics();
});
</script>

<style lang="less" scoped>
.favorites-page {
  background: var(--gradient-bg-light);
  min-height: 100vh;
  transition: all var(--transition-normal);

  /* 深色模式下的收藏页面 */
  :root.dark & {
    background: var(--gradient-bg-dark);
    color: var(--color-text-primary);
  }
}

.search-section {
  border-bottom: 1px solid var(--color-border-secondary);

  /* 深色模式下的搜索区域 */
  :root.dark & {
    background-color: var(--color-bg-elevated);
    border-bottom: 1px solid var(--color-border-focus);
  }
}

.management-section {
  border-bottom: 1px solid var(--color-border-secondary);

  /* 深色模式下的管理区域 */
  :root.dark & {
    background-color: var(--color-bg-elevated);
    border-bottom: 1px solid var(--color-border-focus);
    color: var(--color-text-secondary);

    .text-gray-600 {
      color: var(--color-text-secondary) !important;
    }
  }
}

.favorite-item {
  margin-bottom: 12px;

  /* 深色模式下的收藏项 */
  :root.dark & {
    :deep(.van-card) {
      background-color: #2a2a2a;
      border: 1px solid rgba(191, 155, 48, 0.2);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      transition: all 0.3s ease;

      &:hover {
        border-color: rgba(191, 155, 48, 0.4);
        box-shadow: 0 4px 12px rgba(191, 155, 48, 0.2);
        transform: translateY(-2px);
      }
    }

    :deep(.van-card__header) {
      color: #f5f5f5;
    }

    :deep(.van-card__title) {
      color: #d4a017;
    }

    :deep(.van-card__desc) {
      color: #cccccc;
    }

    :deep(.van-tag) {
      background-color: rgba(191, 155, 48, 0.2);
      color: #d4a017;
      border: 1px solid rgba(191, 155, 48, 0.3);
    }

    :deep(.van-button) {
      &--primary {
        background-color: #bf9b30;
        border-color: #bf9b30;

        &:active {
          background-color: #8d7b33;
        }
      }

      &--default {
        background-color: transparent;
        color: #bf9b30;
        border: 1px solid rgba(191, 155, 48, 0.5);

        &:active {
          background-color: rgba(191, 155, 48, 0.1);
        }
      }
    }
  }
}

.main-container {
  padding: 12px;

  /* 深色模式下的主容器 */
  :root.dark & {
    background-color: transparent;

    /* 空状态样式 */
    :deep(.van-empty) {
      .van-empty__description {
        color: #cccccc;
      }

      .van-empty__image {
        opacity: 0.6;
      }
    }

    :deep(.van-button--primary) {
      background: linear-gradient(135deg, #bf9b30 0%, #d4a017 100%);
      border: none;
      box-shadow: 0 4px 12px rgba(191, 155, 48, 0.3);

      &:active {
        background: linear-gradient(135deg, #8d7b33 0%, #bf9b30 100%);
        transform: scale(0.98);
      }
    }
  }
}

/* 收藏卡片特殊样式增强 */
:root.dark .favorite-item {
  :deep(.card-footer) {
    background-color: rgba(42, 42, 42, 0.8);
    border-top: 1px solid rgba(191, 155, 48, 0.1);
    padding: 12px 16px;
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
}
</style>
