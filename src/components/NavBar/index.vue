<template>
  <van-nav-bar
    v-if="isShowNavBar"
    fixed
    placeholder
    :title="pageTitle"
    :left-arrow="showBackButton"
    @click-left="onClickLeft"
    @click-right="onClickRight"
  >
    <template #right>
      <svg-icon
        class="text-[18px]"
        :name="isDarkMode ? 'light' : 'dark'"
        :style="{ color: 'var(--van-nav-bar-icon-color)' }"
      />
    </template>
  </van-nav-bar>
</template>
<script setup lang="ts">
import { useToggleDarkMode } from "@/hooks/useToggleDarkMode";
import { useDarkModeStoreHook } from "@/store/modules/darkMode";
import { computed } from "vue";
import { storeToRefs } from "pinia";
import tabBarRoutes from "@/router/tabBarRoutes";
import otherRoutes from "@/router/otherRoutes";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

// 使用storeToRefs确保响应式正确
const darkModeStore = useDarkModeStoreHook();
const { darkMode: isDarkMode } = storeToRefs(darkModeStore);

/**
 * 切换主题模式
 */
const onClickRight = () => {
  useToggleDarkMode();
};

/**
 * 返回上一页
 * 根据页面层级智能返回到正确的上级页面
 */
const onClickLeft = () => {
  const currentPath = route.path;

  // 个人中心一级子页面返回到个人中心
  const userCenterSubPages = [
    "/browsingHistory",
    "/myAppointment",
    "/myAgreement",
    "/myBill"
  ];
  if (userCenterSubPages.includes(currentPath)) {
    router.push("/userCenter");
    return;
  }

  // 二级子页面根据来源返回
  if (currentPath === "/roomDetail") {
    // 房间详情页可能来自多个页面，使用router.back()
    router.back();
    return;
  }

  if (currentPath === "/appointment") {
    // 预约看房页可能来自我的预约或房间详情页
    router.back();
    return;
  }

  if (currentPath === "/agreement") {
    // 租约详情页来自我的租约
    router.push("/myAgreement");
    return;
  }

  if (currentPath === "/apartmentDetail") {
    // 公寓详情页可能来自多个页面，使用router.back()
    router.back();
    return;
  }

  // 默认使用router.back()
  router.back();
};

/**
 * 判断是否显示导航栏
 */
const isShowNavBar = computed(() => {
  const showNavBarRoutePathList = [...tabBarRoutes, ...otherRoutes]
    .filter(item => item?.meta?.isShowNavBar)
    .map(item => item.path);
  return showNavBarRoutePathList.includes(route.path);
});

/**
 * 判断是否显示返回按钮
 * 所有非TabBar页面且显示导航栏的页面都显示返回按钮
 */
const showBackButton = computed(() => {
  // 获取所有TabBar页面的路径
  const tabBarPaths = tabBarRoutes.map(item => item.path);
  // 如果当前页面不是TabBar页面且显示导航栏，则显示返回按钮
  return !tabBarPaths.includes(route.path) && isShowNavBar.value;
});

/**
 * 获取页面标题
 */
const pageTitle = computed(() => {
  const currentRoute = [...tabBarRoutes, ...otherRoutes].find(
    item => item.path === route.path
  );
  return (currentRoute?.meta?.title as string) || "";
});
</script>

<style scoped></style>
