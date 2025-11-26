# AI 助手组件设计规范

## 总览
- 适用范围：`rentHouseH5/src/views/aiAssistant/aiAssistant.vue`
- 设计原则：简约扁平化、柔和渐变、圆角统一、层次清晰、动效克制
- 主题适配：深色/浅色模式全覆盖，颜色对比度符合可访问性要求

## 组成与结构
- 顶部栏：装饰条 + 标题/头像（可选）
- 内容区：历史消息列表（用户/助手），分组时间戳
- 输入区：文本域 + 发送/停止按钮 + 快捷入口（预设问题）

## 消息气泡（Message Bubble）
- 用户消息
  - 背景：`linear-gradient(135deg, var(--brand-gradient-start), var(--brand-gradient-end))`
  - 文本颜色：`#2c2c2c`
  - 圆角：`var(--border-radius-lg) var(--border-radius-lg) 8px var(--border-radius-lg)`
  - 阴影：`var(--shadow-md)`
- AI 消息
  - 背景：`linear-gradient(135deg, var(--color-background-3), var(--color-block-background))`
  - 文本颜色：`#2c2c2c`（深色模式 `#f5f5f5`）
  - 圆角：`var(--border-radius-lg) var(--border-radius-lg) var(--border-radius-lg) 8px`
  - 阴影：`var(--shadow-sm)`
- 排版
  - 字号：`15px`，行高 `1.6–1.7`
  - 最大宽度：移动端 `75–85%`，桌面端 `640–760px`

## 输入区（Composer）
- 背景：`linear-gradient(180deg, var(--bg-gradient-start), var(--bg-gradient-end))`
- 文本域：透明背景，内边距 `18px 24px`
- 发送按钮
  - 背景：品牌渐变；`hover` 轻微放大（`scale(1.05)`）
  - 禁用：对比度保留，阴影移除
- 停止按钮：红色渐变，交互与发送一致

## 快捷入口（Quick Actions）
- 位置：输入区顶部
- 形式：按钮组（`van-button size=small`）
- 交互：点击填充文案，可直接发送（可配置）

## 动效与过渡
- 全局过渡：`--transition-fast/normal/slow`
- 入场：`fadeInUp`；加载/思考：`pulse`、`statusPulse`
- 遵循 `prefers-reduced-motion` 降低动效强度

## 可访问性（A11y）
- Live Region：流式文本容器 `aria-live="polite" aria-atomic="true"`
- 状态提示：`role="status" aria-live="polite"`
- 按钮：添加 `aria-label`
- 键盘：`Enter` 发送、`Esc` 停止
- 对比度：正文/背景 ≥ 4.5:1；交互元素 ≥ 3:1

## 深色模式
- 根节点切换 `html.dark`
- 渐变变量在暗色下保持品牌识别与足够对比度

## 错误与中断
- 中断：在助手最后一条消息尾部追加“对话已停止。”
- 失败：`toast` 提示 + 恢复可交互状态

---

## 组件接口（预览页）
- 路由：`/#/aiAssistantPreview`
- 用途：展示视觉和交互效果，非真实接口调用
