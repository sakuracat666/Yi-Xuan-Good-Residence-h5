<template>
  <div class="user-container">
    <!-- 用户信息卡片 -->
    <div class="user-profile-section">
      <div class="profile-card glass">
        <!-- 头像 -->
        <div class="avatar-wrapper">
          <van-image
            @click="
              showImagePreview([
                userStore.userInfo?.avatarUrl || defaultAvatarUrl
              ])
            "
            round
            width="80px"
            height="80px"
            :src="userStore.userInfo?.avatarUrl || defaultAvatarUrl"
            class="user-avatar"
          >
            <template v-slot:error>加载失败</template>
          </van-image>
          <div class="avatar-glow"></div>
        </div>

        <!-- 用户名 -->
        <h2 class="user-name text-h4">
          {{ userStore.userInfo?.nickname || "用户" }}
        </h2>

        <!-- 用户标签 -->
        <div class="user-tags">
          <van-tag type="primary" plain size="medium">认证用户</van-tag>
        </div>
      </div>
    </div>

    <!-- 功能菜单网格 -->
    <div class="menu-section glass-light">
      <div class="menu-grid">
        <div
          v-for="item in navList"
          :key="item.path"
          class="menu-item glass-card"
          @click="router.push(item.path)"
        >
          <div class="menu-icon">
            <SvgIcon :name="item.icon" size="32" />
          </div>
          <span class="menu-text">{{ item.name }}</span>
        </div>
      </div>
    </div>

    <!-- 退出登录按钮 -->
    <div class="logout-section glass-light">
      <van-button
        type="primary"
        block
        round
        size="large"
        class="logout-btn"
        @click="logoutHandle"
      >
        退出登录
      </van-button>
    </div>
  </div>
</template>
<script setup lang="ts" name="UserCenter">
import { useUserStore } from "@/store/modules/user";
import { showImagePreview } from "vant";
import defaultAvatarUrl from "../../../public/favicon.ico";
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
const router = useRouter();
console.log("router.currentRoute.value.path", router);
const navList = ref([
  {
    icon: "历史",
    name: "浏览历史",
    path: "/browsingHistory"
  },
  {
    icon: "预约",
    name: "我的预约",
    path: "/myAppointment"
  },
  {
    icon: "合同",
    name: "我的租约",
    path: "/myAgreement"
  },
  {
    icon: "账单费用明细",
    name: "我的账单",
    path: "/myBill"
  },
  {
    icon: "物业报修",
    name: "我的报修",
    path: "/repair/list"
  },
  {
    icon: "合同",
    name: "账号与资料",
    path: "/account/profile"
  }
]);
const userStore = useUserStore();
// 退出登陆
const logoutHandle = () => {
  userStore.Logout();
  // 清空路由浏览历史记录
  router.replace("/");
};
console.log(userStore);
onMounted(() => {
  userStore.GetInfoAction();
});
</script>

<style scoped lang="less">
.user-container {
  min-height: 100vh;
  background: var(--gradient-bg-light);
  padding: var(--spacing-lg) var(--spacing-md) 80px;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

/* 用户信息区域 */
.user-profile-section {
  animation: slideUp var(--duration-normal) var(--ease-out);
}

.profile-card {
  padding: var(--spacing-xl) var(--spacing-lg);
  text-align: center;
  border-radius: var(--radius-2xl);
  position: relative;
  overflow: hidden;
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-md);

  /* 背景装饰 */
  &::after {
    content: "";
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(
      circle,
      rgba(191, 155, 48, 0.1) 0%,
      transparent 70%
    );
    pointer-events: none;
  }
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
  margin-bottom: var(--spacing-md);

  .user-avatar {
    position: relative;
    z-index: 2;
    border: 3px solid var(--primary-500);
    box-shadow: var(--shadow-primary);
    transition: all var(--transition-normal);
    cursor: pointer;

    &:hover {
      transform: scale(1.05);
      box-shadow: var(--shadow-primary-lg);
    }

    &:active {
      transform: scale(0.98);
    }
  }

  .avatar-glow {
    position: absolute;
    top: -10px;
    left: -10px;
    right: -10px;
    bottom: -10px;
    background: radial-gradient(
      circle,
      rgba(191, 155, 48, 0.3) 0%,
      transparent 70%
    );
    border-radius: 50%;
    animation: pulse 2s ease-in-out infinite;
    z-index: 1;
  }
}

.user-name {
  margin: 0 0 var(--spacing-sm) 0;
  color: var(--color-text-primary);
  position: relative;
  z-index: 2;
}

.user-tags {
  display: flex;
  justify-content: center;
  gap: var(--spacing-xs);
  position: relative;
  z-index: 2;
}

/* 功能菜单网格 */
.menu-section {
  border-radius: var(--radius-2xl);
  padding: var(--spacing-lg) var(--spacing-md);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md);
  animation: fadeIn var(--duration-slow) var(--ease-out);
}

.menu-item {
  padding: var(--spacing-lg);
  text-align: center;
  cursor: pointer;
  transition: all var(--transition-normal);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(191, 155, 48, 0.12);
  box-shadow: var(--shadow-sm);

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
    border-color: rgba(191, 155, 48, 0.3);
  }

  &:active {
    transform: translateY(-2px);
  }

  .menu-icon {
    margin-bottom: var(--spacing-sm);
    color: var(--primary-500);
    transition: transform var(--transition-fast);
  }

  &:hover .menu-icon {
    transform: scale(1.1);
  }

  .menu-text {
    display: block;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-primary);
  }
}

/* 退出登录区域 */
.logout-section {
  border-radius: var(--radius-2xl);
  padding: var(--spacing-lg) var(--spacing-md);
  box-shadow: var(--shadow-md);
  animation: fadeIn var(--duration-slower) var(--ease-out);
  display: flex;
  align-items: center;
  justify-content: center;

  .logout-btn {
    height: 48px;
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    box-shadow: var(--shadow-primary);
    transition: all var(--transition-normal);

    &:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-primary-lg);
    }

    &:active {
      transform: translateY(0);
    }
  }
}

/* 动画定义 */
@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.6;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}

/* 深色模式适配 */
:global(.dark) {
  .user-container {
    background: var(--gradient-bg-dark);
  }

  .profile-card {
    background: rgba(24, 24, 24, 0.85);
    border-color: rgba(191, 155, 48, 0.24);
    box-shadow: var(--shadow-lg);

    &::after {
      background: radial-gradient(
        circle,
        rgba(191, 155, 48, 0.15) 0%,
        transparent 70%
      );
    }
  }

  .menu-section {
    background: rgba(24, 24, 24, 0.85);
    border: 1px solid rgba(191, 155, 48, 0.16);
    box-shadow: var(--shadow-lg);
  }

  .menu-item {
    background: rgba(32, 32, 32, 0.8);
    border-color: rgba(191, 155, 48, 0.2);

    &:hover {
      border-color: rgba(191, 155, 48, 0.4);
      box-shadow: var(--shadow-xl);
    }
  }

  .menu-text {
    color: var(--color-text-primary);
  }

  .logout-section {
    background: rgba(24, 24, 24, 0.85);
    border: 1px solid rgba(191, 155, 48, 0.16);
    box-shadow: var(--shadow-lg);
  }
}

/* 响应式适配 */
@media (min-width: 640px) {
  .menu-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 768px) {
  .user-container {
    max-width: 640px;
    margin: 0 auto;
  }

  .menu-section,
  .logout-section {
    padding: var(--spacing-lg);
  }
}
</style>
