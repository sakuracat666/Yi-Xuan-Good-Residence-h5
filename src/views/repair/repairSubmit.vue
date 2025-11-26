<template>
  <div class="repair-submit-container">
    <van-nav-bar
      title="提交报修"
      left-text="返回"
      left-arrow
      @click-left="onClickLeft"
    />

    <van-form @submit="onSubmit" ref="formRef">
      <!-- 房间选择 -->
      <van-cell-group inset class="mb-[10px]">
        <van-field
          v-model="form.roomName"
          name="room"
          label="房间"
          placeholder="请选择房间"
          readonly
          is-link
          @click="onRoomClick"
          :rules="[{ required: true, message: '请选择房间' }]"
        />
      </van-cell-group>

      <!-- 基本信息 -->
      <van-cell-group inset class="mb-[10px]">
        <van-field
          v-model="form.title"
          name="title"
          label="报修标题"
          placeholder="请输入报修标题"
          :rules="[{ required: true, message: '请输入报修标题' }]"
        />
        <van-field
          v-model="form.description"
          name="description"
          label="报修描述"
          type="textarea"
          placeholder="请详细描述报修内容"
          rows="4"
          autosize
          :rules="[{ required: true, message: '请输入报修描述' }]"
        />
      </van-cell-group>

      <!-- 优先级 -->
      <van-cell-group inset class="mb-[10px]">
        <van-field name="priority" label="优先级">
          <template #input>
            <van-radio-group v-model="form.priority" direction="horizontal">
              <van-radio
                v-for="priority in RepairPriorityMap"
                :key="priority.value"
                :name="priority.value"
              >
                {{ priority.label }}
              </van-radio>
            </van-radio-group>
          </template>
        </van-field>
      </van-cell-group>

      <!-- 预约时间 -->
      <van-cell-group inset class="mb-[10px]">
        <van-field
          v-model="form.appointmentTimeText"
          name="appointmentTime"
          label="预约时间"
          placeholder="请选择预约时间"
          readonly
          is-link
          @click="showDatePicker = true"
        />
      </van-cell-group>

      <!-- 联系电话 -->
      <van-cell-group inset class="mb-[10px]">
        <van-field
          v-model="form.contactPhone"
          name="contactPhone"
          label="联系电话"
          placeholder="请输入联系电话"
          :rules="[{ pattern: phonePattern, message: '请输入正确的手机号码' }]"
        />
      </van-cell-group>

      <!-- 附件上传 -->
      <van-cell-group inset class="mb-[10px]">
        <van-cell title="上传附件" />
        <van-cell>
          <template #default>
            <van-uploader
              v-model="fileList"
              :after-read="afterRead"
              :before-delete="beforeDelete"
              :max-count="6"
              :max-size="5 * 1024 * 1024"
              preview-size="80px"
              upload-text="上传图片"
            />
            <div class="text-gray-500 text-xs mt-[5px]">
              最多上传6张图片，每张不超过5MB
            </div>
          </template>
        </van-cell>
      </van-cell-group>

      <!-- 提交按钮 -->
      <div class="p-[16px]">
        <van-button
          type="primary"
          native-type="submit"
          block
          :loading="submitting"
        >
          提交报修
        </van-button>
      </div>
    </van-form>

    <!-- 房间选择弹窗 -->
    <van-popup v-model:show="showRoomPicker" position="bottom">
      <van-picker
        :columns="roomColumns"
        @confirm="onRoomConfirm"
        @cancel="showRoomPicker = false"
      />
    </van-popup>

    <!-- 日期时间选择弹窗 -->
    <van-popup v-model:show="showDatePicker" position="bottom">
      <van-date-picker
        v-model="currentDate"
        title="选择预约时间"
        :min-date="minDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { showToast, showLoadingToast, closeToast } from "vant";
import { submitRepair, getAllRooms } from "@/api/repair";
import {
  RepairPriority,
  RepairPriorityMap,
  type RepairSubmitPayload,
  type RepairRoomInfo
} from "@/api/repair/types";
import { useUserStore } from "@/store/modules/user";
import { useRepairStore } from "@/store/modules/repair";

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const repairStore = useRepairStore();

// 表单引用
const formRef = ref();
// 提交状态
const submitting = ref(false);
// 显示房间选择器
const showRoomPicker = ref(false);
// 显示日期选择器
const showDatePicker = ref(false);
// 当前日期 - van-date-picker需要的是数组格式 [year, month, day]
const now = new Date();
const currentDate = ref([now.getFullYear(), now.getMonth() + 1, now.getDate()]);
// 最小日期（当前时间）- van-date-picker的min-date属性需要Date对象
const minDate = ref(new Date());
// 文件列表
const fileList = ref([]);
// 上传的附件URL列表
const attachmentUrls = ref<string[]>([]);

// 手机号正则
const phonePattern = /^1[3-9]\d{9}$/;

// 表单数据
const form = reactive({
  roomId: 0,
  roomNumber: "",
  roomName: "",
  title: "",
  description: "",
  priority: RepairPriority.MEDIUM,
  appointmentTime: "",
  appointmentTimeText: "",
  contactPhone: ""
});

// 房间选项
const roomColumns = ref<{ text: string; value: string; roomId: number }[]>([]);
// 房间列表
const roomList = ref<RepairRoomInfo[]>([]);

// 获取房间列表
const fetchRoomList = async () => {
  try {
    // 添加加载状态
    showLoadingToast({
      message: "加载房间列表...",
      forbidClick: true,
      duration: 0
    });

    // 获取所有房间信息
    const response = await getAllRooms();

    // 关闭加载提示
    closeToast();

    if (response && response.data && response.data.length > 0) {
      roomList.value = response.data;
      // 转换为选择器需要的格式，使用房间号作为value，同时保存roomId
      roomColumns.value = response.data.map(room => ({
        text: `${room.apartmentName} - ${room.roomNumber}`,
        value: room.roomNumber,
        roomId: room.roomId
      }));
    } else {
      showToast("暂无可用房间");
    }
  } catch (error: any) {
    // 关闭加载提示
    closeToast();

    console.error("获取房间列表失败:", error);

    // 处理未登录错误
    if (error.code === 305) {
      showToast("请先登录");
      // 可以跳转到登录页面
      // router.push('/login');
    } else {
      showToast(error.message || "获取房间列表失败");
    }
  }
};

// 房间确认
const onRoomConfirm = (payload: any) => {
  const values = Array.isArray(payload?.selectedValues)
    ? payload.selectedValues
    : [payload?.selectedValues].filter(Boolean);
  const options = Array.isArray(payload?.selectedOptions)
    ? payload.selectedOptions
    : [payload?.selectedOptions].filter(Boolean);

  if (!values.length || !values[0]) {
    showToast("请选择房间");
    return;
  }

  const selectedValue = values[0];
  const selectedOption = options[0];

  const matchedColumn = selectedOption
    ? roomColumns.value.find(item => item.value === selectedOption.value)
    : roomColumns.value.find(item => item.value === selectedValue);

  form.roomNumber = selectedValue || matchedColumn?.value || "";
  form.roomName = selectedOption?.text || matchedColumn?.text || "";

  const targetRoomId =
    selectedOption?.roomId ??
    matchedColumn?.roomId ??
    roomList.value.find(room => room.roomNumber === form.roomNumber)?.roomId;

  if (!targetRoomId) {
    showToast("房间信息获取失败，请重新选择");
    return;
  }

  form.roomId = Number(targetRoomId);
  showRoomPicker.value = false;
};

// 日期确认
const onDateConfirm = (value: any) => {
  // van-date-picker返回的可能是数组或对象，需要处理不同情况
  let year, month, day;

  if (Array.isArray(value)) {
    // 如果是数组格式 [year, month, day]
    [year, month, day] = value;
  } else if (value && typeof value === "object") {
    // 如果是对象格式 {selectedValues: [year, month, day]}
    if (Array.isArray(value.selectedValues)) {
      [year, month, day] = value.selectedValues;
    } else {
      // 尝试从currentDate获取当前选中的值
      [year, month, day] = currentDate.value;
    }
  } else {
    // 如果value不是预期的格式，使用currentDate的值
    [year, month, day] = currentDate.value;
  }

  // 使用当前时间作为时分秒
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  form.appointmentTime = `${year}-${String(month).padStart(2, "0")}-${String(
    day
  ).padStart(2, "0")} ${hours}:${minutes}:00`;
  form.appointmentTimeText = `${year}-${String(month).padStart(
    2,
    "0"
  )}-${String(day).padStart(2, "0")} ${hours}:${minutes}`;
  showDatePicker.value = false;
};

// 文件上传后
const afterRead = (file: any) => {
  // 这里应该调用上传接口，获取文件URL
  // 为了演示，我们模拟上传成功
  setTimeout(() => {
    // 模拟返回的URL
    const url = `https://picsum.photos/seed/${Date.now()}/300/300.jpg`;
    attachmentUrls.value.push(url);
    file.status = "done";
    file.message = "上传成功";
  }, 1000);
};

// 删除文件前
const beforeDelete = (file: any, detail: any) => {
  // 从附件URL列表中移除
  if (file.url && attachmentUrls.value.includes(file.url)) {
    const index = attachmentUrls.value.indexOf(file.url);
    attachmentUrls.value.splice(index, 1);
  }
  return true;
};

// 提交表单
const onSubmit = async () => {
  // 验证表单
  try {
    await formRef.value.validate();
  } catch (error) {
    return;
  }

  // 验证房间是否已选择
  if (!form.roomId || form.roomId === 0) {
    showToast("请选择房间");
    return;
  }

  submitting.value = true;
  showLoadingToast({
    message: "提交中...",
    forbidClick: true,
    duration: 0
  });

  try {
    const payload: RepairSubmitPayload = {
      roomId: form.roomId,
      title: form.title,
      description: form.description,
      priority: form.priority,
      appointmentTime: form.appointmentTime || undefined,
      contactPhone: form.contactPhone || undefined,
      attachmentUrls: attachmentUrls.value
    };

    // 使用状态管理模块提交报修
    await repairStore.submitRepairAction(payload);
    closeToast();
    showToast("提交成功");

    // 跳转到报修列表页
    router.replace("/repair/list");
  } catch (error) {
    closeToast();
    console.error("提交报修失败:", error);
    showToast("提交失败");
  } finally {
    submitting.value = false;
  }
};

// 返回上一页
const onClickLeft = () => {
  router.back();
};

// 房间选择点击事件
const onRoomClick = () => {
  // 如果房间列表为空，先尝试重新加载
  if (roomColumns.value.length === 0) {
    fetchRoomList();
  }
  showRoomPicker.value = true;
};

// 初始化
onMounted(async () => {
  // 获取房间列表
  await fetchRoomList();

  // 从路由参数获取房间号（如果是从房间详情页进入）
  const roomNumber = route.query.roomNumber;
  if (roomNumber) {
    form.roomNumber = String(roomNumber);
    // 根据房间号查找房间名称
    const room = roomColumns.value.find(
      item => item.value === String(roomNumber)
    );
    if (room) {
      form.roomName = room.text;
      // 同时设置roomId
      form.roomId = room.roomId;
    }
  }

  // 预填用户手机号
  if (userStore.userInfo) {
    // 这里应该从用户信息中获取手机号
    // form.contactPhone = userStore.userInfo.phone;
  }
});
</script>

<style scoped lang="less">
.repair-submit-container {
  min-height: 100vh;
  background: var(--gradient-bg-light);
}

:global(.dark) {
  .repair-submit-container {
    background: var(--gradient-bg-dark);
  }
}
</style>