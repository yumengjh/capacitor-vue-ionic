# Capacitor Vue Ionic 启动模板

同一份 Ionic Vue 页面在浏览器、Android 和 iOS 中运行，Web 端还可以安装为 PWA。示例首页显示当前运行平台，并通过统一接口写入剪贴板。组件页演示输入框、复选框、折叠面板、日历等常用 Ionic 组件。设置页可以切换浅色、深色和跟随系统，主题选择会保存在当前设备或浏览器中。各版本的改动记录见 [CHANGELOG.md](./CHANGELOG.md)。

## Web 开发

```bash
npm ci --prefer-offline
npm run dev
```

Vite 会在终端显示预览地址。`npm run check` 执行类型检查，`npm run check:layout` 检查页面布局（见「样式检查」），`npm run build` 生成 `dist/`，`npm run preview` 预览构建结果。部署到 Web 服务器时，请将 `/settings` 等前端路由回退到 `index.html`，并确保 `sw.js` 不被长期缓存。`vercel.json` 只把不带扩展名的路径回退到 `index.html`，缺失的 `.png`、`.js` 等文件返回 404，避免浏览器或 iOS 把页面 HTML 当成图片或脚本。剪贴板示例在 `localhost` 或 HTTPS 下使用。

## Android 和 iOS

模板已包含 `android/` 和 `ios/` 工程。使用 Node.js 22.12+ 或 24+。Android 需要 Android Studio、Android SDK 36、Build Tools 36.0.0 和 JDK 21。iOS 需要 macOS 和 Xcode 26+，原生依赖由 Swift Package Manager 管理。

```bash
npm run native:sync
npm run android
npm run ios
```

`native:sync` 构建 Vue 应用并同步 Web 资源和插件。按目标平台执行 `android` 或 `ios` 打开 IDE，选择模拟器或真机后运行。修改 Vue 代码或增删插件后重新同步。

Web、Android 和 iOS 共用左右滑动的页面转场和一套 Material 风格界面。`src/main.ts` 统一启用 Ionic 的 `md` 模式，配色和触控尺寸在 `src/theme/variables.css` 定义。`src/components/MaterialIcon.vue` 内嵌按需选取的 Material Symbols Rounded 图标，无需联网加载字体（[许可](./licenses/material-symbols.txt)）。在 Android 上，系统返回键和返回手势会先交给 Ionic 处理。位于根页且没有弹层需要关闭时，应用会退到后台。

Android 可在项目根目录运行 `./android/gradlew -p android :app:assembleDebug`，调试 APK 生成在 `android/app/build/outputs/apk/debug/`。iOS 可在 Xcode 中运行模拟器，真机安装或归档前在目标的 Signing & Capabilities 中配置签名。

创建实际应用时，将示例标识 `com.example.ionicstarter` 和应用名称替换为自己的值。同步前一并修改 `capacitor.config.ts`、Android 的应用标识与资源名称以及 Xcode 目标的 Bundle Identifier 与显示名称。

## 接入原生能力

页面通过 `src/platform/index.ts` 提供的 `runtime` 和 `native` 使用平台能力。示例中的 `native.clipboard.write(text)` 和 `native.preferences` 在 Web 与 Native 上使用同一接口。新增插件时，把插件导入、平台可用性判断和 Web 行为集中在这一层，页面保持共享。

`src/theme/index.ts` 管理主题选择、系统外观变化和状态栏前景，`src/theme/variables.css` 管理颜色与安全区。布局可以使用 `--ion-safe-area-top`、`--ion-safe-area-right`、`--ion-safe-area-bottom` 和 `--ion-safe-area-left`。Ionic 页头已处理顶部安全区，滚动内容处理底部和两侧。状态栏背景由页面绘制，旧版 Android WebView 的原生边距则由 Android 插件同步背景色。修改 `--app-status-bar-background` 时使用三位或六位十六进制颜色。

## 缩放与软键盘

页面缩放和软键盘布局集中在 `src/platform/viewport.config.ts` 管理，按运行环境分别配置：`browser` 是普通浏览器标签页，`standalone` 是已安装的 PWA 或 iOS 主屏幕网页，`native` 是 Android 和 iOS 原生壳。

```ts
export const viewportPolicy = {
  browser: { zoom: 'pinch', keyboard: 'resizes-content', guardInputFocusZoom: true },
  standalone: { zoom: 'pinch', keyboard: 'resizes-content', guardInputFocusZoom: true },
  native: { zoom: 'none', keyboard: 'resizes-content', guardInputFocusZoom: true },
}
```

| 字段 | 取值 | 作用 |
| --- | --- | --- |
| `zoom` | `full`、`pinch`、`none` | `full` 允许双指和双击缩放，`pinch` 只允许双指缩放，`none` 禁止缩放 |
| `keyboard` | `resizes-content`、`resizes-visual` | 软键盘弹出时，`resizes-content` 让页面缩到键盘上方，`resizes-visual` 是浏览器默认行为，键盘盖住页面底部 |
| `guardInputFocusZoom` | `true`、`false` | 触屏上的输入框至少使用 16px 字号，避免 iOS 聚焦时自动放大页面 |

启动时 `src/platform/viewport.ts` 按策略改写 viewport meta，在 `<html>` 写入 `data-display`、`data-zoom` 和 `data-input-zoom-guard`，由 `src/theme/viewport.css` 统一设置 `touch-action`、输入框字号和浏览器标签页的安全区。Safari 会忽略 `user-scalable=no`，所以 `none` 模式下还会拦截 Safari 的手势事件。`capacitor.config.ts` 读取同一份策略设置原生 WebView 的 `zoomEnabled`，修改 `native` 后需要执行 `npm run native:sync`。

`keyboard` 写入 viewport meta 的 `interactive-widget`，Chrome 等 Chromium 浏览器会按它调整布局，Safari 忽略这项设置，键盘始终覆盖在页面上。原生壳不读取这一项：Android 由 Capacitor 在键盘弹出时缩小 WebView，iOS 由 `@capacitor/keyboard` 缩小 WebView。

`src/platform/keyboard.ts` 统一检测软键盘，把结果写到 `<html>` 的 `data-keyboard`：

| 值 | 含义 | 出现场景 |
| --- | --- | --- |
| `resized` | 页面缩到键盘上方 | 原生壳，Android 浏览器 |
| `overlay` | 键盘盖住页面底部 | iOS 的 Safari 和已安装的 PWA |
| 无此属性 | 键盘已收起 | 其他情况 |

原生壳使用 `@capacitor/keyboard` 的事件。浏览器没有键盘事件，只有输入框获得焦点并且视口明显缩小时才算键盘打开，输入框失去焦点后一定判定为收起。Ionic 自带的浏览器检测要求 `visualViewport.height` 与 `innerHeight` 精确相等才判定为收起，iOS 上高度常带小数，状态会一直停在打开，因此不使用。`--app-keyboard-height` 记录键盘仍然遮住的高度，`resized` 时为 0。

只有 `resized` 时隐藏底部导航，把空间留给输入内容。`overlay` 时导航本来就在键盘后面，隐藏它会改变布局，打乱 Ionic 在 iOS 上的滚动辅助，键盘收起后页面会错位。Ionic 在手机浏览器中默认按 290px 的猜测高度给内容加内边距并滚动到输入框，页面已经随键盘缩小时这会重复补偿，所以 `ionicKeyboardConfig()` 在 Android 浏览器中关闭 `scrollAssist` 和 `scrollPadding`，iOS 和原生壳保持 Ionic 的默认处理。组件中可以读取同样的状态：

```ts
import { useSoftKeyboard } from '../platform/keyboard'

const { state, height } = useSoftKeyboard() // state: 'closed' | 'resized' | 'overlay'
```

页面不要再单独设置 `touch-action`、修改 viewport meta 或监听键盘事件。组件需要判断运行环境时，使用 `useViewport()` 返回的 `context`。禁止缩放会影响依赖放大阅读的用户，`browser` 环境建议保留 `pinch`。

## PWA

生产构建会生成 `manifest.webmanifest`、Service Worker 和全套图标，部署后可以在浏览器中安装为应用，离线时也能打开已缓存的页面。图标、favicon 和 Apple 触摸图标都由 `public/yu.svg` 生成，生成方式在 `pwa-assets.config.ts`，清单和缓存规则在 `vite.config.ts`。`public/yu.svg` 是带圆角的方块，favicon 和普通图标保留圆角和少量透明边，供按原样显示图标的桌面系统使用。maskable 图标和 Apple 触摸图标由系统裁剪形状，生成时铺满画布，四角用品牌色 `#073B32` 填充。更换图标时替换 `public/yu.svg`，图案需要留在画布中央 80% 的圆形安全区内；品牌色变化时同步修改 `pwa-assets.config.ts` 中的填充色，Android 的 `android/app/src/main/res/drawable/yu_mark.xml` 也需要另外同步。

iOS 安装时使用 `/apple-touch-icon.png`，这也是 iOS 默认查找的路径。`index.html` 中的 `apple-mobile-web-app-title` 决定主屏幕上的名称，不受随页面变化的标题影响。构建还会为各尺寸的 iPhone 和 iPad 生成横竖两种方向的启动图 `apple-splash-*.png`，深绿背景上的图形与 `index.html` 的启动画面同样是 216 CSS px，启动时画面不会跳动。启动图只在安装时由 iOS 下载，不进入 Service Worker 预缓存。

iOS 会一直保留添加到主屏幕时拿到的图标和名称。如果主屏幕上显示的是标题首字（例如「首」）或旧图标，说明添加时站点还没有提供图标，删除主屏幕上的应用后在 Safari 中重新添加即可，必要时先在「设置 → Safari → 清除历史记录与网站数据」中清除缓存。

`src/platform/pwa.ts` 只在生产环境的浏览器中注册 Service Worker，开发服务器和原生壳都会跳过，避免缓存旧资源。页面每小时检查一次新版本，发现更新时在底部导航上方提示「新版本已就绪」，用户点击刷新后切换到新版本。作为已安装应用运行时，首页会显示「当前运行在已安装的 Web 应用」。

## 构建体积

`@ionic/vue` 会引用全部 Ionic 组件，而 `@ionic/core` 没有声明 `sideEffects`，默认情况下未使用的组件也会被打包。`vite.config.ts` 在 `build.rolldownOptions.treeshake.moduleSideEffects` 中把 `@ionic/core/components/ion-*.js` 标记为无副作用，只保留实际用到的组件，组件内部共享的 `p-*.js` 模块仍按默认规则处理。这样主包从约 1.2 MB（gzip 270 KB）降到约 340 KB（gzip 108 KB）。

Ionic 组件的代码不随页面分包。`@ionic/vue` 是一个整体模块，启动时就会加载，任何页面用到的 Ionic 组件都会进入主包，即使所在页面是按需加载的。组件页的示例因此让主包增加到约 902 KB（gzip 216 KB），其中下拉选择 `IonSelect` 会连带弹窗、动作面板、浮层和模态框，单独约占 180 KB。

| 主包包含的示例组件 | 主包 | gzip |
| --- | --- | --- |
| 不含组件页 | 339 KB | 108 KB |
| 组件页去掉 `IonSelect` | 717 KB | 181 KB |
| 当前组件页 | 902 KB | 216 KB |

开始实际项目时，删除不需要的示例组件，或删除整个组件页（`src/views/ComponentsPage.vue`、路由和底部导航中的对应项），主包会随之变小。

除首页外的页面在路由中按需加载，例如 `/settings` 使用 `() => import('../views/SettingsPage.vue')`。PWA 会预缓存这些分包，切换页面时不需要等待网络。新增页面时沿用同样的写法。升级 Ionic 后执行 `npm run build`，如果主包体积明显变化，检查组件入口文件是否仍然只在 `defineCustomElement()` 中注册元素。

## 组件示例

底部导航的「组件」进入 `src/views/ComponentsPage.vue`，演示常用 Ionic 组件在 Vue 中的写法：

- 输入框：`IonInput` 的字数统计、清除按钮和邮箱格式校验，以及自动增高的 `IonTextarea`
- 复选框与开关：`IonCheckbox` 和 `IonToggle` 通过 `v-model` 绑定，选择结果按当前语言用 `Intl.ListFormat` 汇总
- 折叠面板：`IonAccordionGroup` 和 `IonAccordion`
- 日历：`IonDatetime` 跟随界面语言显示，每周从周一开始，选择结果用 `Intl.DateTimeFormat` 显示
- 更多控件：`IonSelect` 下拉选择（浮层样式）、`IonRange` 滑块和 `IonSegment` 分段按钮

组件统一使用 Material 风格，颜色来自 `src/theme/variables.css`，在浅色和深色主题下都可以直接使用。输入框、多行文本框和下拉选择使用 Material 的浮动标签：没有内容时标签显示在框内，获得焦点或填写后移到边框左上角。`src/theme/fields.css` 统一修正了 Ionic 表单字段的两处错位，对所有页面生效。一是 Ionic 让浮动标签停在框内第一行，并让文字在 56px 高的框中垂直居中，两者只有在行高约 18.7px（Roboto 的默认行高）时才对齐；iPhone 上中文使用苹方字体，默认行高更大，标签会比文字低约 5px，失去焦点时看起来向下跳动。现在固定行高为 `--app-field-line-height: 1.1667`，任何字体下标签和文字都在同一中线上。二是带边框的多行文本框上方留白 12px、下方 8px，和单行输入框不一样，提示文字会偏上。现在通过 `--padding-top` 和 `--padding-bottom` 让文字上下各留 18.67px，与单行输入框相同：只有一行时高 56px，和单行输入框一样高，文字也在同一位置；内容变多时向下均匀增高。示例中的多行文本框因此从一行开始（`:rows="1"`）。页面中不要再单独调整这些字段的行高和内边距。放在卡片上的组件需要与卡片同色：`IonDatetime` 的年月滚轮用 `--background-rgb` 绘制渐隐遮罩，透明背景在深色主题下会露出白色条带，因此同时设置 `--background` 和 `--background-rgb`，卡片颜色的 RGB 值是 `--app-surface-rgb`。输入框获得焦点时，软键盘处理和防止 iOS 自动放大的规则同样生效。底部导航在首页和其他页面之间使用前进和返回，在组件页和设置页之间直接替换当前页，系统返回键始终回到首页。

## 样式检查

Ionic 的 Material 样式按 Roboto 字体调校，换成中文字体、修改字段的内边距或升级 Ionic 后，常出现几像素的错位，肉眼不容易发现。`npm run check:layout` 会启动开发服务器，在无界面的 Chrome 中依次打开每个页面，分别用手机（390×844，触屏）和桌面（1280×800）两种尺寸、中文和英文两种语言，逐个测量输入框、多行文本框和下拉选择，并检查页面宽度，大约需要 30 秒：

- 浮动标签停在框内时，与文字在同一中线上
- 单行字段的文字在框内垂直居中，多行文本框的文字上下留白相同
- 浮起的标签落在边框上
- 获得焦点再失去焦点后，标签、文字和框高都回到原来的位置
- 页面和元素没有超出屏幕宽度

发现问题时，命令会列出页面、尺寸、语言、字段名称和偏移的像素数，并以非零状态退出：

```text
✗ [手机 · zh-CN] /components 昵称（ion-input）：标签停在框内时比文字低 5.0px
```

脚本使用电脑上已安装的 Chrome、Edge 或 Chromium，不会下载浏览器；找不到时可以用 `CHROME_PATH` 指定。只检查部分页面时，在命令后加路径，例如 `npm run check:layout -- /components`。新增页面后，把路径加到 `scripts/check-layout.mjs` 的 `ROUTES` 中。

为了让检查一直有效，请遵守以下约定：

- 表单字段统一使用 `fill="outline"` 和 `label-placement="floating"`，检查只针对浮动标签的字段。
- 字段的行高和内边距只在 `src/theme/fields.css` 中调整，页面中不要用 `::part()`、`.sc-ion-*` 或内联样式修改 Ionic 字段内部的间距。
- 修改样式、更换字体或升级 Ionic 后，运行一次 `npm run check:layout`。

无界面的 Chrome 与 iPhone 上的 Safari 使用相同的苹方字体，可以发现大部分字体引起的错位；但软键盘、iOS 输入框放大和 Safari 独有的渲染差异只能在真机上确认，发布前仍需在手机上看一遍。

## 多语言

在「设置 → 界面语言」选择自动、简体中文或 English。自动模式按设备首选语言的顺序匹配 `zh-*` 和 `en-*`，未匹配时使用简体中文。选择通过 `native.preferences` 的 `language-mode` 键保存在当前设备，网页和原生壳共用同一实现。

```ts
import { computed } from 'vue'
import { useI18n } from '../i18n'

const { t, locale, preference, setLanguage } = useI18n()
const label = computed(() => t('home.navLabel')) // 模板中可直接使用 t('home.navLabel')
await setLanguage('en') // 'system' | 'zh-CN' | 'en'
```

文案统一在 `src/i18n/messages.ts`。翻译键由中文词典推导，其他词典遗漏键时 `npm run check` 会报错。新增语言时同步更新 `languageNames`、`messages`、`detectLocale()` 和设置页的语言选项。

## 问题记录

### 表单字段出现几像素的错位

**现象**：输入框的浮动标签在失去焦点后向下跳约 5px；多行文本框的提示文字比单行输入框偏上；这类偏移在 iPhone 上明显，在英文界面或桌面 Chrome 上不容易出现。这个问题前后修了几次，前两次改成固定标签、只调上内边距，都没有解决。

**原因**：Ionic 的 Material 样式按 Roboto 字体调校。浮动标签停在框内第一行，文字在 56px 高的框中垂直居中，两者只有在行高约 18.7px 时才重合。Ionic 没有固定行高，中文使用苹方字体时默认行高更大，标签就比文字低约 5px。带边框的多行文本框上方留白 12px、下方 8px，规则与单行输入框不同，因此文字位置也不同。之前几次修复只根据 Ionic 源码推算数值，没有实际测量，所以总是差几像素。

**处理**：`src/theme/fields.css` 固定字段行高为 `--app-field-line-height: 1.1667`，并让多行文本框上下各留 18.67px，与单行输入框一致。这些规则对所有页面生效，页面中不需要也不应该再调整字段内部间距。

**预防**：修改样式、更换字体或升级 Ionic 后运行 `npm run check:layout`，它会实际测量每个字段，并报告偏移的位置和像素数（见「样式检查」）。撤掉 `fields.css` 后运行，检查会报出上述两个问题，说明它能发现这类错位。
