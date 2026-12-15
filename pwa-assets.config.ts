import {
  type AppleDeviceSize,
  appleSplashScreenSizes,
  defaultAssetName,
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config';

// Every PWA icon and iOS launch image is derived from public/yu.svg, a rounded square whose
// artwork already sits inside the maskable safe zone.
//   - transparent (favicon, pwa-*.png): kept as a rounded square with the preset's small margin,
//     for desktops that show the icon as drawn.
//   - maskable and apple: the platform crops its own shape, so the icon fills the canvas and the
//     rounded corners are filled with the brand color instead of the generator's default white.
//   - apple splash screens: what iOS shows while an installed web app starts.
const brandColor = '#073B32';
// Passing resizeOptions replaces the generator's defaults, so fit must be restated: without it
// sharp crops ("cover") instead of fitting the mark inside the canvas.
const fill = { fit: 'contain', background: brandColor } as const;
const brand = { padding: 0, resizeOptions: fill };

// The mark on the launch screen in index.html is 216 CSS px wide. Size it the same on every
// device, so the native launch image hands over to the page without a jump. The generator fits
// the mark into each side minus its padding, so the shorter side decides the size.
const launchMarkSize = 216;
const splashSizes = [
  // One entry per screen size; the generator adds the landscape image itself.
  ...new Map(Object.values(appleSplashScreenSizes as Record<string, AppleDeviceSize>).map(size => [`${size.width}x${size.height}`, size])).values(),
].map(size => ({
  ...size,
  padding: 1 - (launchMarkSize * size.scaleFactor) / Math.min(size.width, size.height),
  resizeOptions: fill,
}));

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, ...brand },
    apple: { ...minimal2023Preset.apple, ...brand },
    // iOS also probes /apple-touch-icon.png directly, so serve the icon at that conventional path.
    assetName: (type, size) => type === 'apple' ? 'apple-touch-icon.png' : defaultAssetName(type, size),
    appleSplashScreens: {
      sizes: splashSizes,
      linkMediaOptions: { log: false, addMediaScreen: true, basePath: '/' },
      // The launch screen has no dark variant. The generator names such files without a theme
      // but links them as "light-", so both must come from one name that ignores the theme.
      name: (landscape, size) =>
        `apple-splash-${landscape ? 'landscape' : 'portrait'}-${size.width}x${size.height}.png`,
    },
  },
  images: ['public/yu.svg'],
});
