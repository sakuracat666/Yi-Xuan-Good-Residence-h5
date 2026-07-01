# 易选好寓 H5

基于 Vue 3 + TypeScript + Vite 构建的移动端租房平台，提供房源浏览、搜索、AI 助手、预约看房、租约管理、账单查询、报修等核心功能。


# 前后端代码地址
后端地址：https://github.com/sakuracat666/Yi-Xuan-Good-Residence

前端管理端地址：https://github.com/sakuracat666/Yi-Xuan-Good-Residence-web

前端用户端地址：https://github.com/sakuracat666/Yi-Xuan-Good-Residence-h5


## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 (Composition API) |
| 语言 | TypeScript |
| 构建 | Vite 4 |
| UI 组件库 | Vant 4 (按需自动引入) |
| 状态管理 | Pinia + 持久化插件 |
| 路由 | Vue Router 4 |
| CSS 方案 | Tailwind CSS 3 + Less + vw 视口适配 |
| HTTP | Axios |
| 地图 | 高德地图 (`@amap/amap-jsapi-loader`) |

## 快速开始

要求 Node >= 16，推荐使用 pnpm 包管理器。

```bash
# 安装依赖
pnpm install

# 启动开发服务
pnpm dev

# 构建生产版本
pnpm build

# 预览构建产物
pnpm preview

# 类型检查
pnpm type-check

# ESLint 检查并修复
pnpm lint
```

## 环境变量

| 变量名 | 说明 | 开发环境 | 生产环境 |
|--------|------|----------|----------|
| `VITE_APP_NODE_ENV` | 运行环境 | `development` | `production` |
| `VITE_API_TITLE` | 项目标题 | 易选好寓 | 易选好寓 |
| `VITE_APP_BASE_URL` | 后端接口地址 | `http://localhost:8082` | `http://lease.atguigu.com` |
| `VITE_ENABLE_ERUDA` | 移动端调试面板 | `true` | - |

开发环境下通过 Vite proxy 将 `/app` 前缀的请求代理到 `VITE_APP_BASE_URL`。

## 项目架构

```
src/
├── api/              # 按业务模块划分的接口层（user/bill/repair/search/ai/payment/favorites/template）
├── assets/           # 静态资源
├── components/       # 通用组件（RoomCard/ApartmentCard/SearchBar/GlassCard/NavBar/Tabbar 等）
├── composables/      # 组合式函数（收藏同步、地理位置等）
├── config/           # 全局配置
├── directives/       # 自定义指令
├── enums/            # 枚举与常量
├── hooks/            # 业务 hooks（地图、收藏、暗黑模式、登录跳转等）
├── icons/svg/        # SVG 图标（自动注册为 <svg-icon> 组件）
├── layout/           # 全局布局组件（包含 Tabbar）
├── router/           # 路由配置
│   ├── index.ts      # 路由实例 & 全局守卫
│   ├── tabBarRoutes  # 底部 Tab 页路由
│   └── otherRoutes   # 其他页面路由
├── store/modules/    # Pinia 状态模块
├── styles/           # 全局样式（Tailwind + Less 变量 + CSS 变量）
├── utils/            # 工具函数（HTTP 封装、Token 管理、校验等）
└── views/            # 页面视图
```

## 页面模块

**TabBar 页面（底部导航）：**

| 页面 | 路径 | 说明 |
|------|------|------|
| 首页 | `/home` | 房源推荐与展示 |
| 找房 | `/search` | 搜索与筛选房源 |
| AI 助手 | `/aiAssistant` | AI 对话式找房 |
| 我的收藏 | `/myRoom` | 收藏的房源列表 |
| 个人中心 | `/userCenter` | 用户信息与功能入口 |

**功能页面：**
- 房间详情 / 公寓详情
- 预约看房 / 我的预约
- 我的租约 / 租约详情
- 我的账单 / 账单明细
- 报修（列表 / 详情 / 提交）
- 浏览历史
- 账号与资料设置

## 开发约定

### 路由与组件缓存

组件默认开启 `keep-alive` 缓存。如需关闭缓存，在路由 `meta.noCache` 设为 `true`。

**重要：** 组件的 `name` 属性必须与路由 `name` 完全一致，才能正确缓存：

```vue
<!-- src/views/about/index.vue -->
<script setup lang="ts" name="About">
	// 使用了 `vite-plugin-vue-setup-extend` 插件，可在 `setup` 语法糖标签上添加 `name` 属性为组件命名
</script>

<template>
  <div>about</div>
</template>
```

```ts
// router 中对应
{ name: "About", path: "/about", ... }
```

### 路由 meta 参数

| 字段 | 类型 | 说明 |
|------|------|------|
| `title` | `string` | 页面标题（自动设置到 document.title） |
| `icon` | `string` | TabBar 图标（Vant icon 名称） |
| `noCache` | `boolean` | 是否禁用缓存，默认 `false` |
| `isShowNavBar` | `boolean` | 是否显示顶部导航栏，默认 `false` |

### SVG 图标

1. 将 `.svg` 文件放入 `src/icons/svg/` 目录
2. 在模板中使用 `<svg-icon name="文件名" />`，无需手动注册

### Vant 组件

通过 `unplugin-vue-components` 自动按需引入，直接在模板中使用即可，无需手动 import。

### 视口适配

基于 `cnjm-postcss-px-to-viewport`，设计稿宽度 375px。编写样式时直接使用 `px` 单位，构建时自动转换为 `vw`。

### Tailwind CSS

项目扩展了自定义主题色（`primary-*` 金色系）、阴影、动画和工具类。自定义工具类示例：

- `text-gradient-primary` — 主色渐变文字
- `bg-gradient-primary` — 主色渐变背景
- `bg-gradient-brand` — 品牌渐变背景（使用 CSS 变量）
- `backdrop-blur-light` — 毛玻璃效果
- `safe-area-top` / `safe-area-bottom` — 安全区域适配

### Git 提交规范

使用 Husky + Commitlint 强制 [Angular 规范](https://github.com/conventional-changelog/conventional-changelog/tree/master/packages/conventional-changelog-angular)：

```
<type>(<scope>): <subject>

# 示例
feat(search): 新增地图找房功能
fix(bill): 修复账单列表分页异常
```

支持的 type：`feat` / `fix` / `style` / `perf` / `refactor` / `revert` / `test` / `docs` / `chore` / `workflow` / `ci` / `types` / `wip`

## API 文档

- 前台接口文档：http://139.198.127.41:8081/doc.html
- 后台接口文档：http://139.198.127.41:8080/doc.html

## License

[MIT](LICENSE)
