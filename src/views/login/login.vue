<template>
  <div class="login-container">
    <!-- 顶部装饰 -->
    <div class="login-header">
      <div class="header-decoration"></div>
    </div>

    <!-- Logo区域 -->
    <div class="logo-section">
      <div class="logo-container">
        <van-image
          round
          width="80px"
          height="80px"
          :src="defaultAvatarUrl"
          class="logo-image"
        />
        <div class="logo-glow"></div>
      </div>
      <h1 class="app-title">易选好寓</h1>
      <p class="app-subtitle">让租房变得更简单</p>
    </div>

    <!-- 表单区域 -->
    <div class="form-section">
      <van-form ref="formRef" class="login-form">
        <div class="form-container">
          <!-- 手机号输入 -->
          <div class="input-group">
            <div class="input-label">
              <van-icon name="phone-o" size="16" />
              <span>手机号</span>
            </div>
            <van-field
              v-model.trim="loginInfo.phone"
              name="phone"
              type="tel"
              autocomplete="off"
              placeholder="请输入手机号"
              class="custom-field"
              :rules="[
                {
                  required: true,
                  pattern: /^1([3589]\d|4[5-9]|6[1-2,4-7]|7[0-8])\d{8}$/,
                  message: '请正确填写手机号'
                }
              ]"
            />
          </div>

          <!-- 验证码输入 -->
          <div class="input-group">
            <div class="input-label">
              <van-icon name="shield-o" size="16" />
              <span>验证码</span>
            </div>
            <van-field
              v-model.trim="loginInfo.code"
              name="code"
              placeholder="请输入验证码"
              type="digit"
              maxlength="6"
              autocomplete="off"
              class="custom-field"
              :rules="[
                {
                  required: true,
                  pattern: /^\d{6}$/,
                  message: '请正确填写验证码'
                }
              ]"
            >
              <template #button>
                <van-button
                  @click="getCodeHandle"
                  size="small"
                  type="primary"
                  :disabled="codeSendStatus"
                  class="code-btn"
                >
                  <span v-if="!codeSendStatus">发送验证码</span>
                  <van-count-down
                    v-else
                    ref="countDownRef"
                    @finish="countDownFinishHandle"
                    :time="countDown"
                    :auto-start="false"
                    format="ss"
                  >
                    <template #default="{ seconds }">
                      <span>{{ `${seconds}s` }}</span>
                    </template>
                  </van-count-down>
                </van-button>
              </template>
            </van-field>
          </div>

          <!-- 登录按钮 -->
          <div class="login-btn-container">
            <loading-button
              round
              block
              type="primary"
              native-type="submit"
              :loadingClick="onSubmitHandle"
              class="login-btn"
            >
              <van-icon name="arrow" size="16" />
              <span>立即登录</span>
            </loading-button>
          </div>
        </div>
      </van-form>
    </div>

    <!-- 底部信息 -->
    <div class="footer-section">
      <p class="footer-text">登录即表示同意用户协议和隐私政策</p>
    </div>
  </div>
</template>
<script setup lang="ts">
import defaultAvatarUrl from "../../../public/favicon.ico";
import { onMounted, ref, nextTick } from "vue";
import { useDarkModeStoreHook } from "@/store/modules/darkMode";
import { useRoute, useRouter } from "vue-router";
import { getSmsCode } from "@/api/user";
import type { CountDownInstance, FormInstance } from "vant";
import { useUserStore } from "@/store/modules/user";
import LoadingButton from "@/components/LoadingButton/LoadingButton.vue";
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const darkModeStore = useDarkModeStoreHook();
// 登录信息
const loginInfo = ref({
  phone: "18190067037",
  code: ""
});
// 表单实例
const formRef = ref<FormInstance>();
// 验证码发送状态
const codeSendStatus = ref(false);
//#region <倒计时相关>
// 倒计时时间（60秒）
const countDown = ref(60 * 1000);
const countDownRef = ref<CountDownInstance>();

/**
 * @description 开始倒计时
 */
const countDownStartHandle = () => {
  console.log("开始倒计时，设置时间为60秒");
  // 重置倒计时时间为60秒
  countDown.value = 60 * 1000;
  // 设置验证码发送状态为true
  codeSendStatus.value = true;
  console.log(
    "倒计时状态设置完成，countDown:",
    countDown.value,
    "codeSendStatus:",
    codeSendStatus.value
  );

  // 使用nextTick确保DOM更新后再启动倒计时
  nextTick(() => {
    console.log("DOM更新完成，启动倒计时组件");
    if (countDownRef.value) {
      countDownRef.value.start();
      console.log("倒计时组件已启动");
    } else {
      console.error("倒计时组件引用不存在");
    }
  });
};

/**
 * @description 重置倒计时
 */
const countDownResetHandle = () => {
  countDownRef.value?.reset();
  // 重置倒计时时间
  countDown.value = 60 * 1000;
  // 修改验证码发送状态为false
  codeSendStatus.value = false;
};

/**
 * @description 倒计时结束处理
 */
const countDownFinishHandle = () => {
  console.log("验证码倒计时结束");
  countDownResetHandle();
};
//#endregion
/**
 * @description 获取验证码处理函数
 * 验证手机号格式后发送验证码，并启动60秒倒计时
 */
const getCodeHandle = async () => {
  try {
    // 验证手机号字段
    await formRef.value?.validate("phone");

    // 开始60秒倒计时
    countDownStartHandle();

    // 发送短信验证码
    await getSmsCode({ phone: loginInfo.value.phone });

    console.log("验证码发送成功，开始60秒倒计时");
  } catch (error) {
    console.error("发送验证码失败:", error);
    // 如果发送失败，重置倒计时状态
    countDownResetHandle();
  }
};
const onSubmitHandle = async () => {
  console.log("onSubmit");
  // 验证字段
  await formRef.value?.validate();
  // 登录
  await userStore.LoginAction(loginInfo.value);

  // 登录成功后切换到浅色模式（白金色主题）
  darkModeStore.setDarkMode?.(false);

  // 跳转首页
  await router.replace(
    route.query?.redirect
      ? decodeURIComponent(route.query?.redirect as string)
      : "/"
  );
};
onMounted(() => {
  console.log("route", route);
  console.log("router-onMounted", router);

  // 登录页面默认使用深色模式（黑金色主题）
  if (!darkModeStore.darkMode) {
    darkModeStore.setDarkMode?.(true);
  }
});
</script>

<style lang="less" scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #121212 0%, #1a1a1a 100%);
  color: #f5f5f5;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.login-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;

  .header-decoration {
    height: 100%;
    background: linear-gradient(90deg, #bf9b30 0%, #d4a017 50%, #bf9b30 100%);
    background-size: 200% 100%;
    animation: gradient-flow 3s ease-in-out infinite;
  }
}

.logo-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xxl) var(--spacing-md);
  min-height: 40vh;

  .logo-container {
    position: relative;
    margin-bottom: var(--spacing-lg);

    .logo-image {
      position: relative;
      z-index: 2;
      border: 3px solid #bf9b30;
      box-shadow: 0 8px 32px rgba(191, 155, 48, 0.4);
      transition: all var(--transition-normal);

      &:hover {
        transform: scale(1.05);
        box-shadow: 0 12px 40px rgba(191, 155, 48, 0.6);
      }
    }

    .logo-glow {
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
      animation: pulse-glow 2s ease-in-out infinite;
      z-index: 1;
    }
  }

  .app-title {
    font-size: 28px;
    font-weight: 700;
    margin: 0 0 var(--spacing-sm) 0;
    background: linear-gradient(135deg, #bf9b30 0%, #d4a017 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-align: center;
  }

  .app-subtitle {
    font-size: 14px;
    color: #cccccc;
    margin: 0;
    text-align: center;
    opacity: 0.8;
  }
}

.form-section {
  flex: 1;
  padding: 0 var(--spacing-lg);

  .form-container {
    background: rgba(42, 42, 42, 0.8);
    border-radius: var(--border-radius-xl);
    padding: var(--spacing-xl);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(191, 155, 48, 0.2);
    box-shadow: var(--shadow-xl);
  }

  .input-group {
    margin-bottom: var(--spacing-lg);

    .input-label {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      margin-bottom: var(--spacing-sm);
      color: #bf9b30;
      font-size: 14px;
      font-weight: 500;
    }

    :deep(.custom-field) {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(191, 155, 48, 0.3);
      border-radius: var(--border-radius-md);
      transition: all var(--transition-normal);

      &:focus-within {
        border-color: #bf9b30;
        box-shadow: 0 0 0 2px rgba(191, 155, 48, 0.2);
        background: rgba(255, 255, 255, 0.08);
      }

      .van-field__control {
        color: #f5f5f5;
        font-size: 16px;

        &::placeholder {
          color: #999999;
        }
      }

      &::after {
        display: none;
      }
    }

    .code-btn {
      background: linear-gradient(135deg, #bf9b30 0%, #d4a017 100%);
      border: none;
      border-radius: var(--border-radius-md);
      color: #fff;
      font-weight: 500;
      transition: all var(--transition-fast);

      &:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(191, 155, 48, 0.4);
      }

      &:active:not(:disabled) {
        transform: translateY(0);
      }

      &:disabled {
        background: rgba(191, 155, 48, 0.3);
        color: rgba(255, 255, 255, 0.6);
      }

      // 倒计时数字颜色
      :deep(.van-count-down) {
        color: #000000;
        font-weight: 600;
      }
    }
  }

  .login-btn-container {
    margin-top: var(--spacing-xl);

    :deep(.login-btn) {
      height: 48px;
      background: linear-gradient(135deg, #bf9b30 0%, #d4a017 100%);
      border: none;
      border-radius: var(--border-radius-lg);
      font-size: 16px;
      font-weight: 600;
      color: #fff;
      box-shadow: 0 4px 16px rgba(191, 155, 48, 0.4);
      transition: all var(--transition-normal);

      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(191, 155, 48, 0.5);
      }

      &:active:not(:disabled) {
        transform: translateY(0);
        box-shadow: 0 2px 8px rgba(191, 155, 48, 0.3);
      }

      .van-icon {
        margin-right: var(--spacing-xs);
      }
    }
  }
}

.footer-section {
  padding: var(--spacing-lg);
  text-align: center;

  .footer-text {
    font-size: 12px;
    color: #999999;
    margin: 0;
    opacity: 0.8;
  }
}

/* 动画定义 */
@keyframes gradient-flow {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

@keyframes pulse-glow {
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

/* 浅色模式适配 */
:not(.dark) .login-container {
  background: linear-gradient(135deg, #fff8e1 0%, #ffffff 100%);
  color: #333333;

  .logo-section {
    .logo-container .logo-image {
      border-color: #bf9b30;
      box-shadow: 0 8px 32px rgba(191, 155, 48, 0.3);
    }

    .app-subtitle {
      color: #666666;
    }
  }

  .form-section .form-container {
    background: rgba(255, 255, 255, 0.9);
    border-color: rgba(191, 155, 48, 0.2);

    .input-label {
      color: #bf9b30;
    }

    :deep(.custom-field) {
      background: rgba(0, 0, 0, 0.02);
      border-color: rgba(191, 155, 48, 0.3);

      &:focus-within {
        background: rgba(0, 0, 0, 0.05);
      }

      .van-field__control {
        color: #333333;

        &::placeholder {
          color: #999999;
        }
      }
    }
  }

  .footer-section .footer-text {
    color: #666666;
  }
}
</style>

<!-- 非深色模式下的按钮样式 -->
<style lang="less" scoped>
:not(.dark) .login-container:deep(.van-button--small) {
  background-color: transparent;
  color: #bf9b30;
  border: 1px solid #bf9b30;

  /* 验证码按钮保持白色文字 */
  &.code-btn {
    color: #fff !important;

    // 倒计时数字颜色
    :deep(.van-count-down) {
      color: #ffd700; // 金黄色
      font-weight: 600;
    }
  }
}
</style>
