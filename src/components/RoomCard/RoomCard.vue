<template>
  <div class="room-card" @click="goRoomDetail">
    <!-- 图片容器 -->
    <div class="room-image-container">
      <van-image
        class="room-image"
        :src="data.graphVoList?.[0]?.url || ''"
        fit="cover"
        radius="var(--border-radius-lg)"
      >
        <template v-slot:error>
          <div class="image-error">
            <van-icon name="photo-fail" size="24" color="#c8c9cc" />
            <span>暂无图片</span>
          </div>
        </template>
        <template v-slot:loading>
          <div class="image-loading">
            <van-loading
              type="spinner"
              size="20"
              color="var(--van-primary-color)"
            />
          </div>
        </template>
      </van-image>

      <!-- 收藏按钮 -->
      <div
        class="favorite-btn"
        :class="{ favorited: props.isCollected }"
        @click.stop="handleToggleFavorite"
      >
        <van-icon
          :name="props.isCollected ? 'star' : 'star-o'"
          :color="props.isCollected ? '#fff' : '#fff'"
          size="18"
          class="favorite-icon"
        />
        <!-- 调试信息 -->
        <div
          v-if="false"
          style="
            position: absolute;
            top: -20px;
            left: 0;
            font-size: 10px;
            background: red;
            color: white;
            padding: 2px;
            z-index: 999;
          "
        >
          {{ props.isCollected ? "已收藏" : "未收藏" }} ({{ props.data.id }})
        </div>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="room-content">
      <!-- 标题区域 -->
      <div class="room-title">
        <slot name="title">
          <h3 class="title-text">
            {{ roomTitle }}
          </h3>
        </slot>
      </div>

      <!-- 位置信息 -->
      <div class="room-location">
        <slot name="desc">
          <van-icon
            name="location-o"
            size="12"
            color="var(--color-text-light)"
          />
          <span class="location-text">
            {{ locationText }}
          </span>
        </slot>
      </div>

      <!-- 标签区域 -->
      <div class="room-tags" v-if="displayTags.length">
        <slot name="tags">
          <van-tag
            v-for="item in displayTags"
            :key="item.id"
            type="primary"
            plain
            class="tag-item"
          >
            {{ item.name }}
          </van-tag>
          <span v-if="remainingTagsCount > 0" class="more-tags">
            +{{ remainingTagsCount }}
          </span>
        </slot>
      </div>

      <!-- 价格区域 -->
      <div class="room-price">
        <slot name="price">
          <div class="price-container">
            <span class="price-symbol">￥</span>
            <span class="price-amount">{{ data.rent }}</span>
            <span class="price-unit">/月</span>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RoomInterface } from "@/api/search/types";
import type { PropType } from "vue";
import { ref, defineEmits, computed } from "vue";
import { useRouter } from "vue-router";
import { useRoomFavorite } from "@/hooks/useRoomFavorite";
//实际上只需要这些属性
// export interface RoomCardDataProps
//   extends Pick<
//     RoomInterface,
//     "id" | "roomNumber" | "rent" | "graphVoList" | "labelInfoList"
//   > {
//   apartmentInfo: Pick<
//     RoomInterface["apartmentInfo"],
//     "name" | "provinceName" | "cityName" | "districtName"
//   >;
// }
const router = useRouter();
const { toggleFavorite } = useRoomFavorite();

/**
 * 组件属性定义
 * 使用readonly优化性能
 */
const props = defineProps({
  // 房间的信息数据
  data: {
    type: Object as PropType<RoomInterface>,
    default: () => ({}),
    readOnly: true
  },
  // 收藏状态
  isCollected: {
    type: Boolean,
    default: false
  }
});

/**
 * 计算属性：房间标题
 * 避免模板中的重复计算
 */
const roomTitle = computed(() => {
  return `${props.data.apartmentInfo?.name || ""} ${props.data.roomNumber}房间`;
});

/**
 * 计算属性：位置信息
 * 避免模板中的重复计算
 */
const locationText = computed(() => {
  const { apartmentInfo } = props.data;
  return `${apartmentInfo?.provinceName || ""} ${
    apartmentInfo?.cityName || ""
  } ${apartmentInfo?.districtName || ""}`;
});

/**
 * 计算属性：显示的标签列表
 * 限制显示数量，提升性能
 */
const displayTags = computed(() => {
  return props.data?.labelInfoList?.slice(0, 3) || [];
});

/**
 * 计算属性：剩余标签数量
 */
const remainingTagsCount = computed(() => {
  const total = props.data?.labelInfoList?.length || 0;
  return total > 3 ? total - 3 : 0;
});

// 定义事件
const emit = defineEmits<{
  "toggle-favorite": [roomId: number, isCollected: boolean];
}>();

/**
 * 跳转房间详情页
 * 将当前房源 `id` 作为查询参数传入路由
 */
const goRoomDetail = () => {
  router.push({ path: "/roomDetail", query: { id: props.data.id } });
};

/**
 * 切换收藏状态
 * 成功后通过组件事件向外部同步最新收藏状态
 */
const handleToggleFavorite = async () => {
  try {
    const roomId = Number(props.data.id);
    const newState = await toggleFavorite(roomId);
    // 直接更新组件内部的收藏状态，确保UI立即响应
    emit("toggle-favorite", roomId, newState);
  } catch (error) {
    console.error("切换收藏失败:", error);
  }
};
</script>

<style lang="less" scoped>
.room-card {
  /* 玻璃效果卡片 */
  background: var(--color-bg-elevated);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  margin: var(--spacing-sm);
  overflow: hidden;
  transition: all var(--transition-normal);
  cursor: pointer;
  border: 1px solid rgba(191, 155, 48, 0.1);
  position: relative;

  /* 性能优化 */
  will-change: transform, box-shadow;

  /* 玻璃高光效果 */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.5) 50%,
      transparent 100%
    );
    pointer-events: none;
  }

  &:hover {
    box-shadow: var(--shadow-lg);
    transform: translateY(-4px);
    border-color: rgba(191, 155, 48, 0.3);
  }

  &:active {
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }
}

.room-image-container {
  position: relative;
  width: 100%;
  height: 140px;
  overflow: hidden;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;

  .room-image {
    width: 100%;
    height: 100%;

    :deep(.van-image__img) {
      transition: transform var(--transition-slow);
      object-fit: cover;
    }
  }

  &:hover {
    .room-image :deep(.van-image__img) {
      transform: scale(1.08);
    }
  }

  .image-error,
  .image-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    background: var(--color-block-background);
    color: var(--color-text-light);
    font-size: 12px;
    gap: var(--spacing-xs);
  }

  .favorite-btn {
    position: absolute;
    top: var(--spacing-md);
    right: var(--spacing-md);
    width: 32px;
    height: 32px;
    background: rgba(0, 0, 0, 0.4);
    border-radius: var(--radius-full);
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: all var(--transition-normal);
    z-index: 10;
    border: 1px solid rgba(255, 255, 255, 0.2);

    /* 已收藏状态的金色高亮样式 */
    &.favorited {
      background: var(--gradient-primary);
      box-shadow: var(--shadow-primary);
      border: 1px solid rgba(255, 255, 255, 0.3);
      animation: pulse-favorite 0.6s ease-out;

      &:hover {
        box-shadow: var(--shadow-primary-lg);
        transform: scale(1.15);
      }

      .favorite-icon {
        color: #fff !important;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
      }
    }

    &:hover {
      background: rgba(0, 0, 0, 0.6);
      transform: scale(1.1);
      border-color: rgba(255, 255, 255, 0.3);
    }

    &:active {
      transform: scale(0.95);
    }

    .favorite-icon {
      transition: all var(--transition-fast);
      filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
    }
  }

  @keyframes pulse-favorite {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.2);
    }
    100% {
      transform: scale(1);
    }
  }
}

.room-content {
  padding: var(--spacing-md);

  .room-title {
    margin-bottom: var(--spacing-sm);

  .title-text {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
    margin: 0;
    line-height: var(--line-height-normal);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  }

  .room-location {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-sm);

  .location-text {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
    line-height: var(--line-height-normal);
  }
  }

  .room-tags {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-md);
    flex-wrap: wrap;

  .tag-item {
    font-size: var(--font-size-xs);
    padding: 3px 8px;
    border-radius: var(--radius-sm);
    background: var(--van-tag-primary-background);
    color: var(--primary-600);
    border: 1px solid var(--van-border-color);
    transition: all var(--transition-fast);
    font-weight: var(--font-weight-medium);

    &:hover {
      background: var(--van-tag-primary-background);
      border-color: var(--van-border-color);
      transform: translateY(-1px);
    }
  }

    .more-tags {
      font-size: var(--font-size-xs);
      color: var(--color-text-tertiary);
      background: var(--color-bg-tertiary);
      padding: 3px 8px;
      border-radius: var(--radius-sm);
      font-weight: var(--font-weight-medium);
    }
  }

  .room-price {
    display: flex;
    justify-content: flex-end;
    align-items: baseline;
    padding-top: var(--spacing-xs);
    border-top: 1px solid rgba(191, 155, 48, 0.1);

    .price-container {
      display: flex;
      align-items: baseline;
      gap: 2px;

      .price-symbol {
        font-size: var(--font-size-sm);
        color: var(--color-error);
        font-weight: var(--font-weight-semibold);
      }

      .price-amount {
        font-size: var(--font-size-3xl);
        color: var(--color-error);
        font-weight: var(--font-weight-bold);
        line-height: 1;
      }

      .price-unit {
        font-size: var(--font-size-sm);
        color: var(--color-text-secondary);
        font-weight: var(--font-weight-regular);
      }
    }
  }
}

/* 深色模式适配 */
:global(.dark) {
  .room-card {
    background: var(--color-bg-primary);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    box-shadow: var(--shadow-sm);
    border-color: rgba(191, 155, 48, 0.2);

    &::before {
      background: transparent;
    }

    &:hover {
      border-color: rgba(191, 155, 48, 0.4);
      box-shadow: var(--shadow-md);
    }
  }

  .favorite-btn {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.2);

    &:hover {
      background: rgba(255, 255, 255, 0.25);
      border-color: rgba(255, 255, 255, 0.3);
    }

    /* 深色模式下的已收藏状态样式 */
    &.favorited {
      background: var(--gradient-primary);
      box-shadow: var(--shadow-primary);
      border-color: rgba(255, 255, 255, 0.3);

      &:hover {
        box-shadow: var(--shadow-primary-lg);
      }

      .favorite-icon {
        color: #fff !important;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5));
      }
    }
  }

  .room-content {
    color: #fff;

    .tag-item {
      background: rgba(191, 155, 48, 0.15);
      border-color: rgba(191, 155, 48, 0.4);
      color: var(--primary-400);

      &:hover {
        background: rgba(191, 155, 48, 0.2);
        border-color: rgba(191, 155, 48, 0.6);
      }
    }

    .room-price {
      border-top-color: rgba(191, 155, 48, 0.15);
    }

    .room-title {
      .title-text {
        color: #fff;
      }
    }
  }

  /* 暗色下降低图片亮度以提升文字对比 */
  .room-image-container .room-image::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(0,0,0,.25) 0%, rgba(0,0,0,.35) 100%);
    pointer-events: none;
  }
}
</style>
