# 更新记录

记录模板的功能变化和需要使用者注意的调整。说明文档见 [README.md](./README.md)。

## 未发布

### 缩放集中管理

此前缩放相关处理分散在 `index.html`、`App.vue`、`variables.css` 和 `AppNavigation.vue` 中，现在统一由 `src/platform/viewport.config.ts` 按运行环境配置：普通浏览器标签页 `browser`、已安装的 PWA `standalone`、原生壳 `native`。

- `zoom` 提供 `full`、`pinch`、`none` 三档，默认值保持原有行为：Web 允许双指缩放、禁止双击放大，原生壳禁止缩放。
- `src/platform/viewport.ts` 启动时改写 viewport meta，并在 `<html>` 写入 `data-display`、`data-zoom`、`data-input-zoom-guard`。`src/theme/viewport.css` 根据这些属性设置 `touch-action`、输入框字号和浏览器标签页的安全区。
- `none` 模式下额外拦截 Safari 的手势事件，因为 Safari 会忽略 `user-scalable=no`。
- `capacitor.config.ts` 读取同一份策略设置原生 WebView 的 `zoomEnabled`。
- 输入框 16px 字号保护的优先级高于组件样式，组件设置更小的字号不会再引起 iOS 聚焦时放大页面。
- `AppNavigation.vue` 不再单独设置 `touch-action`。`App.vue` 中的 `app-browser` 类改为 `<html>` 上的 `data-display="browser"`。

### 软键盘

- 新增 `@capacitor/keyboard`。原生壳改用插件的原生键盘事件，iOS 的 WebView 会缩到键盘上方。
- 策略新增 `keyboard` 字段，对应 viewport meta 的 `interactive-widget`。默认 `resizes-content`，Chrome 等浏览器弹出键盘时页面缩到键盘上方，滚动区域和底部栏随之调整。
- `src/platform/keyboard.ts` 统一检测软键盘，在 `<html>` 设置 `data-keyboard`（`resized` 或 `overlay`）和 `--app-keyboard-height`，并提供 `useSoftKeyboard()`。
- 页面随键盘缩小时隐藏底部导航。

### PWA

- 新增 `vite-plugin-pwa`。生产构建生成 `manifest.webmanifest`、Service Worker 和图标，支持安装和离线打开。
- favicon、192/512 图标、maskable 图标和 Apple 触摸图标都由 `public/yu.svg` 生成，配置在 `pwa-assets.config.ts`。
- `public/yu.svg` 的背景改为圆角方块，圆角比例与首页品牌图形一致。favicon 和普通图标保留圆角和透明边，避免桌面系统显示成带透明框的直角方块；maskable 图标和 Apple 触摸图标铺满画布，四角用品牌色填充。
- `src/platform/pwa.ts` 只在生产环境的浏览器中注册 Service Worker，开发服务器和原生壳跳过。页面每小时检查新版本，有更新时提示用户刷新。
- 作为已安装应用运行时，首页显示「当前运行在已安装的 Web 应用」。

### 构建体积

- 把 `@ionic/core/components/ion-*.js` 标记为无副作用，未使用的 Ionic 组件不再打包。主包从约 1.2 MB（gzip 270 KB）降到约 340 KB（gzip 108 KB），PWA 预缓存从约 1.2 MB 降到约 390 KB。
- 设置页改为按需加载。

### iOS 安装

- 修复 iOS 添加到主屏幕后显示标题首字的问题。Apple 图标改用 iOS 默认查找的 `/apple-touch-icon.png`，`index.html` 新增 `apple-mobile-web-app-title`、`apple-mobile-web-app-capable` 和 `mobile-web-app-capable`。
- 新增 iPhone 和 iPad 的启动图，横竖屏共 40 张，图形大小与网页启动画面一致。启动图不进入 Service Worker 预缓存。
- 修正图标生成的两个问题：自定义背景色时需要同时指定 `fit: 'contain'`，否则启动图会被放大裁切；生成器给无深色版本的启动图加了 `light-` 链接前缀，与实际文件名不一致，现在由统一的命名函数生成。
- `vercel.json` 不再把带扩展名的缺失文件回退成 `index.html`，例如 `/apple-touch-icon-precomposed.png` 现在返回 404，而不是状态码为 200 的 HTML。
- 已在旧版本添加到主屏幕的应用需要删除后重新添加，iOS 不会更新已保存的图标。

### 组件示例

- 新增组件页 `/components`，演示 `IonInput`、`IonTextarea`、`IonCheckbox`、`IonToggle`、`IonAccordion`、`IonDatetime`、`IonSelect`、`IonRange` 和 `IonSegment`，文案支持中英文。
- 底部导航增加「组件」，在次级页面之间切换时替换当前页，返回键始终回到首页。
- Ionic 组件无法随页面分包，组件页让主包增加到约 902 KB（gzip 216 KB），其中 `IonSelect` 约占 180 KB。README 的「构建体积」一节记录了各组合的体积。

### 软键盘与样式修复

- 修复输入框获得焦点再收起键盘后底部导航消失的问题。Ionic 的浏览器键盘检测要求高度精确相等才判定为收起，iOS 的小数高度会让状态一直停在打开。浏览器中改为根据输入框焦点和视口缩小判断，失去焦点即判定为收起。
- `data-keyboard` 由 `open` 改为 `resized` 和 `overlay` 两种取值，`useSoftKeyboard()` 返回的 `visible` 改为 `state`。只有页面随键盘缩小时隐藏底部导航，iOS 浏览器不再因隐藏导航而改变布局。
- 修复键盘收起后页面内容下移的问题。Android 浏览器中页面已随键盘缩小，Ionic 仍按猜测的键盘高度加内边距和滚动，造成重复补偿，现在在这些浏览器中关闭 `scrollAssist` 和 `scrollPadding`。
- 修复输入框标签和提示文字的错位。Ionic 的浮动标签和字段文字只有在 Roboto 的默认行高下才对齐，iPhone 上中文使用苹方字体，标签比文字低约 5px，失去焦点时看起来向下跳动；带边框的多行文本框的文字也比单行输入框高出几像素。新增 `src/theme/fields.css`，统一固定字段行高，并让多行文本框上下留白与单行输入框一致（只有一行时同样高 56px），保留 Material 浮动标签。
- 修复深色主题下日历年月滚轮出现白色渐隐条的问题，新增 `--app-surface-rgb`。

### 样式检查

- 新增 `npm run check:layout`（`scripts/check-layout.mjs`）。它在无界面的 Chrome 中以手机和桌面两种尺寸、中文和英文两种语言打开每个页面，测量表单字段的标签和文字位置、获得和失去焦点前后的变化，以及页面是否超出屏幕宽度，发现偏移时列出位置和像素数。脚本使用电脑上已安装的浏览器，不会下载浏览器。
- 撤掉 `src/theme/fields.css` 后运行该检查，会报告中文下标签比文字低 5px，以及多行文本框上下留白不一致，与修复前看到的问题一致。
- README 新增「问题记录」，记录表单字段错位的现象、原因、处理方法和预防方式。

### 需要注意

- 品牌图形从 `src/assets/yu.svg` 移到 `public/yu.svg`。图标生成器只读取 `public/` 中的图片。
- `index.html` 不再手写 favicon 链接，改由构建时注入。
- 新增的开发依赖较多，主要来自 workbox-build 和 sharp，它们只在构建时使用。`dependencies` 只增加了 `@capacitor/keyboard`。`workbox-window` 放在开发依赖中，但会打包成约 6 KB 的按需分包，仅在浏览器注册 Service Worker 时加载。
- 原生工程已执行 `cap sync`，`android/` 和 `ios/` 中的插件列表包含键盘插件。
- 部署时不要长期缓存 `sw.js`。
