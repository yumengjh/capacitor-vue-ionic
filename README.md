# Capacitor Vue Ionic 启动模板

同一份 Ionic Vue 页面在浏览器、Android 和 iOS 中运行。示例首页显示当前运行平台，并通过统一接口写入剪贴板。设置页可以切换浅色、深色和跟随系统，主题选择会保存在当前设备或浏览器中。

## Web 开发

```bash
npm ci --prefer-offline
npm run dev
```

Vite 会在终端显示预览地址。`npm run check` 执行类型检查，`npm run build` 生成 `dist/`，`npm run preview` 预览构建结果。部署到 Web 服务器时，请将 `/settings` 等前端路由回退到 `index.html`。剪贴板示例在 `localhost` 或 HTTPS 下使用。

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
