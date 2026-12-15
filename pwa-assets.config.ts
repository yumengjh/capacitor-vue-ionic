import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Every PWA icon is derived from the brand mark, a rounded square whose artwork already sits
// inside the maskable safe zone.
//   - transparent (favicon, pwa-*.png): kept as a rounded square with the preset's small margin,
//     for desktops that show the icon as drawn.
//   - maskable and apple: the platform crops its own shape, so the icon fills the canvas and the
//     rounded corners are filled with the brand color instead of the generator's default white.
const brand = { padding: 0, resizeOptions: { background: '#073B32' } };

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, ...brand },
    apple: { ...minimal2023Preset.apple, ...brand },
  },
  images: ['public/yu.svg'],
});
