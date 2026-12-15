import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Every PWA icon is derived from the brand mark. Its artwork already sits inside the
// maskable safe zone on a full-bleed background, so no extra padding is added.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0 },
    apple: { ...minimal2023Preset.apple, padding: 0 },
  },
  images: ['public/yu.svg'],
});
