<template>
  <div class="home-page">
    <!-- 顶部欢迎卡片 -->
    <div class="home-section home-welcome glass">
      <div class="home-welcome-left">
        <div class="home-welcome-title">
          {{ welcomeTitle }}
        </div>

        <!-- 待支付订单提示 -->
        <div
          v-if="pendingOrder"
          class="home-section home-pending-card glass-light"
          @click="goPendingPayment"
        >
          <div class="pending-main">
            <div class="pending-text-group">
              <div class="pending-title">有一笔待支付的租约账单</div>
              <div class="pending-subtitle">
                {{ pendingOrder.subject }} ·
                {{ pendingOrder.apartmentName || "公寓" }}
                {{
                  pendingOrder.roomNumber
                    ? pendingOrder.roomNumber + "房间"
                    : ""
                }}
              </div>
            </div>
            <div class="pending-amount">
              ￥{{ pendingOrder.amountTotal?.toFixed(2) || "0.00" }}
            </div>
          </div>
          <div class="pending-footer">
            <span>点击立即前往租约支付</span>
            <van-icon name="arrow" size="14" />
          </div>
        </div>
        <div class="home-welcome-subtitle">
          {{ welcomeSubTitle }}
        </div>
      </div>
      <div class="home-welcome-right" @click="goProfile">
        <van-image
          round
          width="56px"
          height="56px"
          :src="userStore.userInfo?.avatarUrl || defaultAvatarUrl"
          class="home-avatar"
        />
      </div>
    </div>

    <!-- 推荐房源轮播图 -->
    <div class="home-section glass-light">
      <div class="home-section-header">
        <div class="home-section-title">为你推荐</div>
        <div class="home-section-action" @click="goSearch">去找房</div>
      </div>
      <div v-if="loadingRecommend" class="home-recommend-loading">
        正在为你加载推荐房源...
      </div>
      <div v-else-if="recommendRooms.length" class="home-recommend-carousel">
        <van-swipe
          class="recommend-swipe"
          :autoplay="4000"
          :show-indicators="recommendRooms.length > 1"
          indicator-color="white"
          loop
        >
          <van-swipe-item
            v-for="(item, index) in recommendRooms"
            :key="item.id"
          >
            <div class="recommend-slide" @click="goRoomDetail(item.id)">
              <div class="recommend-image-wrapper">
                <van-image
                  :src="item.graphVoList?.[0]?.url || ''"
                  fit="cover"
                  class="recommend-image"
                >
                  <template v-slot:error>
                    <div class="image-placeholder">
                      <van-icon name="photo-fail" size="32" color="#c8c9cc" />
                    </div>
                  </template>
                </van-image>
                <div class="recommend-tag" v-if="index === 0">精品推荐</div>
              </div>
              <div class="recommend-info">
                <div class="recommend-title">
                  {{ item.apartmentInfo?.name }} {{ item.roomNumber }}房间
                </div>
                <div class="recommend-location">
                  <van-icon name="location-o" size="12" />
                  <span
                    >{{ item.apartmentInfo?.provinceName
                    }}{{ item.apartmentInfo?.cityName
                    }}{{ item.apartmentInfo?.districtName }}</span
                  >
                </div>
                <div class="recommend-price">
                  <span class="price-symbol">￥</span>
                  <span class="price-value">{{ item.rent }}</span>
                  <span class="price-unit">/月</span>
                </div>
              </div>
            </div>
          </van-swipe-item>
        </van-swipe>
      </div>
      <van-empty v-else description="暂无推荐房源" />
    </div>

    <!-- 快捷入口卡片 -->
    <div class="home-section glass-light">
      <div class="home-section-header">
        <div class="home-section-title">快捷功能</div>
      </div>
      <div class="home-quick-grid">
        <div
          v-for="item in quickNavList"
          :key="item.path"
          class="home-quick-item glass-card"
          @click="goPath(item.path)"
        >
          <div class="home-quick-icon">
            <SvgIcon v-if="item.icon" :name="item.icon" size="22" />
            <van-icon
              v-else-if="item.vantIcon"
              :name="item.vantIcon"
              size="20"
            />
          </div>
          <div class="home-quick-text">{{ item.name }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" name="Home">
import { computed, onActivated, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import defaultAvatarUrl from "../../../public/favicon.ico";
import { useUserStore } from "@/store/modules/user";
import { getRoomList } from "@/api/search";
import type { RoomInterface, RoomListQueryInterface } from "@/api/search/types";
import { getHomePendingPayment } from "@/api/payment";
import type { HomePendingPayment } from "@/api/payment/types";

const router = useRouter();
const userStore = useUserStore();

// 推荐房源列表
const recommendRooms = ref<RoomInterface[]>([]);
// 推荐房源加载状态
const loadingRecommend = ref<boolean>(false);

// 首页待支付订单
const pendingOrder = ref<HomePendingPayment | null>(null);

// 快捷入口配置
const quickNavList = ref([
  { icon: "搜索", name: "找房", path: "/search" },
  { icon: "", vantIcon: "chat-o", name: "AI助手", path: "/aiAssistant" },
  { icon: "", vantIcon: "star-o", name: "我的收藏", path: "/myRoom" },
  { icon: "历史", name: "浏览历史", path: "/browsingHistory" },
  { icon: "预约", name: "我的预约", path: "/myAppointment" },
  { icon: "合同", name: "我的租约", path: "/myAgreement" },
  { icon: "账单费用明细", name: "我的账单", path: "/myBill" },
  { icon: "物业报修", name: "我的报修", path: "/repair/list" }
]);

// 欢迎标题
const welcomeTitle = computed(() => {
  const nickname = userStore.userInfo?.nickname;
  if (nickname) {
    return `${nickname}，欢迎回来`;
  }
  return "欢迎来到公寓租赁平台";
});

// 欢迎副标题
const welcomeSubTitle = computed(() => {
  const phone = userStore.userInfo?.phone;
  if (phone) {
    return `手机号：${phone}`;
  }
  return "开启你的舒心租住之旅";
});

// 路由跳转
function goPath(path: string) {
  router.push(path);
}

// 跳转到账号与资料
function goProfile() {
  router.push("/account/profile");
}

// 跳转到找房页
function goSearch() {
  router.push("/search");
}

// 跳转到房源详情页
function goRoomDetail(roomId: number | string) {
  router.push({ path: "/roomDetail", query: { id: roomId } });
}

// 跳转到待支付租约详情并自动打开支付
function goPendingPayment() {
  if (!pendingOrder.value) return;
  router.push({
    path: "/agreement",
    query: {
      id: pendingOrder.value.leaseAgreementId,
      autoPay: "true"
    }
  });
}

// 初始化推荐房源
async function initRecommendRooms() {
  loadingRecommend.value = true;
  try {
    const params: Partial<RoomListQueryInterface> = {
      current: 1,
      size: 5
    } as Partial<RoomListQueryInterface>;
    const { data } = await getRoomList(params);
    recommendRooms.value = data.records || [];
  } catch (error) {
    console.error("加载推荐房源失败", error);
  } finally {
    loadingRecommend.value = false;
  }
}

// 初始化首页数据
const initHomePage = async () => {
  if (!userStore.userInfo) {
    await userStore.GetInfoAction();
  }
  // 查询首页待支付订单
  try {
    const { data } = await getHomePendingPayment();
    pendingOrder.value = data || null;
  } catch (error) {
    console.error("获取首页待支付订单失败", error);
  }
  // 推荐房源
  await initRecommendRooms();
};

onMounted(() => {
  initHomePage();
});

onActivated(() => {
  // 从其他 Tab 返回首页时刷新待支付状态
  initHomePage();
});
</script>

<style scoped lang="less">
.home-page {
  min-height: 100vh;
  padding: var(--spacing-md) var(--spacing-md) 80px;
  background: var(--color-bg-secondary);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.home-section {
  border-radius: var(--radius-xl);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-md);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
}

.home-welcome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-primary);
}

.home-welcome-left {
  flex: 1;
}

.home-welcome-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin-bottom: 2px;
}

.home-welcome-subtitle {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
}

.home-welcome-right {
  margin-left: var(--spacing-md);
}

.home-avatar {
  border: 3px solid var(--primary-500);
  box-shadow: var(--shadow-primary);
}

.home-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-md);
}

.home-section-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
}

.home-section-action {
  font-size: var(--font-size-sm);
  color: var(--primary-500);
}

.home-quick-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-sm);
}

.home-quick-item {
  padding: var(--spacing-sm) var(--spacing-xs);
  text-align: center;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border-primary);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  background: var(--color-bg-elevated);
}

.home-quick-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 24px;
  margin-bottom: 2px;
  color: var(--primary-500);
}

.home-quick-text {
  font-size: var(--font-size-xs);
  color: var(--color-text-primary);
}

.home-recommend-loading {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.home-recommend-carousel {
  position: relative;
}

.recommend-swipe {
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.recommend-slide {
  position: relative;
  width: 100%;
  height: 160px;
  cursor: pointer;
}

.recommend-image-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.recommend-image {
  width: 100%;
  height: 100%;

  :deep(.van-image__img) {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: var(--color-bg-tertiary);
}

.recommend-tag {
  position: absolute;
  top: var(--spacing-sm);
  left: var(--spacing-sm);
  padding: 2px 8px;
  background: var(--gradient-primary);
  color: #fff;
  font-size: 10px;
  font-weight: var(--font-weight-semibold);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-primary);
}

.recommend-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: var(--spacing-sm) var(--spacing-md);
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  color: #fff;
}

.recommend-title {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  margin-bottom: 2px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.recommend-location {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: var(--font-size-xs);
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 2px;
}

.recommend-price {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.recommend-price .price-symbol {
  font-size: 12px;
  color: var(--color-error);
}

.recommend-price .price-value {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-error);
}

.recommend-price .price-unit {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.7);
}

.home-recommend-list {
  display: flex;
  flex-direction: column;
}

.home-pending-card {
  border-left: 4px solid var(--primary-500);
  cursor: pointer;
}

.pending-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-sm);
  margin-bottom: 2px;
}

.pending-text-group {
  flex: 1;
}

.pending-title {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
}

.pending-subtitle {
  margin-top: 2px;
  font-size: 10px;
  color: var(--color-text-secondary);
}

.pending-amount {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  color: var(--color-error);
}

.pending-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10px;
  color: var(--primary-500);
}

:global(.dark) {
  .home-page {
    background: var(--color-bg-primary) !important;
  }

  /* 覆盖首页内 glass / glass-light / glass-card 的亮色背景 */
  .home-page .glass,
  .home-page .glass-light,
  .home-page .glass-card,
  .home-section {
    background: var(--color-bg-elevated) !important;
    border: 1px solid var(--color-border-primary) !important;
    box-shadow: var(--shadow-lg) !important;
  }

  .home-welcome {
    background: var(--color-bg-elevated) !important;
    border-color: var(--color-border-primary) !important;
  }

  .home-quick-item {
    background: var(--color-bg-elevated) !important;
    border-color: var(--color-border-secondary) !important;
  }

  .home-section-title,
  .home-quick-text,
  .home-welcome-title,
  .home-welcome-subtitle,
  .home-section-action {
    color: var(--color-text-primary) !important;
  }

  .image-placeholder {
    background: var(--color-bg-primary);
  }
}

@media (min-width: 640px) {
  .home-page {
    max-width: 640px;
    margin: 0 auto;
  }
}
</style>
