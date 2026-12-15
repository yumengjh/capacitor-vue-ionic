import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const brandColor = '#073b32';

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      // src/platform/pwa.ts registers the worker so it can skip native shells and ask before updating.
      registerType: 'prompt',
      injectRegister: false,
      // Icons, favicon and Apple touch icon are generated from one source (pwa-assets.config.ts).
      // theme-color stays in index.html: src/theme/index.ts updates it for light and dark.
      pwaAssets: { config: true, injectThemeColor: false },
      manifest: {
        id: '/',
        name: 'Ionic Starter',
        short_name: 'Ionic Starter',
        description: 'Ionic Vue 与 Capacitor 跨平台示例',
        lang: 'zh-CN',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        // Matches the launch screen in index.html.
        background_color: brandColor,
        theme_color: brandColor,
      },
      workbox: {
        // The plugin adds manifest.webmanifest itself; listing it here would precache it twice.
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        // iOS fetches launch images only while installing; other visitors should not download them.
        globIgnores: ['apple-splash-*.png'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    rolldownOptions: {
      treeshake: {
        // @ionic/vue imports every component's entry module, and @ionic/core declares no
        // "sideEffects", so unused components were bundled. Their entry modules only define
        // classes; customElements.define runs when a used component calls defineCustomElement().
        // Shared p-*.js chunks keep the default analysis.
        moduleSideEffects: [
          { test: /[\\/]@ionic[\\/]core[\\/]components[\\/]ion-[^\\/]+\.js$/, sideEffects: false },
        ],
      },
    },
  },
});
