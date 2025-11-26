<template>
  <div class="favorite-room-card">
    <van-card
      :thumb="imageUrl"
      :title="data.roomNumber ? `房间号: ${data.roomNumber}` : '房间信息'"
      :desc="`租金: ¥${data.rent || 0}/月`"
      :tag="data.apartmentInfo?.name || ''"
      @click="goToRoomDetail"
    >
      <!-- 标签插槽 -->
      <template #tags>
        <div class="flex flex-wrap gap-1 mt-1">
          <van-tag
            v-for="label in data.labelInfoList"
            :key="label.id"
            type="primary"
            size="small"
          >
            {{ label.name }}
          </van-tag>
        </div>
      </template>

      <!-- 底部操作区域 -->
      <template #footer>
        <div class="card-footer">
          <van-button size="small" type="primary" @click.stop="goToRoomDetail">
            查看详情
          </van-button>
          <van-button size="small" @click.stop="$emit('remove', data.roomId)">
            取消收藏
          </van-button>
        </div>
      </template>
    </van-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import type { CollectItemVo } from "@/api/favorites/types";

// Props定义
const props = defineProps<{
  data: CollectItemVo;
  editMode?: boolean;
}>();

// Emits定义
const emit = defineEmits<{
  remove: [id: number];
}>();
const router = useRouter();

/**
 * @description 图片URL处理
 */
const imageUrl = computed(() => {
  const url = props.data.graphVoList?.[0]?.url;
  // 如果没有图片或图片URL无效，返回空字符串让van-card显示默认占位符
  return url && url.trim() ? url : "";
});

/**
 * @description 房间描述信息
 */
const roomDescription = computed(() => {
  if (!props.data.apartmentInfo) return "暂无信息";

  const parts = [];
  if (props.data.apartmentInfo.addressDetail) {
    parts.push(props.data.apartmentInfo.addressDetail);
  }

  return parts.join(" · ") || "暂无信息";
});

/**
 * @description 格式化时间
 * @param time 时间字符串
 */
function formatTime(time: string): string {
  const date = new Date(time);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return "今天";
  } else if (days === 1) {
    return "昨天";
  } else if (days < 7) {
    return `${days}天前`;
  } else {
    return date.toLocaleDateString();
  }
}

/**
 * @description 跳转到房间详情页
 */
function goToRoomDetail() {
  if (props.editMode) return;

  router.push({
    path: "/roomDetail",
    query: { id: props.data.roomId }
  });
}
</script>

<style lang="less" scoped>
.favorite-room-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  /* 深色模式下的收藏房间卡片 */
  :root.dark & {
    background: linear-gradient(135deg, #2a2a2a 0%, #333333 100%);
    border: 1px solid rgba(191, 155, 48, 0.2);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);

    &:hover {
      border-color: rgba(191, 155, 48, 0.4);
      box-shadow: 0 6px 16px rgba(191, 155, 48, 0.2);
      transform: translateY(-2px);
    }
  }

  :deep(.van-card) {
    background: transparent;

    .van-card__thumb {
      width: 80px;
      height: 80px;
      border-radius: 6px;

      /* 深色模式下的缩略图 */
      :root.dark & {
        border: 1px solid rgba(191, 155, 48, 0.2);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      }
    }

    .van-card__content {
      flex: 1;
      padding-left: 12px;
    }

    .van-card__title {
      font-size: 16px;
      font-weight: 500;
      color: #333;
      margin-bottom: 4px;

      /* 深色模式下的标题 */
      :root.dark & {
        color: #d4a017;
      }
    }

    .van-card__desc {
      font-size: 13px;
      color: #666;
      line-height: 1.4;
      margin-bottom: 8px;

      /* 深色模式下的描述 */
      :root.dark & {
        color: #cccccc;
      }
    }

    .van-card__price {
      font-size: 18px;
      font-weight: 600;
      color: #ff6b35;

      /* 深色模式下的价格 */
      :root.dark & {
        color: #bf9b30;
        text-shadow: 0 0 4px rgba(191, 155, 48, 0.3);
      }
    }

    /* 深色模式下的标签样式 */
    :root.dark & {
      .van-tag {
        background-color: rgba(191, 155, 48, 0.2);
        color: #d4a017;
        border: 1px solid rgba(191, 155, 48, 0.3);
      }
    }
  }

  /* 深色模式下的底部操作区域 */
  :root.dark & {
    :deep(.card-footer) {
      background: linear-gradient(
        135deg,
        rgba(42, 42, 42, 0.9) 0%,
        rgba(60, 60, 60, 0.9) 100%
      );
      border-top: 1px solid rgba(191, 155, 48, 0.2);

      .van-button {
        &--primary {
          background: linear-gradient(135deg, #bf9b30 0%, #d4a017 100%);
          border: none;
          box-shadow: 0 2px 8px rgba(191, 155, 48, 0.3);

          &:active {
            background: linear-gradient(135deg, #8d7b33 0%, #bf9b30 100%);
            transform: scale(0.95);
          }
        }

        &--default {
          background-color: transparent;
          color: #bf9b30;
          border: 1px solid rgba(191, 155, 48, 0.5);

          &:active {
            background-color: rgba(191, 155, 48, 0.1);
            transform: scale(0.95);
          }
        }
      }
    }
  }
}
</style>