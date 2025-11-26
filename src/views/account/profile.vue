<template>
  <div class="account-profile-page">
    <van-cell-group inset>
      <van-cell title="头像">
        <template #value>
          <div class="avatar-edit-wrapper">
            <van-image
              round
              width="48px"
              height="48px"
              :src="
                avatarPreviewUrl ||
                userStore.userInfo?.avatarUrl ||
                defaultAvatarUrl
              "
            />
            <van-uploader
              v-model="avatarFileList"
              :after-read="onAvatarAfterRead"
              :max-count="1"
              :max-size="5 * 1024 * 1024"
              :preview-image="false"
              upload-text="更换"
            />
          </div>
        </template>
      </van-cell>
      <van-field v-model="form.phone" label="手机号" readonly />
      <van-field
        v-model="form.nickname"
        label="昵称"
        placeholder="请输入昵称"
        maxlength="20"
        show-word-limit
      />
      <van-field
        label="性别"
        v-model="genderLabel"
        is-link
        readonly
        @click="showGenderPicker = true"
      />
      <van-field
        v-model="form.signature"
        label="个性签名"
        type="textarea"
        rows="2"
        autosize
        maxlength="200"
        show-word-limit
        placeholder="可以简单写一句自己的介绍"
      />
    </van-cell-group>

    <van-popup v-model:show="showGenderPicker" position="bottom" round>
      <van-picker
        :columns="genderColumns"
        @confirm="onGenderConfirm"
        @cancel="showGenderPicker = false"
      />
    </van-popup>

    <div class="save-btn-wrapper">
      <van-button type="primary" block round :loading="saving" @click="onSave">
        保存资料
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts" name="AccountProfile">
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { showToast } from "vant";
import { useUserStore } from "@/store/modules/user";
import { updateUserProfile, uploadAvatar } from "@/api/user";
import defaultAvatarUrl from "../../../public/favicon.ico";

const router = useRouter();
const userStore = useUserStore();

interface ProfileForm {
  nickname: string;
  gender: number;
  signature: string;
  phone: string;
}

const form = reactive<ProfileForm>({
  nickname: "",
  gender: 0,
  signature: "",
  phone: ""
});

const showGenderPicker = ref(false);
const saving = ref(false);

// 头像预览地址
const avatarPreviewUrl = ref<string>("");
// 头像上传文件列表
const avatarFileList = ref<any[]>([]);

const genderColumns = [
  { text: "保密", value: 0 },
  { text: "男", value: 1 },
  { text: "女", value: 2 }
];

/**
 * 性别展示标签计算
 * 根据当前选择的性别值匹配文案，确保类型一致
 */
const genderLabel = computed(() => {
  const current = Number(form.gender);
  const item = genderColumns.find(c => c.value === current);
  return item ? item.text : "保密";
});

// 初始化表单数据，来自全局用户 store
/**
 * 初始化表单数据
 * 从全局用户信息填充，并统一性别值为数字类型
 */
const initForm = () => {
  const info = userStore.userInfo;
  form.nickname = info?.nickname || "";
  form.gender = Number(info?.gender ?? 0);
  form.signature = info?.signature || "";
  form.phone = info?.phone || "";
  avatarPreviewUrl.value = info?.avatarUrl || "";
};

/**
 * 性别选择确认回调
 * 兼容 Vant 4 的 confirm 事件入参结构，正确提取选择值
 */
const onGenderConfirm = (payload: {
  selectedOptions: Array<{ text: string; value: number }>;
  selectedValues: Array<number | string>;
  selectedIndexes?: Array<number>;
}) => {
  const value = payload?.selectedValues?.[0];
  form.gender = Number(value);
  showGenderPicker.value = false;
};

// 保存资料到后端，提交昵称、性别、个性签名及头像
const onSave = async () => {
  if (!form.nickname.trim()) {
    showToast("昵称不能为空");
    return;
  }
  if (form.nickname.length > 20) {
    showToast("昵称长度不能超过20个字符");
    return;
  }
  if (form.signature && form.signature.length > 200) {
    showToast("个性签名不能超过200个字符");
    return;
  }

  saving.value = true;
  try {
    await updateUserProfile({
      nickname: form.nickname.trim(),
      gender: form.gender,
      signature: form.signature?.trim(),
      avatarUrl: avatarPreviewUrl.value || undefined
    });
    await userStore.GetInfoAction();
    showToast("资料已更新");
    router.back();
  } catch (error) {
    showToast("更新失败，请稍后重试");
  } finally {
    saving.value = false;
  }
};

// 头像文件上传完成回调，调用上传接口并更新本地预览地址
const onAvatarAfterRead = async (file: any) => {
  try {
    const formData = new FormData();
    formData.append("file", file.file as File);
    const { data } = await uploadAvatar(formData);
    avatarPreviewUrl.value = data;
    showToast("头像上传成功");
  } catch (error) {
    showToast("头像上传失败，请稍后重试");
  } finally {
    avatarFileList.value = [];
  }
};

onMounted(() => {
  initForm();
});
</script>

<style scoped lang="less">
.account-profile-page {
  min-height: 100vh;
  background: var(--gradient-bg-light);
  padding: var(--spacing-md);
  padding-bottom: calc(var(--spacing-xxl) * 2);
  box-sizing: border-box;

  :root.dark & {
    background: var(--gradient-bg-dark);
  }
}

.save-btn-wrapper {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(16px);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08);

  :root.dark & {
    background: rgba(18, 18, 18, 0.96);
  }
}
</style>
