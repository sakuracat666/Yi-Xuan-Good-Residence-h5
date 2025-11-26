# 易选好寓 - 用户端设计系统规范

> 版本: 2.0  
> 更新日期: 2024年11月  
> 设计语言: 液体玻璃效果 (Glassmorphism)

---

## 📐 设计理念

### 核心设计语言
采用**液体玻璃效果 (Glassmorphism)** 作为核心设计语言，营造现代、轻盈、高端的视觉体验。

**设计特点：**
- 🌊 **流动感**: 柔和的渐变和过渡效果
- 💎 **透明层次**: 毛玻璃模糊和半透明叠加
- ✨ **精致细节**: 微妙的光影和高光效果
- 🎯 **清晰层级**: 明确的视觉层次和信息架构

---

## 🎨 色彩系统

### 主色调 (Primary)
**金色系** - 代表品质、信任和温暖

```css
--primary-50:  #FFF8E1   /* 极浅金 - 背景高光 */
--primary-100: #FFECB3   /* 浅金 - 悬停状态 */
--primary-200: #FFE082   /* 淡金 - 次要元素 */
--primary-300: #FFD54F   /* 中金 - 辅助色 */
--primary-400: #FFCA28   /* 亮金 - 强调色 */
--primary-500: #BF9B30   /* 标准金 - 主色调 ⭐ */
--primary-600: #D4A017   /* 深金 - 渐变终点 */
--primary-700: #8D7B33   /* 暗金 - 深色模式 */
--primary-800: #6B5B2F   /* 古金 - 阴影 */
--primary-900: #4A3F21   /* 极深金 - 边框 */
```

### 中性色 (Neutral)
**灰度系** - 用于文本、背景和边框

```css
/* 浅色模式 */
--gray-50:  #FAFAFA   /* 页面背景 */
--gray-100: #F5F5F5   /* 卡片背景 */
--gray-200: #EEEEEE   /* 分割线 */
--gray-300: #E0E0E0   /* 边框 */
--gray-400: #BDBDBD   /* 禁用状态 */
--gray-500: #9E9E9E   /* 占位文字 */
--gray-600: #757575   /* 辅助文字 */
--gray-700: #616161   /* 次要文字 */
--gray-800: #424242   /* 主要文字 */
--gray-900: #212121   /* 标题文字 */

/* 深色模式 */
--dark-50:  #2A2A2A   /* 卡片背景 */
--dark-100: #1A1A1A   /* 次级背景 */
--dark-200: #121212   /* 主背景 */
--dark-300: #0A0A0A   /* 深层背景 */
```

### 功能色 (Semantic)
**状态指示色**

```css
--success: #52C41A   /* 成功 - 绿色 */
--warning: #FAAD14   /* 警告 - 橙色 */
--error:   #FF4D4F   /* 错误 - 红色 */
--info:    #1890FF   /* 信息 - 蓝色 */
```

### 渐变色 (Gradients)

```css
/* 主品牌渐变 */
--gradient-primary: linear-gradient(135deg, #BF9B30 0%, #D4A017 100%);

/* 页面背景渐变 - 浅色模式 */
--gradient-bg-light: linear-gradient(135deg, #FFF8E1 0%, #FFFFFF 100%);

/* 页面背景渐变 - 深色模式 */
--gradient-bg-dark: linear-gradient(135deg, #121212 0%, #1A1A1A 100%);

/* 玻璃效果渐变 */
--gradient-glass: linear-gradient(135deg, 
  rgba(255, 255, 255, 0.1) 0%, 
  rgba(255, 255, 255, 0.05) 100%
);
```

---

## 📝 字体系统

### 字体家族

```css
--font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', 
                    'PingFang SC', 'Hiragino Sans GB', 
                    'Microsoft YaHei', 'Helvetica Neue', 
                    Helvetica, Arial, sans-serif;

--font-family-mono: 'SF Mono', Monaco, 'Cascadia Code', 
                    'Roboto Mono', Consolas, 'Courier New', monospace;
```

### 字体层级

| 层级 | 大小 | 行高 | 字重 | 用途 | CSS类名 |
|------|------|------|------|------|---------|
| H1 | 32px | 40px | 700 | 页面主标题 | `.text-h1` |
| H2 | 28px | 36px | 700 | 区块标题 | `.text-h2` |
| H3 | 24px | 32px | 600 | 卡片标题 | `.text-h3` |
| H4 | 20px | 28px | 600 | 小标题 | `.text-h4` |
| H5 | 18px | 26px | 500 | 次级标题 | `.text-h5` |
| Body L | 16px | 24px | 400 | 大号正文 | `.text-body-lg` |
| Body M | 14px | 22px | 400 | 标准正文 | `.text-body` |
| Body S | 12px | 20px | 400 | 小号正文 | `.text-body-sm` |
| Caption | 12px | 18px | 400 | 辅助说明 | `.text-caption` |
| Overline | 10px | 16px | 500 | 标签文字 | `.text-overline` |

### 字重规范

```css
--font-weight-light:   300   /* 轻量 - 装饰性文字 */
--font-weight-regular: 400   /* 常规 - 正文 */
--font-weight-medium:  500   /* 中等 - 强调 */
--font-weight-semibold: 600  /* 半粗 - 小标题 */
--font-weight-bold:    700   /* 粗体 - 标题 */
```

---

## 📏 间距系统

### 基础间距单位

采用 **8px 基准网格系统**，确保视觉一致性。

```css
--spacing-0:   0px     /* 无间距 */
--spacing-1:   4px     /* 超小 - 图标与文字 */
--spacing-2:   8px     /* 小 - 紧密元素 */
--spacing-3:   12px    /* 中小 - 表单元素 */
--spacing-4:   16px    /* 中 - 标准间距 ⭐ */
--spacing-5:   20px    /* 中大 - 卡片内边距 */
--spacing-6:   24px    /* 大 - 区块间距 */
--spacing-8:   32px    /* 超大 - 页面边距 */
--spacing-10:  40px    /* 巨大 - 分区间距 */
--spacing-12:  48px    /* 特大 - 页面顶部 */
--spacing-16:  64px    /* 极大 - 特殊场景 */
```

### 组件内边距规范

| 组件类型 | 内边距 | 说明 |
|---------|--------|------|
| 按钮 - 小 | 8px 16px | 次要操作 |
| 按钮 - 中 | 12px 24px | 标准按钮 |
| 按钮 - 大 | 16px 32px | 主要操作 |
| 卡片 | 16px | 标准卡片 |
| 卡片 - 大 | 20px | 重要卡片 |
| 输入框 | 12px 16px | 表单输入 |
| 对话框 | 24px | 弹窗内容 |

---

## 🔲 圆角系统

### 圆角规范

```css
--radius-none: 0px      /* 无圆角 - 特殊场景 */
--radius-sm:   4px      /* 小 - 标签、徽章 */
--radius-md:   8px      /* 中 - 按钮、输入框 ⭐ */
--radius-lg:   12px     /* 大 - 卡片 */
--radius-xl:   16px     /* 超大 - 弹窗 */
--radius-2xl:  20px     /* 特大 - 大卡片 */
--radius-3xl:  24px     /* 巨大 - 特殊容器 */
--radius-full: 9999px   /* 圆形 - 头像、徽章 */
```

### 组件圆角映射

| 组件 | 圆角值 | 说明 |
|------|--------|------|
| 按钮 | 8px | 标准按钮 |
| 按钮 - 圆角 | 9999px | 圆角按钮 |
| 输入框 | 8px | 表单输入 |
| 卡片 | 12px | 内容卡片 |
| 弹窗 | 16px | 对话框 |
| 底部抽屉 | 20px 20px 0 0 | 顶部圆角 |
| 标签 | 6px | 小标签 |
| 头像 | 9999px | 圆形头像 |

---

## 🌓 阴影系统

### 阴影层级

```css
/* 浅色模式阴影 */
--shadow-xs:  0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-sm:  0 1px 3px rgba(0, 0, 0, 0.1);
--shadow-md:  0 2px 8px rgba(0, 0, 0, 0.1);
--shadow-lg:  0 4px 16px rgba(0, 0, 0, 0.12);
--shadow-xl:  0 8px 32px rgba(0, 0, 0, 0.15);
--shadow-2xl: 0 16px 48px rgba(0, 0, 0, 0.2);

/* 深色模式阴影 */
--shadow-dark-sm:  0 1px 3px rgba(0, 0, 0, 0.3);
--shadow-dark-md:  0 2px 8px rgba(0, 0, 0, 0.4);
--shadow-dark-lg:  0 4px 16px rgba(0, 0, 0, 0.5);
--shadow-dark-xl:  0 8px 32px rgba(0, 0, 0, 0.6);

/* 品牌色阴影 */
--shadow-primary:    0 4px 16px rgba(191, 155, 48, 0.3);
--shadow-primary-lg: 0 8px 32px rgba(191, 155, 48, 0.4);
```

### 使用场景

| 阴影层级 | 使用场景 | 示例 |
|---------|---------|------|
| xs | 微妙分隔 | 分割线 |
| sm | 轻微悬浮 | 标签、徽章 |
| md | 标准卡片 | 内容卡片 |
| lg | 悬浮卡片 | hover状态 |
| xl | 弹出层 | 对话框、抽屉 |
| 2xl | 模态层 | 全屏弹窗 |

---

## 💧 玻璃效果 (Glassmorphism)

### 核心属性

```css
.glass-effect {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

/* 深色模式 */
.glass-effect-dark {
  background: rgba(42, 42, 42, 0.8);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(191, 155, 48, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
}
```

### 玻璃效果变体

```css
/* 轻量玻璃 - 用于次要元素 */
.glass-light {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(5px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* 标准玻璃 - 用于卡片 */
.glass-standard {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* 重量玻璃 - 用于重要容器 */
.glass-heavy {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}
```

---

## 🎬 动画系统

### 过渡时长

```css
--duration-instant: 100ms   /* 即时反馈 */
--duration-fast:    200ms   /* 快速过渡 */
--duration-normal:  300ms   /* 标准过渡 ⭐ */
--duration-slow:    500ms   /* 慢速过渡 */
--duration-slower:  700ms   /* 更慢过渡 */
```

### 缓动函数

```css
--ease-linear:     linear
--ease-in:         cubic-bezier(0.4, 0, 1, 1)
--ease-out:        cubic-bezier(0, 0, 0.2, 1)
--ease-in-out:     cubic-bezier(0.4, 0, 0.2, 1)
--ease-bounce:     cubic-bezier(0.68, -0.55, 0.265, 1.55)
--ease-smooth:     cubic-bezier(0.25, 0.46, 0.45, 0.94)
```

### 预定义动画

```css
/* 淡入 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 向上滑入 */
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

/* 缩放进入 */
@keyframes scaleIn {
  from { 
    transform: scale(0.9); 
    opacity: 0; 
  }
  to { 
    transform: scale(1); 
    opacity: 1; 
  }
}

/* 脉冲效果 */
@keyframes pulse {
  0%, 100% { 
    opacity: 1; 
    transform: scale(1); 
  }
  50% { 
    opacity: 0.8; 
    transform: scale(1.05); 
  }
}

/* 光泽流动 */
@keyframes shimmer {
  0% { background-position: -200% center; }
  100% { background-position: 200% center; }
}
```

---

## 🎯 组件规范

### 按钮 (Button)

#### 尺寸规范
- **小型**: 高度 32px, 内边距 8px 16px, 字号 12px
- **中型**: 高度 40px, 内边距 12px 24px, 字号 14px ⭐
- **大型**: 高度 48px, 内边距 16px 32px, 字号 16px

#### 样式变体
- **主要按钮**: 金色渐变背景, 白色文字
- **次要按钮**: 透明背景, 金色边框, 金色文字
- **文字按钮**: 无背景, 无边框, 金色文字
- **危险按钮**: 红色背景, 白色文字

#### 状态样式
```css
/* 默认 */
.btn-primary {
  background: var(--gradient-primary);
  color: #fff;
  border: none;
  transition: all 0.3s ease;
}

/* 悬停 */
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-primary-lg);
}

/* 激活 */
.btn-primary:active {
  transform: translateY(0);
  box-shadow: var(--shadow-primary);
}

/* 禁用 */
.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}
```

### 卡片 (Card)

#### 基础样式
```css
.card {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: var(--radius-lg);
  padding: var(--spacing-4);
  border: 1px solid rgba(191, 155, 48, 0.1);
  box-shadow: var(--shadow-md);
  transition: all 0.3s ease;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: rgba(191, 155, 48, 0.3);
}
```

### 输入框 (Input)

#### 基础样式
```css
.input {
  height: 44px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--gray-300);
  background: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  transition: all 0.3s ease;
}

.input:focus {
  outline: none;
  border-color: var(--primary-500);
  box-shadow: 0 0 0 3px rgba(191, 155, 48, 0.1);
  background: #fff;
}
```

---

## 📱 响应式断点

```css
--breakpoint-xs:  375px   /* 小屏手机 */
--breakpoint-sm:  640px   /* 大屏手机 */
--breakpoint-md:  768px   /* 平板竖屏 */
--breakpoint-lg:  1024px  /* 平板横屏 */
--breakpoint-xl:  1280px  /* 小桌面 */
--breakpoint-2xl: 1536px  /* 大桌面 */
```

### 响应式策略
- **移动优先**: 默认样式针对移动端
- **渐进增强**: 大屏幕逐步添加功能
- **触控优化**: 最小点击区域 44x44px

---

## ♿ 无障碍规范

### 对比度要求
- **正文文字**: 最小对比度 4.5:1
- **大号文字**: 最小对比度 3:1
- **图标按钮**: 最小对比度 3:1

### 焦点指示
```css
:focus-visible {
  outline: 2px solid var(--primary-500);
  outline-offset: 2px;
}
```

### 语义化HTML
- 使用正确的HTML标签
- 添加ARIA属性
- 提供替代文本

---

## 🌙 深色模式

### 切换策略
- 自动检测系统偏好
- 用户手动切换
- 记住用户选择

### 颜色适配
```css
/* 浅色模式 */
:root {
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F5F5;
  --text-primary: #212121;
  --text-secondary: #757575;
}

/* 深色模式 */
:root.dark {
  --bg-primary: #121212;
  --bg-secondary: #1A1A1A;
  --text-primary: #F5F5F5;
  --text-secondary: #CCCCCC;
}
```

---

## 📦 组件库清单

### 基础组件
- [x] Button - 按钮
- [x] Input - 输入框
- [x] Card - 卡片
- [x] Tag - 标签
- [x] Badge - 徽章
- [x] Avatar - 头像
- [x] Icon - 图标

### 表单组件
- [x] Form - 表单
- [x] Field - 字段
- [x] Checkbox - 复选框
- [x] Radio - 单选框
- [x] Switch - 开关
- [x] Slider - 滑块
- [x] DatePicker - 日期选择

### 数据展示
- [x] List - 列表
- [x] Grid - 网格
- [x] Table - 表格
- [x] Empty - 空状态
- [x] Skeleton - 骨架屏
- [x] Image - 图片

### 反馈组件
- [x] Toast - 轻提示
- [x] Dialog - 对话框
- [x] ActionSheet - 动作面板
- [x] Loading - 加载
- [x] Progress - 进度条

### 导航组件
- [x] NavBar - 导航栏
- [x] TabBar - 标签栏
- [x] Tabs - 标签页
- [x] Sidebar - 侧边栏

---

## 🎨 设计资源

### Figma设计文件
- 设计系统组件库
- 页面高保真原型
- 交互演示原型

### 开发资源
- CSS变量定义文件
- 组件样式库
- 动画效果库
- 图标资源

---

## 📊 性能指标

### 加载性能
- **首屏加载**: < 2s
- **交互就绪**: < 3s
- **完全加载**: < 5s

### 动画性能
- **帧率**: 保持 60fps
- **动画时长**: 200-500ms
- **避免**: layout thrashing

### 资源优化
- **图片**: WebP格式, 懒加载
- **字体**: 子集化, 预加载
- **CSS**: 压缩, 按需加载

---

## 🔄 版本更新日志

### v2.0 (2024-11)
- ✨ 采用液体玻璃效果设计语言
- 🎨 全新色彩系统和字体层级
- 💫 优化动画和微交互
- 🌙 完善深色模式支持
- 📱 增强响应式适配

### v1.0 (2024-06)
- 🎉 初始版本发布
- 📦 基础组件库
- 🎨 基础设计规范

---

## 📞 联系方式

如有设计相关问题，请联系设计团队。

**设计系统维护**: 前端开发团队  
**最后更新**: 2024年11月
