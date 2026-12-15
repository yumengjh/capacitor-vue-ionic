# Capacitor Vue Ionic 启动模板

同一份 Ionic Vue 页面在浏览器、Android 和 iOS 中运行，Web 端还可以安装为 PWA。示例首页显示当前运行平台，并通过统一接口写入剪贴板。设置页可以切换浅色、深色和跟随系统，主题选择会保存在当前设备或浏览器中。各版本的改动记录见 [CHANGELOG.md](./CHANGELOG.md)。

## Web 开发

```bash
npm ci --prefer-offline
npm run dev
```

Vite 会在终端显示预览地址。`npm run check` 执行类型检查，`npm run build` 生成 `dist/`，`npm run preview` 预览构建结果。部署到 Web 服务器时，请将 `/settings` 等前端路由回退到 `index.html`，并确保 `sw.js` 不被长期缓存。剪贴板示例在 `localhost` 或 HTTPS 下使用。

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

软键盘的显示状态由 Ionic 统一检测，原生壳使用 `@capacitor/keyboard` 的事件，浏览器根据 `visualViewport` 的变化判断。`src/platform/keyboard.ts` 把检测结果写到 `<html>`：键盘打开时设置 `data-keyboard="open"`，`--app-keyboard-height` 记录键盘仍然遮住的高度，页面随键盘缩小时这个值为 0。键盘打开时底部导航会隐藏，把空间留给输入内容。组件中可以读取同样的状态：

```ts
import { useSoftKeyboard } from '../platform/keyboard'

const { visible, height } = useSoftKeyboard()
```

页面不要再单独设置 `touch-action`、修改 viewport meta 或监听键盘事件。组件需要判断运行环境时，使用 `useViewport()` 返回的 `context`。禁止缩放会影响依赖放大阅读的用户，`browser` 环境建议保留 `pinch`。

## PWA

生产构建会生成 `manifest.webmanifest`、Service Worker 和全套图标，部署后可以在浏览器中安装为应用，离线时也能打开已缓存的页面。图标、favicon 和 Apple 触摸图标都由 `public/yu.svg` 生成，生成方式在 `pwa-assets.config.ts`，清单和缓存规则在 `vite.config.ts`。`public/yu.svg` 是带圆角的方块，favicon 和普通图标保留圆角和少量透明边，供按原样显示图标的桌面系统使用。maskable 图标和 Apple 触摸图标由系统裁剪形状，生成时铺满画布，四角用品牌色 `#073B32` 填充。更换图标时替换 `public/yu.svg`，图案需要留在画布中央 80% 的圆形安全区内；品牌色变化时同步修改 `pwa-assets.config.ts` 中的填充色，Android 的 `android/app/src/main/res/drawable/yu_mark.xml` 也需要另外同步。

`src/platform/pwa.ts` 只在生产环境的浏览器中注册 Service Worker，开发服务器和原生壳都会跳过，避免缓存旧资源。页面每小时检查一次新版本，发现更新时在底部导航上方提示「新版本已就绪」，用户点击刷新后切换到新版本。作为已安装应用运行时，首页会显示「当前运行在已安装的 Web 应用」。

## 构建体积

`@ionic/vue` 会引用全部 Ionic 组件，而 `@ionic/core` 没有声明 `sideEffects`，默认情况下未使用的组件也会被打包。`vite.config.ts` 在 `build.rolldownOptions.treeshake.moduleSideEffects` 中把 `@ionic/core/components/ion-*.js` 标记为无副作用，只保留实际用到的组件，组件内部共享的 `p-*.js` 模块仍按默认规则处理。这样主包从约 1.2 MB（gzip 270 KB）降到约 340 KB（gzip 108 KB）。

除首页外的页面在路由中按需加载，例如 `/settings` 使用 `() => import('../views/SettingsPage.vue')`。PWA 会预缓存这些分包，切换页面时不需要等待网络。新增页面时沿用同样的写法。升级 Ionic 后执行 `npm run build`，如果主包体积明显变化，检查组件入口文件是否仍然只在 `defineCustomElement()` 中注册元素。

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
