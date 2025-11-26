# 样式指南（AI 助手）

## 设计令牌（Design Tokens）
- 颜色
  - 品牌渐变：`--brand-gradient-start: #BF9B30`，`--brand-gradient-end: #D4A017`
  - 背景渐变：`--bg-gradient-start: #F8F9FA`，`--bg-gradient-end: #E9ECEF`
  - 中性色阶：`--neutral-50 ... --neutral-900`
  - 深色映射：同名变量在 `html.dark` 下覆盖
- 圆角
  - `--border-radius-sm: 4px`，`--border-radius-md: 8px`，`--border-radius-lg: 12px`，`--border-radius-xl: 16px`
- 阴影
  - `--shadow-sm/md/lg/xl`，深色模式增强透明度
- 过渡
  - `--transition-fast/normal/slow`

## 使用规范
- 背景
  - 页面：`bg-gradient-page`（Tailwind 工具类）或 CSS 变量渐变
  - 品牌元素：`bg-gradient-brand` / `text-gradient-brand`
- 消息气泡
  - 用户使用品牌渐变，助手使用浅色中性渐变
- 输入区
  - 背景与边框对比清晰；聚焦提升层级并显示 `input-decoration`

## Tailwind 扩展
- 工具类
  - `.text-gradient-brand` / `.bg-gradient-brand` / `.bg-gradient-page`
- 断点
  - `xs/sm/md/lg/xl/2xl` 与全局 `px->vw` 转换配合
- 动画
  - `fade-in/slide-up/scale-in/bounce-soft/pulse-slow` 等

## 暗黑模式
- 根节点类：`html.dark`
- `van-config-provider` 与 CSS 变量配合

## 排版建议
- 正文：`15–16px`，行高 `1.6–1.8`
- 标题：`20–32px`（根据层级），采用渐变文本强调
- 行长：移动端 24–32 汉字，桌面端 60–80 字符

## 对比度与无障碍
- 文本对比度：≥ 4.5:1
- 焦点可见：按钮/输入聚焦轮廓或阴影提升
- 动效克制：`prefers-reduced-motion` 时降级

## 代码实践
- 优先使用项目现有变量与工具类
- 样式尽量以 CSS 变量 + Tailwind 组合，Less 用于局部精细控制
- 所有新增函数保留中文函数级注释（JSDoc 风格）

## 预览与测试
- 路由：`/#/aiAssistantPreview`
- 测试矩阵：移动端（主流机型）、平板、桌面分辨率；深色/浅色；降低动画偏好
