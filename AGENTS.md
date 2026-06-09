# AGENTS.md

This file provides guidance to Qoder (qoder.com) when working with code in this repository.

## 项目概述

"易选好寓" 租房平台 H5 移动端应用，基于 Vue 3 + TypeScript + Vite 4 构建。提供房源浏览、搜索、AI 对话助手、预约看房、租约管理、账单、报修等功能。

## 常用命令

```bash
pnpm dev          # 启动开发服务 (localhost)
pnpm build        # 生产构建
pnpm preview      # 预览构建产物
pnpm type-check   # TypeScript 类型检查 (vue-tsc --noEmit)
pnpm lint         # ESLint 检查并自动修复
```

项目无测试框架配置，不运行测试命令。

## 架构要点

### 路由体系

- 使用 **Hash 路由** (`createWebHashHistory`)
- 所有页面挂载在 `Layout` 组件下，Layout 包含 `NavBar` + `keep-alive RouterView` + `Tabbar`
- 路由分两组：`tabBarRoutes.ts`（底部导航页）和 `otherRoutes.ts`（功能页）
- **路由守卫**：全局前置守卫处理登录鉴权（token 白名单机制）、keep-alive 缓存注册、页面标题设置
- **缓存机制**：`cachedView` store 管理 keep-alive include 列表，组件 `name` 必须与路由 `name` 一致才能缓存；`meta.noCache: true` 禁用缓存

### HTTP 层

- `src/utils/http/index.ts` 封装 Axios，导出 `http.get/post/put/delete` 泛型方法
- 响应统一格式：`{ code: number, message: string, data: T }`（见 `ResultData<T>`）
- 请求拦截器自动附加 `access-token` header
- 响应拦截器处理登录失效（code 305/501/601/602 → 清除 token → 跳转登录页）和错误 toast
- 支持 `showErrorToast: false` 和 `showNProgress: true` 自定义配置
- **AI 流式接口**不走 Axios，使用原生 `fetch` + `ReadableStream`（`src/api/ai/index.ts`）
- 开发环境 baseURL 为 `/`，通过 Vite proxy 代理到后端；生产环境直接使用 `VITE_APP_BASE_URL`

### 状态管理 (Pinia)

4 个 store 模块，均启用 `pinia-plugin-persistedstate` 持久化：
- `user` — token + 用户信息，登录/登出/资料更新
- `cachedView` — keep-alive 缓存视图名称列表
- `darkMode` — 暗黑模式开关，同步 `html.dark` class 与 localStorage
- `repair` — 报修业务状态

Store 使用模式：通过 `Hook()` 后缀函数在组件外部访问（如 `useDarkModeStoreHook()`），传入 `store` 实例。

### 认证流程

- Token 存储在 user store 中（持久化到 localStorage）
- `src/utils/token.ts` 提供 `getToken/setToken/removeToken`，底层操作 user store
- 登录页支持 `redirect` 查询参数，登录后跳回原页面
- 路由白名单仅包含 `/login`

### 样式体系

三层叠加，加载顺序见 `src/styles/index.ts`：
1. **Less** (`index.less` + `mixin.less` + `variables.less`) — 全局样式与 mixin
2. **CSS 变量** (`variables.css`) — 完整的设计 token 系统（色彩/间距/圆角/阴影/字体/动画），深色模式通过 `html.dark` 选择器覆盖
3. **Tailwind CSS 3** (`tailwind.css` + `tailwind.config.js`) — 原子类，扩展了自定义 `primary` 金色系主题色、动画、工具类
4. **PostCSS vw 适配** — `cnjm-postcss-px-to-viewport`，设计稿 375px，写 `px` 自动转 `vw`

Vant 组件主题通过 CSS 变量 `--van-*` 覆盖，确保深色模式一致。

### 暗黑模式

- `darkMode` store 管理状态，通过 `html.dark` / `html.light-mode-forced` class 切换
- Layout 中 `<van-config-provider :theme>` 同步 Vant 组件主题
- 路由 `afterEach` 钩子中调用 `syncWithDOM()` 确保跨页面状态一致

### AI 助手模块

- 使用原生 `fetch` 调用流式接口 `/app/ai/test/function`，非 Axios
- 会话 ID 通过 `sessionId` 参数传递，前端使用 localStorage 管理会话生命周期
- 支持传入用户位置信息辅助对话
- 使用 `AbortSignal` 支持中断流式响应

### 组件与指令

- **SVG 图标**：放入 `src/icons/svg/`，自动注册，使用 `<svg-icon name="文件名" />`
- **Vant 组件**：`unplugin-vue-components` 自动按需引入，无需手动 import
- **自定义指令**：`src/directives/` 下所有 `.ts` 文件自动注册（排除 index.ts）
- **Setup 组件命名**：使用 `vite-plugin-vue-setup-extend`，在 `<script setup>` 标签上写 `name` 属性

### API 模块约定

`src/api/` 按业务划分目录，每个模块包含：
- `index.ts` — 接口调用函数，使用 `http.get/post/...` 封装
- `types.ts` — 请求/响应 TypeScript 类型定义

### 环境变量

- `.env.development` — 开发环境，后端代理到 `localhost:8082`
- `.env.production` — 生产环境，直连 `http://lease.atguigu.com`
- 变量前缀必须为 `VITE_` 才能暴露给客户端代码

## 代码规范

- ESLint 配置：`vue3-essential` + `typescript` + `prettier`
- 关闭了 `vue/multi-word-component-names` 规则
- Prettier 规则中 `endOfLine: "auto"` 避免跨平台换行报错
- Git 提交强制校验 Angular 规范（Husky + Commitlint），格式：`<type>(<scope>): <subject>`
