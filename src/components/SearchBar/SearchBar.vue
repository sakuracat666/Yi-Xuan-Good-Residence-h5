<template>
  <van-dropdown-menu ref="menuRef">
    <van-dropdown-item title="地区">
      <div class="comment-padding">
        <div class="flex flex-row h-[30vh] mt-[5px]">
          <!--        省-->
          <div class="basis-1/3" style="overflow: scroll">
            <div
              class="mt-[5px]"
              :class="{ checked: item.isCheck }"
              @click="clickAreaItemHandle(item, 0)"
              v-for="item in areaInfo.provinceList"
              :key="item.id"
            >
              {{ item.name }}
            </div>
          </div>
          <!--        市-->
          <div class="basis-1/3" style="overflow: scroll">
            <div
              class="mt-[5px]"
              @click="clickAreaItemHandle(item, 1)"
              v-for="item in areaInfo.cityList"
              :class="{ checked: item.isCheck }"
              :key="item.id"
            >
              {{ item.name }}
            </div>
          </div>
          <!--        区-->
          <div class="basis-1/3" style="overflow: scroll">
            <div
              class="mt-[5px]"
              @click="clickAreaItemHandle(item, 2)"
              v-for="item in areaInfo.districtList"
              :class="{ checked: item.isCheck }"
              :key="item.id"
            >
              {{ item.name }}
            </div>
          </div>
        </div>
        <div class="flex comment-padding justify-between my-[10px]">
          <!--        重置-->
          <van-button
            type="default"
            size="small"
            class="basis-1/5"
            round
            @click="onResetHandle"
          >
            重置
          </van-button>
          <!--        取消-->
          <van-button
            type="default"
            size="small"
            class="basis-1/5"
            round
            @click="onCancelHandle"
          >
            取消
          </van-button>
          <!--        查找-->
          <van-button
            type="primary"
            size="small"
            class="basis-2/5"
            round
            @click="onConfirmHandle"
          >
            查找
          </van-button>
        </div>
      </div>
    </van-dropdown-item>
    <van-dropdown-item title="价格">
      <div class="comment-padding">
        <van-row gutter="10" justify="space-between" class="mt-[5px]">
          <van-col
            class="text-center border p-[4px] mt-[5px] transition-all"
            :class="{ 'other-checked': item.isCheck }"
            @click="rentClickHandle(item)"
            v-for="item in rentInfoList"
            :key="item.label"
            span="7"
            >{{ item.label }}
          </van-col>
        </van-row>
      </div>

      <div class="flex comment-padding justify-between my-[10px]">
        <!--        重置-->
        <van-button
          type="default"
          size="small"
          class="basis-1/5"
          round
          @click="onResetHandle"
        >
          重置
        </van-button>
        <!--        取消-->
        <van-button
          type="default"
          size="small"
          class="basis-1/5"
          round
          @click="onCancelHandle"
        >
          取消
        </van-button>
        <!--        查找-->
        <van-button
          type="primary"
          size="small"
          class="basis-2/5"
          round
          @click="onConfirmHandle"
        >
          查找
        </van-button>
      </div>
    </van-dropdown-item>
    <van-dropdown-item title="付款方式">
      <div class="comment-padding">
        <van-row justify="space-between" class="mt-[5px]">
          <van-col
            class="text-center border p-[4px] mt-[5px] transition-all"
            :class="{ 'other-checked': item.isCheck }"
            @click="paymentClickHandle(item)"
            v-for="item in paymentInfoList"
            :key="item.label"
            span="7"
            >{{ item.label }}
          </van-col>
        </van-row>
      </div>

      <div class="flex comment-padding justify-between my-[10px]">
        <!--        重置-->
        <van-button
          type="default"
          size="small"
          class="basis-1/5"
          round
          @click="onResetHandle"
        >
          重置
        </van-button>
        <!--        取消-->
        <van-button
          type="default"
          size="small"
          class="basis-1/5"
          round
          @click="onCancelHandle"
        >
          取消
        </van-button>
        <!--        查找-->
        <van-button
          type="primary"
          size="small"
          class="basis-2/5"
          round
          @click="onConfirmHandle"
        >
          查找
        </van-button>
      </div>
    </van-dropdown-item>
    <van-dropdown-item title="排序">
      <div class="comment-padding">
        <van-row gutter="10" justify="space-around" class="mt-[5px]">
          <van-col
            class="text-center border p-[4px] mt-[5px] transition-all"
            :class="{ 'other-checked': item.isCheck }"
            @click="orderTypeClickHandle(item)"
            v-for="item in orderTypeInfoList"
            :key="item.label"
            span="7"
            >{{ item.label }}
          </van-col>
        </van-row>
      </div>

      <div class="flex comment-padding justify-between my-[10px]">
        <!--        重置-->
        <van-button
          type="default"
          size="small"
          class="basis-1/5"
          round
          @click="onResetHandle"
        >
          重置
        </van-button>
        <!--        取消-->
        <van-button
          type="default"
          size="small"
          class="basis-1/5"
          round
          @click="onCancelHandle"
        >
          取消
        </van-button>
        <!--        查找-->
        <van-button
          type="primary"
          size="small"
          class="basis-2/5"
          round
          @click="onConfirmHandle"
        >
          查找
        </van-button>
      </div>
    </van-dropdown-item>
  </van-dropdown-menu>
</template>
<script setup lang="ts">
import { onMounted, ref, nextTick } from "vue";
import type { DropdownMenuInstance } from "vant";
import type {
  LabelValueInterface,
  RegionInterface,
  RoomListQueryInterface
} from "@/api/search/types";
import {
  getCityList,
  getDistrictList,
  getPaymentTypeList,
  getProvinceList
} from "@/api/search";
import { SearchOrderType, SearchOrderTypeMap } from "@/enums/constEnums";
const props = defineProps({
  confirmCallback: {
    type: Function,
    default: () => ({})
  }
});
// 组件实例
const menuRef = ref<DropdownMenuInstance>();
const formData = ref<Omit<RoomListQueryInterface, "current" | "size">>({
  // 省市区
  provinceId: "",
  cityId: "",
  districtId: "",
  minRent: "",
  //   最大租金
  maxRent: "",
  //   支付方式
  paymentTypeId: "",
  //   	价格排序方式,可用值:desc,asc
  orderType: ""
});

// 添加用于跟踪哪些菜单有选中项的响应式数据
const selectedFilters = ref({
  area: false,
  price: false,
  payment: false,
  order: false
});

// 更新选中状态的函数
function updateSelectedFilters() {
  // 检查地区是否选中
  selectedFilters.value.area = !!(
    formData.value.provinceId ||
    formData.value.cityId ||
    formData.value.districtId
  );

  // 检查价格是否选中（除了"不限"选项）
  selectedFilters.value.price = !!(
    formData.value.minRent !== "" || formData.value.maxRent !== ""
  );

  // 检查付款方式是否选中
  selectedFilters.value.payment = !!formData.value.paymentTypeId;

  // 检查排序是否选中
  selectedFilters.value.order = !!formData.value.orderType;

  // 更新下拉菜单的data属性
  nextTick(() => {
    const dropdownItems = document.querySelectorAll(".van-dropdown-item");
    dropdownItems.forEach((item, index) => {
      const keys = ["area", "price", "payment", "order"];
      const key = keys[index];
      if (
        key &&
        selectedFilters.value[key as keyof typeof selectedFilters.value]
      ) {
        item.setAttribute("data-has-selected", "true");
      } else {
        item.removeAttribute("data-has-selected");
      }
    });
  });
}

//#region <省市区查询相关>
const areaInfo = ref({
  // 省份数据
  provinceList: [] as RegionInterface[],
  // 市区数据
  cityList: [] as RegionInterface[],
  // 缓存旧数据
  oldCityListInfo: {
    provinceId: "",
    cityList: [] as RegionInterface[]
  },
  // 区县数据
  districtList: [] as RegionInterface[],
  //   缓存旧数据
  oldDistrictList: {
    cityId: "",
    districtList: [] as RegionInterface[]
  }
});
// 点击省市区
const clickAreaItemHandle = (item: RegionInterface, type: number) => {
  // type 0省 1市 2区
  if (type === 0) {
    if (item.isCheck) {
      item.isCheck = !item.isCheck;
      formData.value.provinceId = "";
      formData.value.cityId = "";
      formData.value.districtId = "";
      areaInfo.value.cityList.forEach(item2 => {
        item2.isCheck = false;
      });
      areaInfo.value.districtList.forEach(item2 => {
        item2.isCheck = false;
      });
      // 更新选中状态
      updateSelectedFilters();
      return;
    }
    areaInfo.value.provinceList.forEach(item2 => {
      item2.isCheck = false;
    });
    item.isCheck = !item.isCheck;
    formData.value.provinceId = item.id;
    provinceChangeCallback();
    //   设置市区列表
  } else if (type === 1) {
    if (item.isCheck) {
      item.isCheck = !item.isCheck;
      formData.value.cityId = "";
      formData.value.districtId = "";
      areaInfo.value.districtList.forEach(item2 => {
        item2.isCheck = false;
      });
      // 更新选中状态
      updateSelectedFilters();
      return;
    }
    areaInfo.value.cityList.forEach(item2 => {
      item2.isCheck = false;
    });
    item.isCheck = !item.isCheck;
    formData.value.cityId = item.id;
    cityChangeCallback();
  } else if (type === 2) {
    areaInfo.value.districtList.forEach(item2 => {
      if (item2.id !== item.id) {
        item2.isCheck = false;
      } else {
        item.isCheck = !item.isCheck;
      }
    });
    formData.value.districtId = item.isCheck ? item.id : "";
    // 更新选中状态
    updateSelectedFilters();
  }

  console.log(item);
};

// 获取省份
async function getProvinceListHandle() {
  try {
    const { data } = await getProvinceList();
    areaInfo.value.provinceList = data;
  } catch (error) {
    console.log(error);
  }
}

// 获取城市
async function getCityListHandle(
  provinceId: number | string = formData.value.provinceId
) {
  if (!provinceId) return;
  try {
    // 如果存在缓存的旧数据,使用旧数据
    if (
      areaInfo.value.oldCityListInfo.provinceId === provinceId &&
      areaInfo.value.oldCityListInfo.cityList.length
    ) {
      areaInfo.value.cityList = JSON.parse(
        JSON.stringify(areaInfo.value.oldCityListInfo.cityList)
      );
      return;
    }
    const { data } = await getCityList(provinceId);
    // 缓存旧数据
    areaInfo.value.oldCityListInfo.provinceId = provinceId as string;
    areaInfo.value.oldCityListInfo.cityList = JSON.parse(JSON.stringify(data));
    areaInfo.value.cityList = data;
  } catch (error) {
    console.log(error);
  }
}

// 获取区域
async function getDistrictListHandle(
  cityId: number | string = formData.value.cityId
) {
  if (!cityId) return;
  try {
    // 如果存在缓存的旧数据,使用旧数据
    if (
      areaInfo.value.oldDistrictList.cityId === cityId &&
      areaInfo.value.oldDistrictList.districtList.length
    ) {
      areaInfo.value.districtList = JSON.parse(
        JSON.stringify(areaInfo.value.oldDistrictList.districtList)
      );
      return;
    }
    const { data } = await getDistrictList(cityId);
    // 缓存旧数据
    areaInfo.value.oldDistrictList.cityId = cityId as string;
    areaInfo.value.oldDistrictList.districtList = JSON.parse(
      JSON.stringify(data)
    );
    areaInfo.value.districtList = data;
  } catch (error) {
    console.log(error);
  }
}

// 重置市数据
function resetCity() {
  formData.value.cityId = "";
  areaInfo.value.cityList = [];
}

// 重置区数据
function resetDistrict() {
  formData.value.districtId = "";
  areaInfo.value.districtList = [];
}

// 省份改变回调
const provinceChangeCallback = async () => {
  let provinceId = formData.value.provinceId;
  if (provinceId) {
    resetCity();
    resetDistrict();
    await getCityListHandle(provinceId);
  }
};
// 城市改变回调
const cityChangeCallback = async () => {
  let cityId = formData.value.cityId;
  if (cityId) {
    resetDistrict();
    await getDistrictListHandle(cityId);
  }
};

//#endregion
//#region <价格>
// 价格数据
const rentInfoList = ref<LabelValueInterface<(number | string)[]>[]>([
  {
    label: "不限",
    value: ["", ""],
    isCheck: true
  },
  {
    label: "0-1500元",
    value: [0, 1500],
    isCheck: false
  },
  {
    label: "1500-3000元",
    value: [1500, 3000],
    isCheck: false
  },
  {
    label: "3000-6000元",
    value: [3000, 6000],
    isCheck: false
  },
  {
    label: "6000-9000元",
    value: [6000, 9000],
    isCheck: false
  },

  {
    label: "9000-12000元",
    value: [9000, 12000],
    isCheck: false
  }
]);

// 价格点击
function rentClickHandle(item: LabelValueInterface<(number | string)[]>) {
  rentInfoList.value.forEach(item2 => {
    if (item.label === item2.label) {
      item.isCheck = !item.isCheck;
      formData.value.minRent = item.isCheck ? item.value[0] : "";
      formData.value.maxRent = item.isCheck ? item.value[1] : "";
    } else {
      item2.isCheck = false;
    }
  });

  // 更新选中状态
  updateSelectedFilters();
}

//#endregion
//#region <付款方式>
// 价格数据
const paymentInfoList = ref<LabelValueInterface[]>([]);

// 获取支付方式列表
async function getPaymentListHandle() {
  try {
    const { data } = await getPaymentTypeList();

    paymentInfoList.value =
      data?.map(item => ({
        label: item.name,
        value: item.id,
        isCheck: false
      })) || [];
  } catch (error) {
    console.log(error);
  }
}

// 价格点击
function paymentClickHandle(item: LabelValueInterface) {
  paymentInfoList.value.forEach(item2 => {
    if (item.label === item2.label) {
      item.isCheck = !item.isCheck;
      formData.value.paymentTypeId = item.isCheck ? item.value : "";
    } else {
      item2.isCheck = false;
    }
  });

  // 更新选中状态
  updateSelectedFilters();
}

//#endregion
//#region <排序>
// 价格数据
const orderTypeInfoList = ref<LabelValueInterface[]>(
  SearchOrderTypeMap.map(item => ({
    ...item,
    isCheck: false
  }))
);
// 价格点击
function orderTypeClickHandle(item: LabelValueInterface) {
  orderTypeInfoList.value.forEach(item2 => {
    if (item.label === item2.label) {
      item.isCheck = !item.isCheck;
      formData.value.orderType = item.isCheck
        ? (item.value as SearchOrderType)
        : "";
    } else {
      item2.isCheck = false;
    }
  });

  // 更新选中状态
  updateSelectedFilters();
}

//#endregion
const onConfirmHandle = () => {
  // itemRef.value?.toggle();
  // 或者
  menuRef.value?.close();
  //   请求接口
  console.log(formData.value);
  // getRoomList(formData.value);
  console.log("props.confirmCallback", !!props.confirmCallback);
  props.confirmCallback && props.confirmCallback(formData.value);

  // 更新选中状态
  updateSelectedFilters();
};
// 重置筛选条件
const onResetHandle = () => {
  // 重置表单数据
  formData.value = {
    provinceId: "",
    cityId: "",
    districtId: "",
    minRent: "",
    maxRent: "",
    paymentTypeId: "",
    orderType: ""
  };

  // 重置地区选择
  areaInfo.value.provinceList.forEach(item => {
    item.isCheck = false;
  });
  areaInfo.value.cityList.forEach(item => {
    item.isCheck = false;
  });
  areaInfo.value.districtList.forEach(item => {
    item.isCheck = false;
  });

  // 重置价格选择
  rentInfoList.value.forEach(item => {
    item.isCheck = item.label === "不限";
  });

  // 重置付款方式选择
  paymentInfoList.value.forEach(item => {
    item.isCheck = false;
  });

  // 重置排序选择
  orderTypeInfoList.value.forEach(item => {
    item.isCheck = false;
  });

  // 更新选中状态
  updateSelectedFilters();
};

// 取消
const onCancelHandle = () => {
  menuRef.value?.close();
};
onMounted(() => {
  // 获取省份列表
  getProvinceListHandle();
  // 获取支付方式列表
  getPaymentListHandle();
});
</script>

<style scoped lang="less">
/* 下拉菜单优化 */
:deep(.van-dropdown-menu) {
  background: var(--color-background-2);
  box-shadow: var(--shadow-md);
  border-bottom: 1px solid var(--van-border-color);

  /* 确保下拉菜单容器本身不会因为选中而改变颜色 */
  &.van-dropdown-menu--active {
    background: var(--color-background-2) !important;
    box-shadow: var(--shadow-md) !important;
    border-color: var(--van-border-color) !important;
  }

  /* 确保在各种状态下都不会改变背景色 */
  &.van-dropdown-menu--opened {
    background: var(--color-background-2) !important;
    box-shadow: var(--shadow-md) !important;
  }
}

:deep(.van-dropdown-menu__bar) {
  background: var(--color-background-2);
  box-shadow: none;
  border-bottom: 1px solid var(--van-border-color-light);

  /* 确保菜单栏本身不会因为选中而改变颜色 */
  &.van-dropdown-menu__bar--opened {
    background: var(--color-background-2) !important;
    box-shadow: none !important;
    border-color: var(--van-border-color-light) !important;
  }

  /* 确保在各种状态下都不会改变背景色 */
  &:hover {
    background: var(--color-background-2) !important;
  }
}

:deep(.van-dropdown-item) {
  .van-dropdown-item__title {
    font-weight: 500;
    color: var(--color-text);
    transition: color var(--transition-fast);

    &:hover {
      color: var(--van-primary-color);
    }
  }

  &.van-dropdown-item--active {
    .van-dropdown-item__title {
      color: var(--van-primary-color);
      font-weight: 600;
    }

    /* 确保下拉项容器本身不会改变背景色 */
    background: transparent !important;
  }

  /* 当有选中条件时，菜单标题显示特殊样式 */
  &[data-has-selected="true"] {
    .van-dropdown-item__title {
      color: var(--van-primary-color);
      position: relative;

      &::after {
        content: "";
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: var(--van-primary-color);
        border-radius: 1px;
      }
    }

    /* 确保有选中条件时容器本身不会改变背景色 */
    background: transparent !important;
  }

  /* 确保下拉项内容容器不会因为选中而改变背景色 */
  .van-dropdown-item__content {
    background: var(--color-background-2) !important;
  }

  /* 确保在各种状态下都不会改变背景色 */
  &:hover {
    background: transparent !important;
  }
}

:deep(.van-dropdown-item__content) {
  background: var(--color-background-2);
  border-radius: 0 0 var(--border-radius-lg) var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
  max-height: 60vh;
  overflow-y: auto;
  /* 固定在视口顶部，保证始终显示在房源卡片之上 */
  position: fixed;
  /* 这里的数值约等于顶部搜索/筛选栏的高度，可按需要微调 */
  top: 45px;
  left: 0;
  right: 0;
  z-index: 3000;

  /* 确保内容容器不会因为选中而改变背景色 */
  &.van-dropdown-item__content--active {
    background: var(--color-background-2) !important;
  }

  /* 确保在各种状态下都不会改变背景色 */
  &:hover {
    background: var(--color-background-2) !important;
  }
}

/* 地区选择优化 */
.area-selection {
  .area-column {
    border-right: 1px solid var(--van-border-color-light);

    &:last-child {
      border-right: none;
    }

    .area-item {
      padding: var(--spacing-sm) var(--spacing-md);
      margin: var(--spacing-xs) 0;
      border-radius: var(--border-radius-md);
      cursor: pointer;
      transition: all var(--transition-fast);
      font-size: 14px;
      color: var(--color-text);

      &:hover {
        background: var(--van-primary-background-color);
        color: var(--van-primary-color);
        transform: translateX(2px);
      }

      &.checked {
        background: var(--van-primary-color);
        color: #fff;
        font-weight: 500;
        box-shadow: var(--shadow-sm);
      }
    }
  }
}

/* 选项卡片优化 */
.option-card {
  background: var(--color-background-3);
  border: 1px solid var(--van-border-color-light);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-sm) var(--spacing-md);
  margin: var(--spacing-xs);
  cursor: pointer;
  transition: all var(--transition-fast);
  text-align: center;
  font-size: 14px;
  color: var(--color-text);

  &:hover {
    border-color: var(--van-primary-color);
    background: var(--van-primary-background-color);
    transform: translateY(-1px);
    box-shadow: var(--shadow-sm);
  }

  &.other-checked {
    background: var(--van-primary-color);
    color: #fff;
    border-color: var(--van-primary-color);
    font-weight: 500;
    box-shadow: var(--shadow-md);

    &:hover {
      background: var(--van-primary-dark);
      border-color: var(--van-primary-dark);
    }
  }
}

/* 修复地区选择项样式 */
.mt-\[5px\] {
  padding: 8px 12px;
  margin: 4px 0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--van-primary-background-color);
    color: var(--van-primary-color);
  }

  &.checked {
    background: var(--van-primary-color);
    color: white;
    font-weight: 500;
  }
}

/* 修复价格、付款方式、排序选项样式 */
.text-center.border.p-\[4px\].mt-\[5px\] {
  padding: 8px 4px;
  margin: 4px 0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--van-primary-background-color);
    color: var(--van-primary-color);
    border-color: var(--van-primary-color);
  }

  &.other-checked {
    background: var(--van-primary-color);
    color: white;
    border-color: var(--van-primary-color);
    font-weight: 500;
  }
}

/* 按钮组优化 */
.button-group {
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: var(--color-background-2);
  border-top: 1px solid var(--van-border-color-light);

  .action-btn {
    flex: 1;
    height: 40px;
    border-radius: var(--border-radius-md);
    font-weight: 500;
    transition: all var(--transition-fast);

    &.cancel-btn {
      background: var(--color-background-3);
      color: var(--color-text);
      border: 1px solid var(--van-border-color);

      &:hover {
        background: var(--color-block-background);
        border-color: var(--color-text-light);
      }

      &:active {
        transform: scale(0.98);
      }
    }

    &.confirm-btn {
      background: linear-gradient(
        135deg,
        var(--van-primary-color) 0%,
        var(--van-primary-light) 100%
      );
      color: #fff;
      border: none;
      box-shadow: var(--shadow-sm);

      &:hover {
        box-shadow: var(--shadow-md);
        transform: translateY(-1px);
      }

      &:active {
        transform: translateY(0);
        box-shadow: var(--shadow-sm);
      }
    }
  }
}

/* 滚动条优化 */
.area-column,
:deep(.van-dropdown-item__content) {
  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: var(--color-block-background);
    border-radius: 2px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--van-primary-color);
    border-radius: 2px;
    transition: background var(--transition-fast);

    &:hover {
      background: var(--van-primary-dark);
    }
  }
}

/* 深色模式适配 */
:root.dark {
  .area-item {
    &:hover {
      background: rgba(191, 155, 48, 0.1);
    }
  }

  .option-card {
    background: var(--color-background-3);
    border-color: var(--van-border-color);

    &:hover {
      background: rgba(191, 155, 48, 0.1);
    }
  }

  /* 深色模式下地区选择项样式 */
  .mt-\[5px\] {
    &:hover {
      background: rgba(191, 155, 48, 0.1);
    }

    &.checked {
      background: #bf9b30;
      color: #1a1a1a;
    }
  }

  /* 深色模式下价格、付款方式、排序选项样式 */
  .text-center.border.p-\[4px\].mt-\[5px\] {
    &:hover {
      background: rgba(191, 155, 48, 0.1);
      border-color: #bf9b30;
    }

    &.other-checked {
      background: #bf9b30;
      color: #1a1a1a;
      border-color: #bf9b30;
    }
  }
}

/* 响应式优化 */
@media (max-width: 768px) {
  .area-selection {
    .area-item {
      padding: var(--spacing-xs) var(--spacing-sm);
      font-size: 13px;
    }
  }

  .option-card {
    padding: var(--spacing-xs) var(--spacing-sm);
    font-size: 13px;
  }

  .button-group {
    padding: var(--spacing-sm);
    gap: var(--spacing-sm);

    .action-btn {
      height: 36px;
      font-size: 14px;
    }
  }
}
</style>